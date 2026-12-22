#!/usr/bin/env python3
"""Testes dos DataPacks no navegador (Chromium). Uso: python3 tools/test_datapacks.py"""
import os,io,json,zipfile,base64,sys
from playwright.sync_api import sync_playwright
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(root)
import http.server,threading,functools
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=root)); threading.Thread(target=srv.serve_forever,daemon=True).start()
URL=f'http://127.0.0.1:{srv.server_port}/www/index.html'
def z(files,comp=zipfile.ZIP_DEFLATED):
    b=io.BytesIO()
    with zipfile.ZipFile(b,'w',comp) as f:
        for k,v in files.items(): f.writestr(k,v)
    return base64.b64encode(b.getvalue()).decode()
MAN=json.dumps({'name':'T','version':'1','gameVersions':['1.4']})
TEAM=json.dumps([{'id':'club.atletico-arau','name':'Outro Nome'}])
fails=[]
def check(n,c,extra=''):
    print(('OK   ' if c else 'FALHA'),n,extra)
    if not c: fails.append(n)
PARSE="async b=>{try{const p=await DP.parse(Uint8Array.from(atob(b),c=>c.charCodeAt(0)));return 'ok'}catch(e){return e.message}}"
with sync_playwright() as p:
    br=p.chromium.launch(); cx=br.new_context(viewport={'width':915,'height':412},locale='pt-BR'); cx.route('**/*firebaseio.com/**',lambda r:r.abort()); pg=cx.new_page(); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.clock.set_fixed_time('2026-12-22T12:00:00') 
    pg.goto(URL); pg.wait_for_timeout(5000)
    check('comunicado aparece em 22/12', pg.locator('#dp-news').count()==1)
    pg.screenshot(path='/tmp/news.png')
    check('comunicado sem seletor de idiomas', pg.locator('#dp-news [data-l]').count()==0)
    pg.click('#dp-news [data-x]')
    pg.evaluate("document.querySelectorAll('.modal').forEach(m=>m.hidden=true)")
    pg.screenshot(path='/tmp/menu.png')
    demo=base64.b64encode(open('docs/demo/rodix-demo.zip','rb').read()).decode()
    check('demo válido', pg.evaluate(PARSE,demo)=='ok')
    for n,b,exp in [('lixo',base64.b64encode(b'x'*500).decode(),'zip-corrupt'),('caminho ../',z({'manifest.json':MAN,'../x.json':'{}'}),'zip-path'),
        ('script .js',z({'manifest.json':MAN,'a.js':'alert(1)'}),'zip-type'),('svg',z({'manifest.json':MAN,'badges/a.svg':'<svg/>'}),'zip-type'),
        ('sem manifest',z({'teams.json':TEAM}),'manifest'),('versão errada',z({'manifest.json':json.dumps({'name':'T','version':'1','gameVersions':['9.0']}),'teams.json':TEAM}),'version'),
        ('imagem falsa',z({'manifest.json':MAN,'badges/a.png':'nada'}),'img'),('bomba',z({'manifest.json':MAN,'teams.json':' '*3_000_000}),'zip-big'),
        ('json quebrado',z({'manifest.json':MAN,'teams.json':'[{'}),'zip-corrupt'),('parcial só nomes',z({'manifest.json':MAN,'teams.json':TEAM}),'ok'),('sem compressão',z({'manifest.json':MAN,'teams.json':TEAM},0),'ok')]:
        r=pg.evaluate(PARSE,b); check('pacote: '+n, r.split(':')[0]==exp, r)
    # carreira antiga -> ativar -> desativar
    r=pg.evaluate("""async demo=>{
      newWorld(); const id=Object.values(G.clubs).find(c=>c.dpid==='club.atletico-arau').id;
      const c=()=>G.clubs[id]; const ref=()=>JSON.stringify([c().sq.map(i=>[G.players[i].fn,G.players[i].ln]),c().rep]);
      const out={official:c().name, squad:ref()};
      const pk=await DP.parse(Uint8Array.from(atob(demo),x=>x.charCodeAt(0))); out.stats=DP.stats(pk);
      await DP.add(pk,true); out.on=c().name; out.sameSquad=ref()===out.squad; out.liga=LDEF.BRA1.n; out.logo=!!DP.logo('BRA1');
      DP.strip(); out.stored=c().name; DP.apply(G); out.on2=c().name;
      const key=DP.list()[0].key; await DP.toggle(key,false); out.off=c().name; out.liga2=LDEF.BRA1.n; await DP.toggle(key,true);
      const other=await DP.parse(Uint8Array.from(atob(demo),x=>x.charCodeAt(0))); other.manifest.id='pack.outro'; other.teams[1].name='Conflito'; out.conf=DP.conflicts(other).length;
      newWorld(); const n=Object.values(G.clubs).find(c=>c.dpid==='club.atletico-arau'); out.newSquad=n.sq.map(i=>G.players[i].ln).includes('Buriti')||n.sq.some(i=>['Aroeira','Buriti','Caldeira','Dourado','Encosta','Figueira','Gameleira','Horizonte','Ipezal','Jangada','Lajedo'].includes(G.players[i].ln));
      const bytes=DP.toZip(DP.list()[0]); const back=await DP.parse(bytes); const N=t=>JSON.stringify(t.map(x=>[x.id,x.name,x.colors,!!x.badge,x.kits,x.stadium])); out.round=N(back.teams)===N(DP.list()[0].teams)&&Object.keys(back.images).length===Object.keys(DP.list()[0].images).length;
      await DP.restoreOriginal(); out.restored=n.name; return out}""",demo)
    print(r)
    check('ativar muda o nome em carreira existente', r['on']=='Maré Alta FC')
    check('ativar não mexe no elenco da carreira existente', r['sameSquad'])
    check('save guarda o nome original', r['stored']=='Atlético Araú')
    check('desativar restaura', r['off']==r['official'] and r['liga2']=='Liga Brasileira 1')
    check('conflito detectado', r['conf']>0)
    check('carreira nova recebe elenco do pacote', r['newSquad'])
    check('exportar e reimportar', r['round'])
    check('restaurar originais', r['restored']==r['official'])
    # carreira completa: salvar, recarregar, temporada
    r=pg.evaluate("""async demo=>{
      await DP.toggle(DP.list()[0].key,true); newWorld(); const cl=Object.values(G.clubs).find(c=>c.dpid==='club.atletico-arau');
      await Store.put({slot:3,meta:{name:'t',club:'x',saved:1},data:G}); const s=await Store.get(3); const raw=Object.values(s.data.clubs).find(c=>c.dpid==='club.atletico-arau');
      const saved=[raw.name,raw.logo||null,raw.rxc||null]; G=s.data; migrateWorld(); const loaded=G.clubs[cl.id].name;
      const n=Object.keys(G.comps||{}).length; initComps(null); return {saved,loaded,live:cl.name,n,after:G.clubs[cl.id].name}}""",demo)
    print(r); check('salvar/carregar sem gravar o pacote no save', r['saved']==['Atlético Araú',None,None] and r['loaded']=='Maré Alta FC' and r['after']=='Maré Alta FC')
    # save antigo (antes da 1.4: sem dpid)
    r=pg.evaluate("""()=>{DP.strip(); for(const k in G.clubs){delete G.clubs[k].dpid;delete G.clubs[k].dpdone} for(const k in G.players)delete G.players[k].dpid;
      const before=JSON.stringify([G.champions,G.leagues,Object.values(G.players).map(p=>[p.ovr,p.club,p.s])]); migrateWorld();
      return {same:before===JSON.stringify([G.champions,G.leagues,Object.values(G.players).map(p=>[p.ovr,p.club,p.s])]), ids:Object.values(G.clubs).filter(c=>c.dpid).length, total:Object.keys(G.clubs).length}}""")
    print(r); check('save antigo: resultados, contratos e estatísticas intactos', r['same'] and r['ids']>400)
    # telas
    pg.evaluate("G=null; document.querySelectorAll('.modal').forEach(m=>m.hidden=true); show('s-menu')"); pg.wait_for_timeout(1500)
    pg.evaluate("document.querySelectorAll('.modal').forEach(m=>m.hidden=true)")
    pg.click('[data-dp="open"]'); pg.wait_for_timeout(500); check('entra sem aviso', pg.locator('#modal').is_hidden()); pg.screenshot(path='/tmp/dp.png')
    pg.set_input_files('#dp-file','docs/demo/rodix-demo.zip'); pg.wait_for_timeout(1500); pg.screenshot(path='/tmp/preview.png'); pg.click('[data-dp="install-on"]'); pg.wait_for_timeout(2000); pg.screenshot(path='/tmp/mine.png')
    pg.click('[data-dp="home"]'); pg.click('#dp-root [data-dp="create"]'); pg.wait_for_timeout(3000); pg.screenshot(path='/tmp/editor.png')
    pg.fill('#ed-name','Meu Time Teste'); pg.locator('#ed-name').blur(); pg.click('[data-dp="ed-undo"]'); check('desfazer', pg.input_value('#ed-name')!='Meu Time Teste')
    pg.fill('#ed-name','Meu Time Teste'); pg.locator('#ed-name').blur()
    png=pg.evaluate("(()=>{const c=document.createElement('canvas');c.width=c.height=900;c.getContext('2d').fillRect(100,100,700,700);return c.toDataURL().split(',')[1]})()")
    pg.click('[data-dp="pick-badge"]'); pg.set_input_files('#dp-img',files=[{'name':'e.png','mimeType':'image/png','buffer':base64.b64decode(png)}]); pg.wait_for_timeout(800)
    for t in ['players','comps','info']: pg.click(f'[data-dp="tab"][data-k="{t}"]'); pg.wait_for_timeout(300); pg.screenshot(path=f'/tmp/ed_{t}.png')
    pg.click('[data-dp="ed-save"]'); pg.wait_for_timeout(2000)
    check('editor salva pacote', pg.evaluate("DP.list().some(p=>p.manifest.id.startsWith('pack.user-')&&p.teams.some(t=>t.name==='Meu Time Teste'&&t.badge))"))
    with pg.expect_download() as d: pg.click('[data-dp="ed-export"]')
    zz=zipfile.ZipFile(d.value.path()); check('exportação gera zip íntegro', zz.testzip() is None and 'manifest.json' in zz.namelist(), str(zz.namelist()))
    pg.click('[data-dp="leave"]'); pg.click('[data-dp="tut"]')
    for i in range(6): pg.click("#modal-box .btn.pri")
    check('tutorial com 7 passos', '7/7' in pg.inner_text('#modal-box')); pg.click('#modal-box [data-dp="close"]')
    pg.click('#dp-root [data-dp="mine"]')
    with pg.expect_download() as d2: pg.locator('[data-dp="share"]').first.click()
    check('compartilhar gera o arquivo', d2.value.suggested_filename.endswith('.zip'))
    pg.click('[data-dp="home"]'); pg.click('[data-dp="menu"]'); check('aviso sem botões no menu', pg.locator('#dp-banner').count()==1 and pg.locator('#dp-banner button').count()==0); pg.screenshot(path='/tmp/menu2.png')
    for lg in ['en','es','fr','de','tr','pt']: pg.evaluate(f"setLang('{lg}')")
    # relógio e hora do servidor
    srv_state={'over':401,'ok':200,'off':False}
    def clock(route):
        if srv_state['off']: return route.abort()
        route.fulfill(status=srv_state['over' if '/over' in route.request.url else 'ok'],headers={'Access-Control-Allow-Origin':'*'},body='null')
    pg.route('**/clock/*.json*',clock)
    def at(t,**kw):
        srv_state.update(kw); pg.clock.set_fixed_time(t); pg.reload(); pg.wait_for_timeout(5000)
    def fresh(): pg.evaluate("localStorage.removeItem('rodix-news14'); delete CFG.news14; saveCfg()")
    order=lambda: pg.evaluate("[...document.querySelectorAll('#s-menu .tilegrid3 .tile')].filter(e=>!e.hidden).map(e=>e.dataset.act||e.dataset.dp||e.id)")
    def box(sel): pg.wait_for_timeout(300); return pg.locator(sel).bounding_box()
    fresh(); at('2026-12-28T23:59:00-03:00'); check('28/12 23:59: novidades no menu', pg.locator('#dp-newsbtn').is_visible())
    pg.evaluate("document.querySelectorAll('#dp-news').forEach(e=>e.remove())"); pg.set_viewport_size({'width':915,'height':412}); old=box('#dp-newsbtn'); pg.screenshot(path='/tmp/menu_antes.png')
    fresh(); at('2026-12-29T00:00:30-03:00', off=True)
    check('29/12 sem internet: some', pg.locator('#dp-newsbtn').count()==0 and pg.locator('#dp-news').count()==0)
    new=box('#s-menu [data-act="quick-match"]'); pg.screenshot(path='/tmp/menu_depois.png')
    check('partida rápida no lugar exato', abs(new['x']-old['x'])<2 and order()[-1]=='quick-match', f'{old} {new} {order()}')
    at('2026-12-22T12:00:00-03:00', off=True); check('voltar a data não reexibe (sem internet)', pg.locator('#dp-newsbtn').count()==0 and pg.locator('#dp-news').count()==0)
    at('2026-12-22T12:00:00-03:00', off=False, over=401); check('voltar a data não reexibe (com internet)', pg.locator('#dp-newsbtn').count()==0)
    pg.evaluate("localStorage.removeItem('rodix-news14')"); at('2026-12-22T12:00:00-03:00'); check('registro também fica nos saves', pg.locator('#dp-newsbtn').count()==0)
    fresh(); at('2026-12-20T12:00:00-03:00', over=200); check('servidor diz que acabou: some mesmo com data atrasada', pg.locator('#dp-newsbtn').count()==0)
    fresh(); at('2027-01-10T12:00:00-03:00', over=401, ok=200); check('relógio adiantado + servidor antes do fim: continua', pg.locator('#dp-newsbtn').count()==1 and pg.locator('#dp-newsbtn').is_visible())
    fresh(); at('2027-01-10T12:00:00-03:00', ok=401); check('regras sem o relógio: vale a data do aparelho', pg.locator('#dp-newsbtn').count()==0)
    check('sem erros de página', not errs, str(errs[:6]))
    br.close()
srv.shutdown(); print('falhas:',fails); sys.exit(1 if fails else 0)
