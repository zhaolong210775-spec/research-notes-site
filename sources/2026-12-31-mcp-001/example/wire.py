"""独立于 SDK 的最小请求，仅测试本例指定的 HTTP JSON 响应，不支持 SSE。"""
import json
from http.client import HTTPConnection

VERSION = '2026-07-28'


def send(n, method, params):
    params['_meta'] = {
        'io.modelcontextprotocol/protocolVersion': VERSION,
        'io.modelcontextprotocol/clientCapabilities': {},
        'io.modelcontextprotocol/clientInfo': {'name': 'parcel-reader', 'version': '1.0.0'},
    }
    envelope = {'jsonrpc': '2.0', 'id': n, 'method': method, 'params': params}
    headers = {'Content-Type': 'application/json',
               'Accept': 'application/json, text/event-stream',
               'MCP-Protocol-Version': VERSION, 'Mcp-Method': method}
    if method == 'tools/call':
        headers['Mcp-Name'] = params['name']
    conn = HTTPConnection('127.0.0.1', 18422, timeout=5)
    conn.set_debuglevel(1)
    try:
        conn.request('POST', '/mcp', json.dumps(envelope).encode(), headers)
        response = conn.getresponse()
        assert response.getheader('Content-Type').startswith('application/json')
        reply = json.loads(response.read())
        print(json.dumps(reply, ensure_ascii=False, indent=2))
        assert reply['id'] == n and response.status == 200
        assert reply['result']['resultType'] == 'complete'
        return reply['result']
    finally:
        conn.close()


if __name__ == '__main__':
    assert VERSION in send(1, 'server/discover', {})['supportedVersions']
    tool = send(2, 'tools/list', {})['tools'][0]
    assert tool['name'] == 'get_order_packages'
    assert tool['inputSchema']['required'] == ['order_id'] and 'outputSchema' in tool
    ok, failed = [send(n, 'tools/call', {'name': tool['name'], 'arguments': {'order_id': oid}})
                  for n, oid in [(3, 'O-1042'), (4, 'O-1043')]]
    assert len(ok['structuredContent']['packages']) == 2 and failed['isError']
