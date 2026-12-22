#!/usr/bin/env python3
"""Confere o app instalado num emulador Android: liga no WebView pelo DevTools e testa o que só existe no aparelho."""
import json,subprocess,sys,time,re,urllib.request,websocket
def sh(*a): return subprocess.run(a,capture_output=True,text=True).stdout.strip()
PKG=sys.argv[1]
sh('adb','logcat','-c'); sh('adb','shell','monkey','-p',PKG,'-c','android.intent.category.LAUNCHER','1'); time.sleep(40)
pid=sh('adb','shell','pidof',PKG); assert pid,'o app não está rodando'
sh('adb','forward','tcp:9222','localabstract:webview_devtools_remote_'+pid.split()[0])
page=next(p for p in json.load(urllib.request.urlopen('http://127.0.0.1:9222/json')) if p.get('type')=='page')
ws=websocket.create_connection(page['webSocketDebuggerUrl'],timeout=240,suppress_origin=True); n=0
def ev(expr):
    global n; n+=1
    ws.send(json.dumps({'id':n,'method':'Runtime.evaluate','params':{'expression':expr,'awaitPromise':True,'returnByValue':True}}))
    while True:
        m=json.loads(ws.recv())
        if m.get('id')==n:
            r=m['result']
            if 'exceptionDetails' in r: return 'ERRO: '+r['exceptionDetails'].get('exception',{}).get('description','?')[:300]
            return r['result'].get('value')
fails=[]
def check(name,expr,ok):
    v=ev(expr); good=ok(v); print('OK   ' if good else 'FALHA',name,json.dumps(v)[:200]); 
    if not good: fails.append(name)
check('jogo abriu','document.title',lambda v:v and 'Rodix' in v)
check('versão','document.body.innerHTML.match(/vers[ãa]o 1\\.4 \\(build \\d+\\)/)?.[0]',lambda v:v and '1.4' in v)
check('identificador do aparelho',"Capacitor.Plugins.Device.getId().then(r=>!!r.identifier)",lambda v:v is True)
check('impressão SHA-256',"crypto.subtle.digest('SHA-256',new Uint8Array(3)).then(d=>d.byteLength)",lambda v:v==32)
check('filtro de imagens carrega e aprova desenho',"(async()=>{const c=document.createElement('canvas');c.width=c.height=160;const x=c.getContext('2d');x.fillStyle='#1763c6';x.beginPath();x.arc(80,80,70,0,7);x.fill();const t=Date.now();const ok=await DPIMG.ok(c.toDataURL());return {ok,ms:Date.now()-t,b:tf.getBackend()}})()",lambda v:isinstance(v,dict) and v['ok'])
check('pacote demo lê e passa no filtro',"(async()=>{const pk=await DP.parse(Uint8Array.from(atob(DP_DEMO),c=>c.charCodeAt(0)));const t=Date.now();return {ok:await DPIMG.all(Object.values(pk.images)),n:Object.keys(pk.images).length,ms:Date.now()-t}})()",lambda v:isinstance(v,dict) and v['ok'])
check('tutorial abre',"(async()=>{DPTUT.menu();const n=document.querySelectorAll('#dpt [data-tut=cat]').length;await DPTUT.play('start');await new Promise(r=>setTimeout(r,1500));const c=!!document.querySelector('#dpt .dpt-card');DPTUT.close();return {n,c}})()",lambda v:isinstance(v,dict) and v['n']==9 and v['c'])
check('central da comunidade abre',"(async()=>{await DPC.open();await new Promise(r=>setTimeout(r,4000));return document.querySelector('#dp-root').innerText.slice(0,120)})()",lambda v:v and 'ERRO' not in v)
log=sh('adb','logcat','-d')
bad=[l for l in log.splitlines() if re.search(r'Uncaught|FATAL EXCEPTION|ANR in '+PKG,l)]
print('OK   ' if not bad else 'FALHA','sem erros no log',bad[:8])
sh('adb','exec-out','true'); subprocess.run('adb exec-out screencap -p > tela.png',shell=True)
if bad: fails.append('log')
print('falhas:',fails); sys.exit(1 if fails else 0)
