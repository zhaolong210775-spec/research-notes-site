"""独立客户端。打印 JSON 便于逐条核对请求和响应。"""
import json
import os
import sys
import time
from itertools import count
from uuid import uuid4

import httpx

ROOT = 'http://127.0.0.1:' + str(int(os.environ.get('LAB_PORT', '8767')))
HEADERS = {'A2A-Version': '1.0', 'Content-Type': 'application/json'}
seq = count(1)


def show(**entry):
    print(json.dumps(entry, ensure_ascii=False))


def discover():
    card = httpx.get(ROOT+'/.well-known/agent-card.json', headers=HEADERS,
                     timeout=5, trust_env=False).raise_for_status().json()
    show(card=card)
    for item in card['supportedInterfaces']:
        if item['protocolBinding'] == 'JSONRPC' and item['protocolVersion'] == '1.0':
            if item['url'] != ROOT+'/rpc' or item.get('tenant'):
                raise RuntimeError('演示只连接本机单租户端点')
            return item['url']
    raise ValueError('找不到约定接口')


def call(method, params, version='1.0'):
    body = {'jsonrpc':'2.0', 'id':next(seq), 'method':method, 'params':params}
    headers = {**HEADERS, 'A2A-Version':version}
    show(request=body, headers=headers)
    res = httpx.post(endpoint, headers=headers, json=body, timeout=6, trust_env=False)
    data = res.json()
    show(status=res.status_code, response=data)
    if 'error' not in data:
        res.raise_for_status()
        assert data['id'] == body['id']
    return data


def send(text, task=None, immediate=False, context=True):
    msg = {'role':'ROLE_USER', 'messageId':str(uuid4()), 'parts':[{'text':text}]}
    if task:
        msg['taskId'] = task['id']
        if context:
            msg['contextId'] = task['contextId']
    return call('SendMessage', {'message':msg, 'configuration':{
        'returnImmediately':immediate, 'historyLength':0}})


def read(tid):
    return call('GetTask', {'id':tid, 'historyLength':0})['result']


def state(task):
    return task['status']['state']


def exercise():
    wait = send('我只收到一个箱子，少了一件货怎么办？')['result']['task']
    assert state(wait) == 'TASK_STATE_INPUT_REQUIRED'
    done = send('O-1042', wait)['result']['task']
    assert wait['id'] == done['id'] and wait['contextId'] == done['contextId']
    assert state(done) == 'TASK_STATE_COMPLETED'
    snapshot = read(done['id'])
    parts = snapshot['artifacts'][0]['parts']
    assert snapshot['artifacts'] == done['artifacts']
    assert parts[1]['data']['packages'][1]['eta'] == '2027-01-02'
    assert 'P1 手冲壶已签收' in parts[0]['text'] and 'P2 滤纸在途' in parts[0]['text']
    print(parts[0]['text'], file=sys.stderr)
    if '--check' not in sys.argv:
        return
    assert 'message' in send('能查什么？')['result']
    assert state(send('退款')['result']['task']) == 'TASK_STATE_REJECTED'
    assert call('GetTask', {'id':'absent'})['error']['code'] == -32001
    assert call('CancelTask', {'id':done['id']})['error']['code'] == -32002
    assert send('O-1042', done)['error']['code'] == -32004
    pending = send('查件')['result']['task']
    assert send('O-1042', {**pending, 'contextId':'wrong'})['error']['code'] == -32602
    assert state(send('O-1042', pending, context=False)['result']['task']) == 'TASK_STATE_COMPLETED'
    active = send('O-1042', immediate=True)['result']['task']
    assert state(active) in ['TASK_STATE_SUBMITTED', 'TASK_STATE_WORKING']
    for _ in range(12):
        time.sleep(0.15)
        if state(read(active['id'])) == 'TASK_STATE_COMPLETED':
            break
    else:
        raise TimeoutError('限次查单仍未完成')
    cancel_me = send('缺件')['result']['task']
    canceled = call('CancelTask', {'id':cancel_me['id']})['result']
    assert state(canceled) == 'TASK_STATE_CANCELED'
    assert state(read(cancel_me['id'])) == 'TASK_STATE_CANCELED'
    assert call('GetTask', {'id':done['id']}, '9.9')['error']['code'] == -32009
    print('复验通过', file=sys.stderr)


if __name__ == '__main__':
    endpoint = discover()
    exercise()

