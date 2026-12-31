"""全自动复现，独立进程，只在本机回环地址监听，退出时回收子进程。"""
import socket
import subprocess
import sys
import time
from pathlib import Path
from importlib.metadata import version

ROOT = Path(__file__).resolve().parent
PY = sys.executable
services = []


def running(port):
    with socket.socket() as sock:
        sock.settimeout(0.25)
        return sock.connect_ex(('127.0.0.1', port)) == 0


def start(filename, port):
    if running(port):
        raise RuntimeError(f'端口 {port} 已占用，本次退出，保留原服务')
    proc = subprocess.Popen([PY, filename], cwd=ROOT)
    services.append((proc, port))
    print(f'启动 {filename} pid={proc.pid} port={port}', flush=True)
    for _ in range(120):
        if proc.poll() is not None:
            raise RuntimeError(f'{filename} 启动失败')
        if running(port):
            return
        time.sleep(0.1)
    raise TimeoutError(filename)


if __name__ == '__main__':
    print('Python', sys.version.split()[0], 'mcp', version('mcp'))
    try:
        start('legacy.py', 18421)
        start('adapter.py', 18422)
        for args in [['consumer.py'], ['consumer.py', '--stdio'], ['wire.py']]:
            print('运行', *args, flush=True)
            subprocess.run([PY, *args], cwd=ROOT, check=True, timeout=45)
    finally:
        for proc, port in reversed(services):
            if proc.poll() is None:
                proc.terminate()
                try:
                    proc.wait(8)
                except subprocess.TimeoutExpired:
                    proc.kill()
                    proc.wait()
            print(f'子进程 {proc.pid} 已退出，端口 {port} 释放={not running(port)}')
    assert not any(running(port) for proc, port in services)
    print('本地验收通过')
