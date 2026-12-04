import json, threading
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
DB={}; VER={}; LK=threading.Lock(); CNT=[0]
def node(path, create=False):
    cur=DB; parts=[x for x in path.split('/') if x]
    for k in parts[:-1]:
        if k not in cur or not isinstance(cur[k],dict):
            if not create: return None, None
            cur[k]={}
        cur=cur[k]
    return cur, parts[-1]
def get(path):
    par,k=node(path); 
    if par is None: return None
    return par.get(k)
def put(path,v):
    par,k=node(path,True)
    if v is None: par.pop(k,None)
    else: par[k]=v
    # bump versions on path and ancestors
    parts=[x for x in path.split('/') if x]
    for i in range(1,len(parts)+1): VER['/'.join(parts[:i])]=VER.get('/'.join(parts[:i]),0)+1
class H(BaseHTTPRequestHandler):
    def log_message(self,*a): pass
    def do_OPTIONS(self):
        self.send_response(204); self.send_header('Access-Control-Allow-Origin','*'); self.send_header('Access-Control-Allow-Headers','*'); self.end_headers()
    def do_POST(self):
        b=json.loads(self.rfile.read(int(self.headers['Content-Length'])) or b'{}'); op=self.path.strip('/'); p=b.get('p','').strip('/')
        with LK:
            if op=='get':
                v=get(p)
                if b.get('last') and isinstance(v,dict): v={k:v[k] for k in sorted(v)[-b['last']:]}
                out={'val':v,'ver':VER.get(p,0)}
            elif op=='set': put(p,b.get('v')); out={'ok':True}
            elif op=='push': CNT[0]+=1; put(p+'/-k%08d'%CNT[0],b.get('v')); out={'ok':True}
            elif op=='cas':
                if VER.get(p,0)==b.get('ver'): put(p,b.get('v')); out={'ok':True}
                else: out={'ok':False}
            else: out={'err':op}
        d=json.dumps(out).encode(); self.send_response(200); self.send_header('Access-Control-Allow-Origin','*'); self.send_header('Content-Type','application/json'); self.end_headers(); self.wfile.write(d)
ThreadingHTTPServer(('127.0.0.1',8765),H).serve_forever()
