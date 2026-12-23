#!/usr/bin/env python3
"""Testa a Central da Comunidade no Chromium com um Firebase de mentira e confere cada escrita nas regras reais.
Uso: npm i --no-save targaryen && python3 tools/test_community.py"""
import os,json,time,threading,functools,http.server,subprocess,urllib.parse,copy,sys
from playwright.sync_api import sync_playwright
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(root)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=root)); threading.Thread(target=srv.serve_forever,daemon=True).start()
URL=f'http://127.0.0.1:{srv.server_port}/www/index.html'
db={}; users={}; log=[]; fails=[]
def check(n,c,extra=''):
    print(('OK   ' if c else 'FALHA'),n,extra)
    if not c: fails.append(n)
def get(path):
    v=db
    for k in path.split('/'): v=v.get(k) if isinstance(v,dict) else None
    return v
def put(path,val):
    ks=path.split('/'); v=db
    for k in ks[:-1]: v=v.setdefault(k,{})
    if val is None: v.pop(ks[-1],None)
    else: v[ks[-1]]=val
def resolve(path,val):
    if isinstance(val,dict):
        if '.sv' in val: return int(time.time()*1000) if val['.sv']=='timestamp' else (get(path) or 0)+val['.sv']['increment']
        return {k:resolve(path+'/'+k,x) for k,x in val.items()}
    return val
