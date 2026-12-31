"""虚构旧系统，只有这台电脑可以连接。"""
import json
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer


class Orders(BaseHTTPRequestHandler):
    def do_GET(self):
        oid = self.path.removeprefix('/orders/')
        if self.headers.get('X-Shop') != 'tea' or oid == 'O-1043':
            code, data = 403, {}
        elif self.path not in ['/orders/O-1042', '/orders/O-1044', '/orders/O-1045']:
            code, data = 404, {}
        else:
            if oid == 'O-1044':
                time.sleep(1.0)
            code, data = 200, {
                'ref': oid, 'shop': 'tea', 'memo': '内部备注不回传',
                'parcels': [
                    {'no': 'P1', 'goods': '手冲壶', 'state': 'SIGNED', 'eta': None},
                    {'no': 'P2', 'goods': '滤纸', 'state': 'MOVING', 'eta': '2027-01-02'},
                ],
            }
            if oid == 'O-1045':
                data['parcels'][1]['state'] = 'NEW_STATE'
        body = json.dumps(data, ensure_ascii=False).encode()
        self.send_response(code)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        try:
            self.wfile.write(body)
        except (BrokenPipeError, ConnectionResetError):
            pass  # O-1044 故意晚回，客户端已停止等待。


if __name__ == '__main__':
    with ThreadingHTTPServer(('127.0.0.1', 18421), Orders) as server:
        server.serve_forever()
