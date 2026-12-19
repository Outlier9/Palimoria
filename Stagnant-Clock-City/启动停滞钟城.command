#!/bin/zsh
cd "${0:A:h}/dist" || exit 1
exec /usr/bin/python3 -u - <<'PY'
import http.server,webbrowser,threading
class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
with http.server.ThreadingHTTPServer(('127.0.0.1',0),Handler) as server:
    url='http://127.0.0.1:%s/' % server.server_port
    print('停滞钟城　'+url+'　关闭此窗口即可停止本地服务')
    threading.Timer(.3,lambda:webbrowser.open(url)).start()
    try: server.serve_forever()
    except KeyboardInterrupt: pass
PY