def fb(route):
    r=route.request; u=urllib.parse.urlparse(r.url); q=urllib.parse.parse_qs(u.query)
    H={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','Access-Control-Allow-Methods':'*'}
    if r.method=='OPTIONS': return route.fulfill(status=204,headers=H)
    def out(o,s=200): route.fulfill(status=s,headers=H,content_type='application/json',body=json.dumps(o))
    if 'securetoken' in u.netloc:
        uid=urllib.parse.parse_qs(r.post_data)['refresh_token'][0]; return out({'id_token':uid,'refresh_token':uid,'expires_in':'3600'})
    if 'identitytoolkit' in u.netloc:
        op=u.path.split(':')[1]; b=json.loads(r.post_data or '{}')
        if op=='signUp':
            uid=(b.get('email') or 'anon%d'%len(users)).split('@')[0]
            if uid in users: return out({'error':{'message':'EMAIL_EXISTS'}},400)
            users[uid]={'email':b.get('email'),'pw':b.get('password'),'ok':False}; return out({'localId':uid,'idToken':uid,'refreshToken':uid,'email':b.get('email')})
        if op=='signInWithPassword':
            uid=b['email'].split('@')[0]
            if users.get(uid,{}).get('pw')!=b['password']: return out({'error':{'message':'INVALID_LOGIN_CREDENTIALS'}},400)
            return out({'localId':uid,'idToken':uid,'refreshToken':uid,'email':b['email']})
        if op=='lookup': u=users[b['idToken']]; return out({'users':[{'emailVerified':u['ok'],'email':u['email'],'createdAt':str(int(time.time()*1000)-86400000)}]})
        if op=='update':
            x=users[b['idToken']]; x['pw']=b.get('password',x['pw']); return out({'idToken':b['idToken'],'refreshToken':b['idToken'],'email':x['email']})
        if op=='delete': users.pop(b['idToken']); return out({})
        return out({})
    path=u.path.strip('/')[:-5].strip('/'); who=q.get('auth',[None])[0]
    if r.method=='GET': return out(get(path) if path else db)
    body=json.loads(r.post_data); before=copy.deepcopy(db)
    if any(k.split('/')[1] in ('dl','rate','report') and get(k) is not None for k in body): return out({'error':'Permission denied'},401)  # marca já existe
    log.append({'uid':who,'email':users.get(who,{}).get('email'),'verified':bool(users.get(who,{}).get('ok')),'data':before,'patch':body})
    for k,v in {k:resolve(k,v) for k,v in body.items()}.items(): put(k,v)
    out(body)
def quiet(pg):
    pg.evaluate("document.querySelectorAll('#dp-news').forEach(e=>e.remove());document.getElementById('modal').hidden=true")
with sync_playwright() as p:
    br=p.chromium.launch(); errs=[]
    def newpg(gate=False):
        cx=br.new_context(viewport={'width':915,'height':412},locale='pt-BR'); 
        for pat in ['**/*identitytoolkit.googleapis.com/**','**/*securetoken.googleapis.com/**','**/*firebaseio.com/**']: cx.route(pat,fb)
        if not gate: cx.add_init_script("localStorage.setItem('rodix-dpa-safe',JSON.stringify({ok:1,tip:1}))")
        pg=cx.new_page(); pg.on('pageerror',lambda e:errs.append(str(e))); pg.goto(URL); pg.wait_for_timeout(5000); quiet(pg); return pg
    def dob(pg,y,consent=False):
        pg.fill('#dpa-d','10'); pg.fill('#dpa-m','3'); pg.fill('#dpa-y',str(y))
        if consent: pg.check('#dpa-consent')
        pg.click('#modal [data-dpa="age-ok"]'); pg.wait_for_timeout(500)
    def conta_(pg): pg.click('#s-menu [data-dp="open"]'); pg.wait_for_timeout(900); pg.evaluate("DPC.open()"); pg.wait_for_timeout(900); pg.click('[data-dpc="account"]'); pg.wait_for_timeout(700)
    g=newpg(True); conta_(g); box=lambda: g.inner_text('#modal')
    check('idade: tela neutra', 'data de nascimento' in box() and '13' not in box()); g.screenshot(path='/tmp/g_age.png')
    dob(g,2018); check('criança precisa de adulto', 'Chame um adulto' in box()); g.screenshot(path='/tmp/g_adult.png')
    dob(g,2010,True); check('adolescente não autoriza', 'Só um adulto' in box())
    g.uncheck('#dpa-consent'); dob(g,1980); check('exige autorização do adulto', 'Marque a autorização' in box())
    dob(g,1980,True); check('aviso de segurança', 'Fique seguro' in box()); g.screenshot(path='/tmp/g_tip.png')
    g.click('#modal [data-dpa="tip-ok"]'); g.wait_for_timeout(700); check('depois vai para o login', g.locator('#dpa-nick').count()==1)
    g.click('#dp-root [data-dpa="guest"]'); g.wait_for_timeout(600)
    g.evaluate("localStorage.setItem('rodix-dpa-safe',JSON.stringify({ok:1,tip:1,off:1}))"); g.click('[data-dpc="account"]'); g.wait_for_timeout(600)
    check('pais desligam a comunidade', 'desligou a comunidade' in box())
    g.click('#modal [data-dpa="parents"]'); dob(g,1980); check('controle dos pais', 'Ligar a comunidade' in box()); g.screenshot(path='/tmp/g_parents.png')
    g.click('#modal [data-dpa="social"]'); g.wait_for_timeout(600); check('religa', g.evaluate("!JSON.parse(localStorage.getItem('rodix-dpa-safe')).off"))
    a=newpg()
    check('banner do evento no menu', 'primeiros criadores' in a.inner_text('#dp-banner').lower() and a.locator('#s-menu [data-dpc="open"]').count()==0)
    a.click('#dp-banner [data-dpe="open"]'); a.wait_for_timeout(1200); a.screenshot(path='/tmp/ev.png')
    check('tela do evento com os dois botões', a.locator('#dpe [data-dpe="create"]').is_visible() and a.locator('#dpe [data-dpe="learn"]').is_visible())
    for w,h,n in [(667,331,'peq'),(1280,720,'gr'),(390,780,'ret')]:
        a.set_viewport_size({'width':w,'height':h}); a.wait_for_timeout(900); a.screenshot(path='/tmp/ev_%s.png'%n)
    a.set_viewport_size({'width':915,'height':412})
    a.click('#dpe [data-dpe="learn"]'); a.wait_for_timeout(700); check('aprender abre o tutorial', '1/5' in a.inner_text('#dpt') and a.locator('#dpe').count()==0); a.click('#dpt [data-tut="close"]'); a.wait_for_timeout(500); quiet(a)
    a.evaluate("show('s-menu')"); a.click('#dp-banner [data-dpe="open"]'); a.click('#dpe [data-dpe="create"]'); a.wait_for_timeout(900)
    check('criar abre o editor', a.locator('#ed-name').count()==1 and a.locator('#dpe').count()==0); quiet(a); a.evaluate("show('s-menu')"); a.screenshot(path='/tmp/c_menu.png')
    a.click('#s-menu [data-dp="open"]'); a.wait_for_timeout(900); a.evaluate("DPC.open()"); a.wait_for_timeout(600)
    check('comunidade vazia', 'A comunidade começa com você' in a.inner_text('#dp-root') and a.locator('#dp-root [data-dpc="view"]').count()==0); a.screenshot(path='/tmp/c_empty.png')
    # criar no editor e publicar
    a.click('#dpc-list [data-dpc="create"]'); a.wait_for_timeout(800); quiet(a)
    a.fill('#ed-name','Clube do Teste'); a.locator('#ed-name').dispatch_event('change')
    a.click('[data-dp="ed-draft"]'); a.wait_for_timeout(800)
    check('rascunho salvo sem ativar', a.evaluate("DP.list().length==1 && !DP.list()[0].on"))
    a.click('[data-dp="ed-publish"]'); a.wait_for_timeout(800)
    check('pede login para publicar', a.locator('#dpa-nick').count()==1 and a.locator('#dpa-pass2,#dpa-email').count()==0); a.screenshot(path='/tmp/a_login.png')
    a.click('#dp-root [data-dpa="signup"]'); a.wait_for_timeout(400); a.screenshot(path='/tmp/a_signup.png')
    def conta(pg,nick,pw,pw2=None,terms=True):
        pg.fill('#dpa-nick',nick); pg.fill('#dpa-pass',pw); pg.fill('#dpa-pass2',pw2 or pw)
        pg.set_checked('#dpa-terms',terms); pg.click('#dp-root .dpa-go'); pg.wait_for_timeout(1500)
    def aviso(pg): return pg.inner_text('#dpa-msg')
    check('cadastro sem e-mail', a.locator('#dpa-email').count()==0)
    conta(a,'Rodix_Oficial','segredo1'); check('nome reservado', 'reservado' in aviso(a) and not users.get('rodix_oficial'))
    conta(a,'Ana','segredo1','outra99'); check('confirmação de senha', 'não são iguais' in aviso(a) and 'ana' not in users)
    conta(a,'Ana','segredo1',terms=False); check('exige aceitar as regras', 'ana' not in users)
    a.click('#dp-root [data-dpa="eye"][data-k="dpa-pass"]'); check('mostrar senha', a.get_attribute('#dpa-pass','type')=='text')
    a.click('[data-dpa="pick"][data-k="3"]'); conta(a,'Ana','segredo1')
    check('nome reservado no servidor', get('dp/names/ana')=='ana' and get('dp/users/ana/nick')=='Ana' and 'email' not in get('dp/users/ana'))
    check('identificador interno', users['ana']['email']=='ana@jogador.rodix.invalid')
    check('avatar escolhido no cadastro', get('dp/users/ana/av')==3)
    check('formulário de publicação', a.locator('#dpc-pack').count()==1)
    check('autor automático', a.locator('#dpc-nick').count()==0 and 'Ana' in a.inner_text('#dp-root')); a.fill('#dpc-name','Pacote da Ana'); a.fill('#dpc-desc','Clubes novos')
    a.click('[data-dpc="publish"]'); a.wait_for_timeout(500); check('exige autorização', not get('dp/pub')); a.click('#modal [data-dpc="close"]')
    a.check('#dpc-auth'); a.fill('#dpc-desc','veja www.site.com'); a.click('[data-dpc="publish"]'); a.wait_for_timeout(500); check('bloqueia link', not get('dp/pub')); a.click('#modal [data-dpc="close"]')
    a.fill('#dpc-desc','porra'); a.click('[data-dpc="publish"]'); a.wait_for_timeout(500); check('bloqueia palavrão', not get('dp/pub')); a.click('#modal [data-dpc="close"]')
    a.fill('#dpc-desc','Clubes novos'); a.set_input_files('#dpc-img','www/apple-touch-icon.png') if os.path.exists('www/apple-touch-icon.png') else None; a.wait_for_timeout(500)
    a.screenshot(path='/tmp/c_form.png')
    a.click('[data-dpc="publish"]'); a.wait_for_timeout(2000)
    pubs=get('dp/pub') or {}; check('publicado', len(pubs)==1 and get('dp/meta/first') is True)
    pid=list(pubs)[0]; h1=get('dp/pub/'+pid+'/h'); check('impressão do conteúdo gravada', bool(h1) and len(h1)==64 and get('dp/hash/'+h1)==pid and get('dp/last/ana/id')==pid); quiet(a); a.screenshot(path='/tmp/c_view.png')
    a.fill('body','') if False else None
    a.click('[data-dpc="update"]'); a.wait_for_timeout(900); a.fill('#dpc-ver','2'); a.check('#dpc-auth'); a.click('[data-dpc="publish"]'); a.wait_for_timeout(2000); quiet(a)
    check('atualização', get('dp/pub/'+pid+'/ver')=='2')
    # outro jogador
    b=newpg()
    check('aviso continua com 1 criador', b.locator('#dp-banner').count()==1)
    b.click('#s-menu [data-dp="open"]'); b.wait_for_timeout(900); b.evaluate("DPC.open()"); b.wait_for_timeout(900)
    check('lista mostra o pacote', 'Pacote da Ana' in b.inner_text('#dpc-list')); b.screenshot(path='/tmp/c_list.png')
    b.fill('#dpc-q','nada disso'); check('busca filtra', 'Pacote da Ana' not in b.inner_text('#dpc-list')); b.fill('#dpc-q','ana')
    b.click('[data-dpc="view"]'); b.wait_for_timeout(300); b.click('[data-dpc="get"]'); b.wait_for_timeout(1500); quiet(b)
    check('baixou sem conta e contou', b.evaluate("DP.list().length==1 && !DP.list()[0].on") and get('dp/pub/'+pid+'/dl')==1)
    b.click('[data-dpc="apply"]'); b.wait_for_timeout(1200); b.click('#modal [data-dp="install-on"]'); b.wait_for_timeout(1200)
    check('aplicar ativa o pacote', b.evaluate("DP.list().some(p=>p.on)") and get('dp/pub/'+pid+'/dl')==1); quiet(b)
    b.evaluate("DPC.open()"); b.wait_for_timeout(900); b.click('[data-dpc="view"]')
    b.click('[data-dpc="star"][data-n="4"]'); b.wait_for_timeout(500); b.click('#dp-root [data-dpa="signup"]')
    def conta2(pg,nick,pw):
        pg.fill('#dpa-nick',nick); pg.fill('#dpa-pass',pw); pg.fill('#dpa-pass2',pw); pg.check('#dpa-terms'); pg.click('#dp-root .dpa-go'); pg.wait_for_timeout(1200)
    conta2(b,'ANA','segredo2'); check('nome repetido com outra caixa', 'já está em uso' in b.inner_text('#dpa-msg') and len(users)<=3)
    conta2(b,'Bia10','segredo2')
    b.click('[data-dpc="star"][data-n="4"]'); b.wait_for_timeout(900)
    check('nota 4', get('dp/pub/'+pid+'/rsum')==4 and get('dp/pub/'+pid+'/rn')==1)
    b.click('[data-dpc="report"]'); b.wait_for_timeout(900)
    check('conta nova não denuncia', 'depois de 24 horas' in b.inner_text('#modal-box') and 'luccagomescarvalho' not in b.inner_text('#modal-box') and not get('dp/pub/'+pid+'/rep')); quiet(b)
    put('dp/users/bia10/at',int(time.time()*1000)-2*86400000); b.evaluate("(()=>{const u=JSON.parse(localStorage.getItem('rodix-dpc-user'));delete u.at;localStorage.setItem('rodix-dpc-user',JSON.stringify(u))})()")
    b.reload(); b.wait_for_timeout(5000); quiet(b); b.evaluate("DPC.open()"); b.wait_for_timeout(900); b.click('[data-dpc="view"]')
    b.click('[data-dpc="report"]'); b.wait_for_timeout(900); b.click('#modal [data-dpc="report-ok"] >> nth=0'); b.wait_for_timeout(900); quiet(b)
    dev=get('dp/report/'+pid+'/bia10/dev'); check('denúncia', get('dp/pub/'+pid+'/rep')==1 and len(dev or '')==64 and get('dp/reportdev/'+pid+'/'+dev)=='bia10')
    # favoritos com conta: grava no Firebase e aparece em outro aparelho
    b.evaluate("DPC.open()"); b.wait_for_timeout(900); b.click('#dpc-list [data-dpc="fav"]'); b.wait_for_timeout(900)
    check('favorito sincronizado', get('dp/fav/bia10/'+pid) is True)
    n=newpg(); n.evaluate("localStorage.setItem('rodix-dpc-blocked',JSON.stringify(['x1','x2']));localStorage.setItem('rodix-dpc-blocknick',JSON.stringify({x1:'Zeca',x2:'Nina'}))")
    n.evaluate("DPUI.open()"); n.wait_for_timeout(1500); n.click('[data-dpc="blocked"]'); n.wait_for_timeout(500)
    check('lista de bloqueados', 'Zeca' in n.inner_text('#modal-box') and 'Nina' in n.inner_text('#modal-box')); n.screenshot(path='/tmp/c_blocked.png')
    n.click('#modal [data-dpc="unblock-one"][data-k="x1"]'); n.wait_for_timeout(500)
    check('desbloqueia um por vez', n.evaluate("localStorage.getItem('rodix-dpc-blocked')")=='["x2"]' and 'Zeca' not in n.inner_text('#modal-box'))
    n=newpg(); n.evaluate("DPC.open()"); n.wait_for_timeout(900); antes=len(log); n.click('#dpc-list [data-dpc="fav"]'); n.wait_for_timeout(600)
    check('favorito sem conta fica no aparelho', len(log)==antes and n.evaluate("Object.keys(JSON.parse(localStorage.getItem('rodix-dpc-fav'))).length")==1)
    n.evaluate("DPUI.open()"); n.wait_for_timeout(600); n.click('.dpx-nav [data-dp="mine"]'); n.click('[data-dp="msub"][data-k="fav"]'); n.wait_for_timeout(700)
    check('seção Favoritos em Meus', 'Pacote da Ana' in n.inner_text('#dp-root')); n.screenshot(path='/tmp/c_fav.png')
    # nova versão publicada: nada muda sozinho no outro jogador
    down=get('dp/pub/'+pid+'/dl')
    a.evaluate("DPC.open()"); a.wait_for_timeout(900); a.click('[data-dpc="view"]'); a.click('[data-dpc="update"]'); a.wait_for_timeout(900)
    a.fill('#dpc-desc','Versao tres'); a.fill('#dpc-ver','3'); a.fill('#dpc-notes','Uniformes novos'); a.check('#dpc-auth'); a.click('[data-dpc="publish"]'); a.wait_for_timeout(2000); quiet(a)
    check('atualizar mantém downloads e nota', get('dp/pub/'+pid+'/dl')==down and get('dp/pub/'+pid+'/rsum')==4)
    check('histórico gravado', any(h.get('notes')=='Uniformes novos' for h in (get('dp/hist/'+pid) or {}).values()))
    b.evaluate("Store.put({id:'save-teste',name:'x',t:1})"); saves=b.evaluate("Store.all().then(l=>JSON.stringify(l))")
    b.evaluate("DPC.open()"); b.wait_for_timeout(900)
    check('selo de atualização', 'Atualização disponível' in b.inner_text('#dpc-list'))
    check('não atualiza sozinho', b.evaluate("DP.list()[0].manifest.description")=='Clubes novos')
    b.evaluate("DPUI.mine('inst')"); b.wait_for_timeout(700); b.screenshot(path='/tmp/c_upd.png')
    b.click('#dp-root [data-dpc="upd-all"]'); b.wait_for_timeout(300); check('pede consentimento', b.evaluate("DP.list()[0].manifest.description")=='Clubes novos')
    b.click('#modal [data-dpc="upd-ok"]'); b.wait_for_timeout(2500); quiet(b)
    check('atualizou e continua ativo', b.evaluate("DP.list().length==1 && DP.list()[0].on>0 && DP.list()[0].manifest.description=='Versao tres' && !DPC.pendingList().length"))
    check('saves preservados', b.evaluate("Store.all().then(l=>JSON.stringify(l))")==saves)
    b.evaluate("DPC.open()"); b.wait_for_timeout(900); b.click('#dpc-list [data-dpc="view"]'); b.wait_for_timeout(900)
    check('histórico na página', 'Uniformes novos' in b.inner_text('#dp-root')); b.screenshot(path='/tmp/c_hist.png', full_page=True)
    b.click('#dp-root [data-dpc="rev"]'); b.click('#modal [data-dpc="rev-ok"]'); b.wait_for_timeout(1500); quiet(b)
    check('volta à versão anterior', b.evaluate("DP.list()[0].manifest.description")=='Clubes novos' and b.evaluate("DPC.pendingList().length")==1)
    b.reload(); b.wait_for_timeout(5000); quiet(b)
    check('selo de atualização no botão DataPacks', b.locator('#s-menu [data-dp="open"] .dp-badge').count()==1); b.screenshot(path='/tmp/c_menu2.png')
    b.evaluate("DPC.open()"); b.wait_for_timeout(900); b.click('#dpc-list [data-dpc="fav"]'); b.wait_for_timeout(900)
    check('desfavoritar apaga no Firebase', get('dp/fav/bia10/'+pid) is None)
    b.click('#dpc-list [data-dpc="fav"]'); b.wait_for_timeout(900)
    put('dp/pub/'+pid+'/rep',2); b.evaluate("DPC.open()"); b.wait_for_timeout(900)
    check('2 denúncias ainda mostram', 'Pacote da Ana' in b.inner_text('#dpc-list'))
    put('dp/pub/'+pid+'/rep',3); b.evaluate("DPC.open()"); b.wait_for_timeout(900)
    check('3 denúncias escondem', 'Pacote da Ana' not in b.inner_text('#dpc-list'))
    # perfil público do criador, visto por outra pessoa
    put('dp/pub/'+pid+'/rep',0); n.evaluate("DPC.open()"); n.wait_for_timeout(900); n.click('#dpc-list [data-dpa="profile"]'); n.wait_for_timeout(1500)
    t=n.inner_text('#dp-root'); check('perfil público sem e-mail', 'Ana' in t and 'Pacote da Ana' in t and '@x.com' not in t and 'Excluir conta' not in t); n.screenshot(path='/tmp/a_public.png')
    put('dp/pub/'+pid+'/rep',3); a.evaluate("DPC.open()"); a.wait_for_timeout(900); a.click('[data-dpc="view"]')
    a.click('[data-dpc="unpub"]'); a.wait_for_timeout(500); check('oculto não se apaga', 'não pode ser alterado' in a.inner_text('#modal-box') and get('dp/pub/'+pid)); quiet(a)
    put('dp/pub/'+pid+'/rep',0)
    # conteúdo idêntico: outra conta publica a cópia que baixou
    antes=len(get('dp/pub')); b.evaluate("DPC.form(DP.list()[0].key)"); b.wait_for_timeout(1500); b.fill('#dpc-name','Cópia do pacote'); b.check('#dpc-auth'); b.click('[data-dpc="publish"]'); b.wait_for_timeout(3000)
    check('cópia idêntica é recusada', 'já foi publicado' in b.inner_text('#modal-box') and len(get('dp/pub'))==antes, b.inner_text('#modal-box')[:120]); quiet(b)
    # imagem barrada pelo filtro (simulado: não há imagem imprópria no teste)
    put('dp/last/bia10',None); b.evaluate("window.__all=DPIMG.all; DPIMG.all=async()=>false;0"); b.click('[data-dpc="publish"]'); b.wait_for_timeout(2000)
    check('imagem imprópria bloqueia a publicação', 'não pode ser publicada' in b.inner_text('#modal-box') and len(get('dp/pub'))==antes); quiet(b)
    b.evaluate("DPC.open()"); b.wait_for_timeout(900); b.click('#dpc-list [data-dpc="view"]'); b.click('[data-dpc="share"]'); b.wait_for_timeout(1500)
    check('imagem imprópria bloqueia baixar e compartilhar', 'foi bloqueada' in b.inner_text('#modal-box')); quiet(b); b.evaluate("DPIMG.all=window.__all;0")
    put('dp/pub/'+pid+'/rep',3)
    # entrar com nome e senha em outro aparelho, sem diferenciar maiúsculas
    m=newpg(); m.evaluate("DPC.open()"); m.wait_for_timeout(900); m.click('[data-dpc="account"]'); m.wait_for_timeout(500); m.screenshot(path='/tmp/a_login.png')
    m.fill('#dpa-nick','ANA'); m.fill('#dpa-pass','errada1'); m.click('#dp-root .dpa-go'); m.wait_for_timeout(900)
    check('erro amigável', m.inner_text('#dpa-msg')=='Nome ou senha incorretos.')
    m.fill('#dpa-pass','segredo1'); m.click('#dp-root .dpa-go'); m.wait_for_timeout(1800)
    check('entra com nome e senha', 'Pacote da Ana' in m.inner_text('#dp-root') and 'Excluir conta' in m.inner_text('#dp-root') and '.invalid' not in m.inner_text('#dp-root'))
    m.reload(); m.wait_for_timeout(5000); quiet(m); check('permanece conectado', 'ana' in (m.evaluate("localStorage.getItem('rodix-dpc-user')") or ''))
    m.evaluate("DPC.open()"); m.wait_for_timeout(900); m.click('[data-dpc="account"]'); m.wait_for_timeout(1200); m.click('[data-dpa="change-pass"]')
    def troca(old,new):
        m.fill('#dpa-old',old); m.fill('#dpa-pass',new); m.fill('#dpa-pass2',new); m.click('#dp-root .dpa-go'); m.wait_for_timeout(1500)
    troca('chute99','novasenha1'); check('troca exige a senha atual', m.inner_text('#dpa-msg')=='Senha atual incorreta.' and users['ana']['pw']=='segredo1')
    troca('segredo1','novasenha1'); check('senha trocada', users['ana']['pw']=='novasenha1')
    # conta antiga (criada com e-mail) sem nome
    users['velho']={'email':'velho@x.com','pw':'segredo3','ok':False}
    o2=newpg(); o2.evaluate("DPC.open()"); o2.wait_for_timeout(900); o2.click('[data-dpc="account"]')
    o2.fill('#dpa-nick','velho@x.com'); o2.fill('#dpa-pass','segredo3'); o2.uncheck('#dpa-remember'); o2.click('#dp-root .dpa-go'); o2.wait_for_timeout(1500)
    check('conta antiga entra pelo e-mail e escolhe nome', o2.locator('#dpa-nick').count()==1 and o2.locator('#dpa-pass').count()==0); o2.screenshot(path='/tmp/a_nick.png')
    check('não permanecer conectado', o2.evaluate("localStorage.getItem('rodix-dpc-user')") is None)
    o2.fill('#dpa-nick','Veterano'); o2.click('#dp-root .dpa-go'); o2.wait_for_timeout(1500)
    check('nome salvo na conta antiga', get('dp/users/velho/nick')=='Veterano' and get('dp/names/veterano')=='velho')
    n2=newpg(); n2.evaluate("DPC.open()"); n2.wait_for_timeout(900); n2.click('[data-dpc="account"]'); n2.click('[data-dpa="signup"]'); n2.wait_for_timeout(400); n2.screenshot(path='/tmp/a_signup.png')
    # o aviso dura até 3 jogadores diferentes publicarem
    def fake(i,uid): put('dp/pub/x%d'%i,{'uid':uid,'nick':uid,'name':'Extra %d'%i,'cat':'full','ver':'1','up':1,'dl':0,'rsum':0,'rn':0,'rep':0,'size':1})
    def abre():
        x=newpg(); x.wait_for_timeout(800); return x
    fake(1,'dois'); fake(2,'dois'); v=abre(); check('2 criadores: aviso continua', v.locator('#dp-banner').count()==1)
    fake(3,'tres'); v.reload(); v.wait_for_timeout(5000); quiet(v); check('3 criadores: aviso some', v.locator('#dp-banner').count()==0)
    put('dp/pub/x3',None); v.reload(); v.wait_for_timeout(5000); quiet(v); check('não volta depois', v.locator('#dp-banner').count()==0)
    put('dp/pub/x1',None); put('dp/pub/x2',None)
    # dona exclui a conta
    a.evaluate("DPC.open()"); a.wait_for_timeout(900); a.click('[data-dpc="account"]'); a.wait_for_timeout(1500); t=a.inner_text('#dp-root'); check('meu perfil', 'Ana' in t and 'Pacote da Ana' in t and 'Excluir conta' in t); a.screenshot(path='/tmp/a_profile.png', full_page=True)
    a.click('[data-dpa="avatar"] >> nth=0'); a.click('#modal [data-dpa="set-av"][data-k="7"]'); a.wait_for_timeout(600); check('troca avatar', get('dp/users/ana/av')==7)
    a.click('[data-dpa="delete"]'); a.wait_for_timeout(400); a.screenshot(path='/tmp/a_del.png')
    check('excluir pede só a senha', a.locator('#modal input').count()==1 and 'Excluir definitivamente' in a.inner_text('#modal') and 'Cancelar' in a.inner_text('#modal'))
    a.fill('#dpa-delpw','errada123'); a.click('#modal [data-dpa="delete-ok"]'); a.wait_for_timeout(900); check('senha errada não exclui', 'ana' in users and 'Senha atual incorreta' in a.inner_text('#modal'))
    a.fill('#dpa-delpw',users['ana']['pw']); a.press('#dpa-delpw','Enter'); a.wait_for_timeout(2500)
    check('excluir conta apaga publicações (a impressão do pacote oculto fica)', not get('dp/pub') and not get('dp/file') and list((get('dp/hash') or {}).values())==[pid] and not get('dp/hist') and 'ana' not in users and not get('dp/names/ana') and not get('dp/users/ana'))
    # offline
    c=br.new_context(viewport={'width':915,'height':412},locale='pt-BR'); c.route('**/*firebaseio.com/**',lambda r:r.abort()); o=c.new_page(); o.on('pageerror',lambda e:errs.append(str(e))); o.goto(URL); o.wait_for_timeout(5000); quiet(o)
    o.click('#s-menu [data-dp="open"]'); o.wait_for_timeout(900); check('sem internet avisa e não quebra', 'Sem conexão' in o.inner_text('#dp-root'))
    check('sem erros de página', not errs, errs[:3])
json.dump(log,open('/tmp/patches.json','w'))
js=r"""const T=require(process.cwd()+'/node_modules/targaryen'),rules=require(process.cwd()+'/firebase/database.rules.json'),log=require('/tmp/patches.json');let bad=0;
for(const x of log){for(const k in x.patch){const v=x.patch[k];if(v&&v['.sv']&&v['.sv'].increment!==undefined){let d=x.data;for(const q of k.split('/'))d=d&&d[q];x.patch[k]=(d||0)+v['.sv'].increment}}
const auth=x.uid?{uid:x.uid,token:x.email?{email:x.email,email_verified:x.verified}:{}}:null;const r=T.database(rules,x.data,Date.now()).as(auth).update('/',x.patch);
if(!r.allowed){bad++;console.log('recusado',x.uid,Object.keys(x.patch),r.info.slice(-1500))}}console.log(log.length,bad)"""
r=subprocess.run(['node','-e',js],capture_output=True,text=True); n=r.stdout.strip().split('\n')[-1] if r.stdout.strip() else ''
check('escritas do app aceitas pelas regras reais', n.endswith(' 0'), n if n.endswith(' 0') else r.stdout[-3000:]+r.stderr[-1500:])
print('falhas:',fails); sys.exit(1 if fails else 0)
