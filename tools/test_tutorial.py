#!/usr/bin/env python3
"""Percorre todos os passos do tutorial dos DataPacks em três tamanhos de tela: cada passo precisa achar o botão real,
caber na tela e não salvar nem enviar nada. Uso: python3 tools/test_tutorial.py"""
import os,threading,functools,http.server,json,sys
from playwright.sync_api import sync_playwright
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=root+'/www')); threading.Thread(target=srv.serve_forever,daemon=True).start()
fails=[]
def check(n,c,extra=''):
    print(('OK   ' if c else 'FALHA'),n,extra)
    if not c: fails.append(n)
STATE='''()=>{const h=document.querySelector('#dpt .dpt-hole'),c=document.querySelector('#dpt .dpt-card');if(!h||!c)return null;const a=h.getBoundingClientRect(),b=c.getBoundingClientRect();
const ox=Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left)),oy=Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top));
return {w:a.width,h:a.height,inside:b.left>=0&&b.top>=0&&b.right<=innerWidth+1&&b.bottom<=innerHeight+1,cover:ox*oy/Math.max(1,a.width*a.height),n:c.querySelector('small span:last-child').textContent,tx:c.querySelector('p').textContent,sc:c.scrollHeight<=c.clientHeight+1}}'''
with sync_playwright() as p:
    br=p.chromium.launch()
    for w,h,lang in [(915,412,'pt-BR'),(667,331,'de-DE'),(1280,720,'en-US')]:
        cx=br.new_context(viewport={'width':w,'height':h},locale=lang); writes=[]
        def fb(r):
            if r.request.method not in ('GET','OPTIONS'): writes.append(r.request.url)
            r.fulfill(status=200,content_type='application/json',headers={'Access-Control-Allow-Origin':'*'},body='null')
        for pat in ['**/*identitytoolkit.googleapis.com/**','**/*securetoken.googleapis.com/**','**/*firebaseio.com/**']: cx.route(pat,fb)
        pg=cx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.goto(f'http://127.0.0.1:{srv.server_port}/index.html'); pg.wait_for_timeout(5000)
        pg.evaluate("document.querySelectorAll('#dp-news').forEach(e=>e.remove());document.getElementById('modal').hidden=true")
        pg.click('#s-menu [data-dp="open"]'); pg.wait_for_timeout(1200); pg.click('.dpx-acts [data-dp="tut"]'); pg.wait_for_timeout(500)
        tag=f'{w}x{h} {lang}'; cats=pg.locator('#dpt [data-tut="cat"]').count(); check(f'{tag}: menu com 9 assuntos',cats==9); pg.screenshot(path=f'/tmp/t_{w}_menu.png')
        pg.click('#dpt [data-tut="cat"] >> nth=0'); total=pg.evaluate("DPTUT.cats().reduce((n,c)=>n+c.steps.length,0)"); bad=[]
        for k in range(total):
            pg.wait_for_timeout(700); s=pg.evaluate(STATE)
            if not s or s['w']<10 or s['h']<10 or not s['inside'] or s['cover']>0.5 or not s['sc'] or '{' in s['tx']: bad.append((k,s))
            pg.screenshot(path=f'/tmp/t_{w}_{k:02d}.png')
            if k==3:
                pg.click('#dpt [data-tut="back"]'); pg.wait_for_timeout(600); check(f'{tag}: voltar',pg.evaluate(STATE)['n'].startswith('3/')); pg.click('#dpt [data-tut="next"].pri'); pg.wait_for_timeout(700)
            pg.click('#dpt [data-tut="next"].pri')
        check(f'{tag}: os {total} passos acham o botão e cabem na tela',not bad,bad[:6])
        pg.wait_for_timeout(600); check(f'{tag}: assuntos marcados como vistos',pg.locator('#dpt button.ok').count()==9)
        pg.click('#dpt [data-tut="close"]'); pg.wait_for_timeout(600)
        check(f'{tag}: fecha e volta ao início',pg.locator('#dpt').count()==0 and pg.evaluate("document.querySelector('#dp-root').dataset.view")=='home')
        pg.click('.dpx-acts [data-dp="tut"]'); pg.click('#dpt [data-tut="cat"] >> nth=5'); pg.wait_for_timeout(900); pg.click('#dpt [data-tut="close"]'); pg.wait_for_timeout(600)
        check(f'{tag}: pular no meio',pg.locator('#dpt').count()==0)
        check(f'{tag}: nada salvo nem enviado',pg.evaluate("DP.list().length")==0 and not writes,writes[:3])
        check(f'{tag}: sem erros',not errs,errs[:3]); cx.close()
print('falhas:',fails); sys.exit(1 if fails else 0)
