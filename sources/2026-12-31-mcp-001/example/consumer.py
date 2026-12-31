"""独立调用者，无需模型或外部账号。"""
import asyncio
import json
import sys
from pathlib import Path

from mcp import Client, StdioServerParameters


def display(value):
    print(json.dumps(value, ensure_ascii=False))


async def main():
    endpoint = 'http://127.0.0.1:18422/mcp'
    if '--stdio' in sys.argv:
        endpoint = StdioServerParameters(command=sys.executable,
            args=[str(Path(__file__).with_name('adapter.py').resolve()), '--stdio'])
    async with Client(endpoint, read_timeout_seconds=5) as client:
        print('协议', client.protocol_version)
        assert client.protocol_version == '2026-07-28'
        page = await client.list_tools()
        tools = list(page.tools)
        while page.next_cursor:
            page = await client.list_tools(cursor=page.next_cursor)
            tools.extend(page.tools)
        assert [t.name for t in tools] == ['get_order_packages']
        print('允许的工具', tools[0].name)
        for oid in ['O-1042', 'O-1043', 'O-0000', 'O-1044', 'O-1045', '1042']:
            result = await client.call_tool('get_order_packages', {'order_id': oid})
            if oid == 'O-1042':
                assert not result.is_error
                data = result.structured_content
                assert data == {'order_id': oid, 'packages': [
                    {'package_id': 'P1', 'item': '手冲壶', 'status': '已签收', 'estimated_delivery': None},
                    {'package_id': 'P2', 'item': '滤纸', 'status': '运输中', 'estimated_delivery': '2027-01-02'}]}
                display(data)
            else:
                assert result.is_error and not result.structured_content, result
                message = result.content[0].text
                expected = {'O-1043':'不可见', 'O-0000':'不可见', 'O-1044':'超时',
                            'O-1045':'格式', '1042':''}[oid]
                assert expected in message, message
                print(oid, '已按预期拒绝或停止', message)
        print('6 / 6 通过')


if __name__ == '__main__':
    asyncio.run(main())
