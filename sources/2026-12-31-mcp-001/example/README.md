# 订单工具的本地实验 · v1.0

**已发布** · 2026-12-31 · [返回图文教程](https://zhaolong210775-spec.github.io/research-notes-site/reports/2026-12-31-mcp-001/) · [可编辑全文](https://github.com/zhaolong210775-spec/research-notes-site/blob/main/sources/2026-12-31-mcp-001.md)

所有数据均为虚构。本例只在本机回环地址运行，模拟店铺固定为 tea，未实现真实登录授权。请勿开放端口给他人，勿接入真实订单、真实令牌或真实支付系统。安装依赖需要联网，运行演示无需模型、云服务或访问密钥。

## 一次跑完

在本目录打开终端。以下命令适用 macOS 或 Linux，实测环境为 macOS、Python 3.12.1、官方 mcp 2.4.1。依赖快照来自验收环境。请使用普通模式运行，关闭断言会跳过验证。

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.lock
.venv/bin/python verify.py
```

先确认 18421 和 18422 两个端口空闲。若已有服务占用，请另选空闲环境，勿停止其他人的程序。验收脚本启动 legacy.py 与 adapter.py，先运行 HTTP 消费端，再运行自动管理子进程的 stdio 消费端，最后用 wire.py 独立发送四个请求。无论断言是否通过，脚本都会尝试终止自己启动的两项服务并报告端口状态。

## 分开观察

分别在本目录的三个终端执行，每个终端使用同一虚拟环境。

1. A 运行 `.venv/bin/python legacy.py`，模拟原订单服务。执行 `curl -H 'X-Shop: tea' 'http://127.0.0.1:18421/orders/O-1042'` 可在另一终端查看旧字段。`X-Shop` 仅用于本地模拟。
2. B 运行 `.venv/bin/python adapter.py`，在 `http://127.0.0.1:18422/mcp` 提供适配器。
3. C 运行 `.venv/bin/python consumer.py`，再运行 `.venv/bin/python wire.py`。前者用 SDK，后者仅对本例的 JSON 回复生效，未实现 SSE。阅读[四条完整报文](wire-example.txt)，注意第 4 条 HTTP 200 仍带 isError=true。
4. 用 Control+C 停止 B，C 改运行 `.venv/bin/python consumer.py --stdio`。客户端负责启动与回收适配器子进程。观察 A 依然收到 GET 请求。结束后用 Control+C 关闭 A。

## 复验时比对什么？

本机两种传输各出现一次“6 / 6 通过”。开发包协商结果均为 2026-07-28。程序中的错误日志是有意触发。

| 输入 | 预期与本机实测 |
|---|---|
| O-1042 | P1 手冲壶已签收，日期为空。P2 滤纸运输中，预计 2027-01-02 |
| O-1043 | 旧服务 403，提示订单不可见 |
| O-0000 | 旧服务 404，对外同样提示订单不可见 |
| O-1044 | 旧服务延迟 1 秒，超过 0.4 秒等待阈值，提示超时 |
| O-1045 | 未知状态值，停止判断 |
| 1042 | 单号格式不正确，未送往旧服务 |

若提示“连接被拒绝”，核对 A、B 是否仍在运行，stdio 模式仅需 A。若提示协议版本不同或没有 MCPServer，确认正在使用上面创建的虚拟环境和 requirements.lock。标准输出只传协议，调试日志写往标准错误。请勿在真实系统复制 wire.py 的完整打印行为。

手动核对是否关闭可用 `lsof -nP -iTCP:18421 -iTCP:18422 -sTCP:LISTEN`，没有监听时应无对应条目。只操作能确认归属本次实验的进程。
