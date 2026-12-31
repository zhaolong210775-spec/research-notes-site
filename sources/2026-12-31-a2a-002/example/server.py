"""本地课堂。只监听回环，单进程、无鉴权，请勿对外部署。"""
import asyncio
import os
from uuid import uuid4

import httpx
import uvicorn
from a2a.server.agent_execution import AgentExecutor
from a2a.server.request_handlers import DefaultRequestHandler
from a2a.server.routes import create_agent_card_routes, create_jsonrpc_routes
from a2a.server.tasks import InMemoryTaskStore, TaskUpdater
from a2a.types.a2a_pb2 import (
    AgentCard, AgentCapabilities, AgentInterface, AgentSkill, Message, Part,
    Role, Task, TaskStatus, TaskState,
)
from google.protobuf.json_format import ParseDict
from google.protobuf.struct_pb2 import Value
from starlette.applications import Starlette
from starlette.responses import JSONResponse
from starlette.routing import Route

PORT = int(os.environ.get('LAB_PORT', '8767'))
ROOT = f'http://127.0.0.1:{PORT}'
DATA = {'O-1042': [
    {'packageId': 'P1', 'item': '手冲壶', 'status': '已签收'},
    {'packageId': 'P2', 'item': '滤纸', 'status': '在途', 'eta': '2027-01-02'},
]}


async def old_api(request):
    """旧系统的测试替身。模拟一次慢查询，方便观察异步分支。"""
    order_id = request.path_params['order_id']
    await asyncio.sleep(0.40)
    if order_id not in DATA:
        return JSONResponse({'detail': '演示订单不存在'}, 404)
    return JSONResponse({'orderId': order_id, 'packages': DATA[order_id]})


def explain(record):
    """这个规则只解读本课的两件商品。其他组合保守处理。"""
    packages = record['packages']
    facts = [f"{p['packageId']} {p['item']}{p['status']}" +
             (f"，预计 {p['eta']} 送达" if p.get('eta') else '') for p in packages]
    advice = '请人工核对包裹明细。'
    if len(packages) == 2 and {p['status'] for p in packages} == {'已签收', '在途'}:
        advice = '订单分两箱。请先等第二箱，逾期未到请联系客服核查。'
    return '。'.join(facts) + '。' + advice


class ParcelAgent(AgentExecutor):
    async def execute(self, context, event_queue):
        text = context.get_user_input().strip()
        tid, cid = context.task_id, context.context_id
        if not context.current_task and text == '能查什么？':
            await event_queue.enqueue_event(Message(
                role=Role.ROLE_AGENT, message_id=str(uuid4()), context_id=cid,
                parts=[Part(text='能核对拆单包裹，不办理退款。')]))
            return
        update = TaskUpdater(event_queue, tid, cid)
        if not context.current_task:
            await event_queue.enqueue_event(Task(
                id=tid, context_id=cid, history=[context.message],
                status=TaskStatus(state=TaskState.TASK_STATE_SUBMITTED)))
        if text == '退款':
            await update.reject(update.new_agent_message([Part(text='请走售后流程。')]))
            return
        if text != 'O-1042':
            await update.requires_input(update.new_agent_message(
                [Part(text='请提供订单号。课堂只接受 O-1042。')]))
            return
        await update.start_work()
        try:
            async with httpx.AsyncClient(timeout=3, trust_env=False) as http:
                response = await http.get(f'{ROOT}/orders/{text}')
                response.raise_for_status()
                record = response.json()
                summary = explain(record)
        except (httpx.HTTPError, ValueError, KeyError, TypeError):
            await update.failed(update.new_agent_message([Part(text='查询失败，请稍后核对。')]))
            return
        await update.add_artifact(
            [Part(text=summary), Part(data=ParseDict(record, Value()), media_type='application/json')],
            name='包裹核对单', last_chunk=True)
        await update.complete()

    async def cancel(self, context, event_queue):
        await TaskUpdater(event_queue, context.task_id, context.context_id).cancel()


card = AgentCard(
    name='拆单核对员', description='只读，追问订单号后交回各包裹的物流记录。', version='0.1.0',
    supported_interfaces=[AgentInterface(url=ROOT+'/rpc', protocol_binding='JSONRPC',
                                         protocol_version='1.0')],
    capabilities=AgentCapabilities(streaming=False, push_notifications=False),
    default_input_modes=['text/plain'], default_output_modes=['text/plain', 'application/json'],
    skills=[AgentSkill(id='explain-split', name='解释分箱', description='核对两件商品，给出下一步。',
                       tags=['物流', '只读'], examples=['只收到一个箱子', 'O-1042'])])
handler = DefaultRequestHandler(agent_executor=ParcelAgent(), task_store=InMemoryTaskStore(),
                                agent_card=card, validate_input_modes=True)
app = Starlette(routes=[Route('/orders/{order_id}', old_api),
                        *create_agent_card_routes(card), *create_jsonrpc_routes(handler, '/rpc')])
if __name__ == '__main__':
    uvicorn.run(app, host='127.0.0.1', port=PORT)

