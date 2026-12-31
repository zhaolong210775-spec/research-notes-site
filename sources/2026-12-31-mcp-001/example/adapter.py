"""只读教学适配器。固定的模拟身份不能用于生产，禁止对外开放本例。"""
import json
import sys
from datetime import date
from http.client import HTTPConnection, HTTPException
from typing import Annotated, Literal

from mcp.server import MCPServer
from mcp.server.mcpserver.exceptions import ToolError
from pydantic import BaseModel, Field

app = MCPServer('parcel-desk', version='1.0.0')
SHOP = 'tea'  # 仅模拟已登录店铺，正式环境从服务端校验的身份中取得。


class Package(BaseModel):
    package_id: str = Field(min_length=1, max_length=32)
    item: str = Field(min_length=1, max_length=80)
    status: Literal['已签收', '运输中']
    estimated_delivery: date | None


class Shipment(BaseModel):
    order_id: str
    packages: list[Package] = Field(min_length=1, max_length=50)


@app.tool()
def get_order_packages(order_id: Annotated[str, Field(pattern=r'^O-[0-9]{4}$')]) -> Shipment:
    """只读查询一笔订单的全部包裹。预计日期不保证送达。不能退款或改地址。"""
    conn = HTTPConnection('127.0.0.1', 18421, timeout=0.4)
    try:
        conn.request('GET', '/orders/' + order_id, headers={'X-Shop': SHOP})
        response = conn.getresponse()
        if response.status in (403, 404):
            raise ToolError('订单不可见，请核对订单号和当前店铺')
        if response.status != 200:
            raise ToolError('物流服务暂不可用')
        body = response.read(65537)
        if len(body) > 65536:
            raise ToolError('上游响应过大')
    except TimeoutError:
        raise ToolError('物流查询超时，当前状态未知，可稍后重查') from None
    except (OSError, HTTPException):
        raise ToolError('物流服务暂不可用') from None
    finally:
        conn.close()
    try:
        data = json.loads(body)
        if data['ref'] != order_id or data['shop'] != SHOP:
            raise ToolError('订单不可见，请核对订单号和当前店铺')
        statuses = {'SIGNED': '已签收', 'MOVING': '运输中'}
        packages = [Package(package_id=p['no'], item=p['goods'],
                            status=statuses[p['state']], estimated_delivery=p['eta'])
                    for p in data['parcels']]
        if len(set(p.package_id for p in packages)) != len(packages):
            raise ValueError('包裹号重复')
        return Shipment(order_id=order_id, packages=packages)
    except (TypeError, ValueError, KeyError):
        raise ToolError('上游格式或状态有变，不能判断是否全部送达') from None


if __name__ == '__main__':
    if sys.argv[1:] == ['--stdio']:
        app.run(transport='stdio')
    elif not sys.argv[1:]:
        app.run(transport='streamable-http', host='127.0.0.1', port=18422,
                stateless_http=True, json_response=True)
    else:
        raise SystemExit('可选参数只有 --stdio')
