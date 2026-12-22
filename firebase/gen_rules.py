#!/usr/bin/env python3
"""Gera database.rules.json (Realtime Database do projeto rodix-football-5790f): só a Central da Comunidade, em dp."""
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); sys.dont_write_bytecode=True
import words
# conta com nome e senha (o Firebase guarda como e-mail interno); visitante anônimo não tem e-mail
V="auth != null && auth.token.email != null"
DOMAIN="@jogador.rodix.invalid"
OWN="root.child('dp/pub/'+$id+'/uid').val() === auth.uid"
def inc(node,delta,extra):
    mark="newData.parent().parent().parent().child('%s/'+$id+'/'+auth.uid)"%node
    return "%s && data.exists() && !root.child('dp/%s/'+$id+'/'+auth.uid).exists() && %s.exists() && newData.val() === data.val() + %s"%(extra,node,mark,delta.replace('MARK',mark))
def counter(cond):
    return {".write":cond,".validate":"newData.isNumber() && (newData.val() === (data.exists() ? data.val() : 0) || (%s))"%cond}
S=lambda n,m=1:{".validate":"newData.isString() && newData.val().length >= %d && newData.val().length <= %d"%(m,n)}
N=lambda n:{".validate":"newData.isNumber() && newData.val() >= 0 && newData.val() <= %d"%n}
# pacote novo: um por escrita (last/id), um a cada 10 minutos, com impressão digital e sem denúncias antigas no mesmo código
LAST="newData.parent().parent().child('last/'+auth.uid+'/%s').val()"
NEW=("(data.exists() || (newData.hasChild('h') && !root.child('dp/report/'+$id).exists() && "+LAST%'id'+" === $id && "+LAST%'at'+" === now"
     " && (!root.child('dp/last/'+auth.uid+'/at').exists() || root.child('dp/last/'+auth.uid+'/at').val() < now - 600000)))")
# 3 denúncias (contas com mais de 24 h, um aparelho cada): oculto e congelado (só sai junto com o perfil, na exclusão da conta)
LIMIT=3
SEEN="(!root.child('dp/pub/'+$id+'/rep').exists() || root.child('dp/pub/'+$id+'/rep').val() < %d)"%LIMIT
# palavras e contatos conferidos também no servidor (mesma lista do jogo: words.py)
def chain(expr,pairs):
    for a,b in pairs: expr+=".replace('%s','%s')"%(a,b)
    return expr
PLAIN=chain("(' '+newData.val()+' ').toLowerCase()",[(c,k) for k,v in words.ACCENTS.items() for c in v])
L=chain(PLAIN,words.LEET)
CLEAN=" && ".join("!%s.matches(/%s/)"%(t,words.BAD) for t in (PLAIN,L,L+".replace('!','i')"))+" && !%s.matches(/%s/)"%(PLAIN,words.CONTACT)
def TEXT(n,m=0): return {".validate":"newData.val() === data.val() || (newData.isString() && newData.val().length >= %d && newData.val().length <= %d && %s)"%(m,n,CLEAN)}
marker=lambda cond,val:{"$id":{"$uid":{".write":"%s && auth.uid === $uid && !data.exists() && root.child('dp/pub/'+$id).exists()"%cond,".validate":val}}}
# nome de jogador: formato, reservados e palavrões conferidos no servidor (mesma lista de src-dp/account.js)
NORM="newData.val().toLowerCase().replace('0','o').replace('1','i').replace('3','e').replace('4','a').replace('5','s').replace('_','')"
NICK=("(!data.exists() || newData.val() === data.val()) && newData.isString() && newData.val().matches(/^[A-Za-z0-9_]{3,20}$/)"
 " && !%s.matches(/(rodix|admin|moderad|suporte|support|oficial|official|equipe|staff|system|sistema)/)"
 " && !%s.matches(/(porra|caralho|buceta|boceta|xoxota|piroca|punheta|arrombad|putaria|nazi|hitler|estupr|pedofil|porn|xvideos|fuck|shit|nigg|viado|cuzao|vagabund|merda)/)"
 " && !%s.matches(/^(puta|puto|cu|mod|root|fdp)$/)"
 " && (!auth.token.email.endsWith('%s') || auth.token.email === newData.val().toLowerCase() + '%s')"
 " && newData.parent().parent().parent().child('names/'+newData.val().toLowerCase()).val() === auth.uid")%(NORM,NORM,NORM,DOMAIN,DOMAIN)
FILEW=("%s && (newData.exists() ? (newData.parent().parent().child('pub/'+$id+'/uid').val() === auth.uid && %s)"
       " : (%s && (%s || !newData.parent().parent().child('users/'+auth.uid).exists())))")%(V,SEEN,OWN,SEEN)
rules={"rules":{
 
 # hora do servidor para o fim das Novidades 1.4: 'over' só abre em 29/12/2026 00:00 de Brasília; 'ok' prova que as regras estão publicadas
 "clock":{"ok":{".read":True},"over":{".read":"now >= 1798513200000"}},
 "dp":{
  "users":{"$uid":{".read":True,".write":"auth != null && auth.uid === $uid && (newData.exists() || !newData.parent().parent().child('names/'+data.child('nick').val().toLowerCase()).exists())",
     ".validate":"newData.hasChildren(['nick','av','at'])","nick":{".validate":NICK},
     "av":{".validate":"newData.isNumber() && newData.val() >= 0 && newData.val() <= 11"},
     "at":{".validate":"newData.val() === data.val() || (!data.exists() && newData.val() === now)"},"$other":{".validate":False}}},
  "names":{"$key":{".read":True,".write":"auth != null && auth.token.email != null && ((!data.exists() && newData.val() === auth.uid) || (data.val() === auth.uid && !newData.exists() && !newData.parent().parent().child('users/'+auth.uid).exists()))",
     ".validate":"newData.val() === auth.uid && newData.parent().parent().child('users/'+auth.uid+'/nick').val().toLowerCase() === $key"}},
  "fav":{"$uid":{".read":"auth != null && auth.uid === $uid",".write":"auth != null && auth.uid === $uid","$id":{".validate":"newData.val() === true && $id.length <= 40"}}},
  "hist":{"$id":{".read":"root.child('dp/pub/'+$id+'/rep').val() < %d"%LIMIT,".write":"%s && %s"%(V,OWN),
     "$v":{".validate":"newData.hasChildren(['ver','at']) && $v.length <= 20","ver":S(10),"notes":TEXT(300),"at":{".validate":"newData.val() === now"},"$other":{".validate":False}}}},
  "meta":{"first":{".read":True,".write":V,".validate":"newData.val() === true"}},
  "last":{"$uid":{".read":"auth != null && auth.uid === $uid",".write":"%s && auth.uid === $uid && newData.exists()"%V,".validate":"newData.hasChildren(['id','at'])",
     "id":S(40),"at":{".validate":"newData.val() === now"},"$other":{".validate":False}}},
  "hash":{"$h":{".read":True,
     ".write":"%s && ((!data.exists() && newData.parent().parent().child('pub/'+newData.val()+'/uid').val() === auth.uid && newData.parent().parent().child('pub/'+newData.val()+'/h').val() === $h) || (data.exists() && !newData.exists() && root.child('dp/pub/'+data.val()+'/uid').val() === auth.uid && root.child('dp/pub/'+data.val()+'/rep').val() < %d))"%(V,LIMIT),
     ".validate":"newData.isString() && $h.length === 64"}},
  "pub":{".read":True,"$id":{
     ".write":"%s && ((!data.exists() && newData.child('uid').val() === auth.uid) || (data.child('uid').val() === auth.uid && ((data.child('rep').val() < %d && (!newData.exists() || newData.child('uid').val() === auth.uid)) || (!newData.exists() && !newData.parent().parent().child('users/'+auth.uid).exists()))))"%(V,LIMIT),
     ".validate":"newData.hasChildren(['uid','nick','name','cat','ver','size','up','ok','dl','rsum','rn','rep']) && %s"%NEW,
     "uid":S(128),"nick":{".validate":"newData.val() === root.child('dp/users/'+auth.uid+'/nick').val()"},"name":TEXT(40,2),"desc":TEXT(300),
     "h":{".validate":"newData.val() === data.val() || newData.parent().parent().parent().child('hash/'+newData.val()).val() === $id"},"cat":S(20),"ver":S(10),"country":S(8,0),"comp":S(12,0),
     "size":N(1100000),"up":{".validate":"newData.val() === now || newData.val() === data.val()"},"ok":{".validate":"newData.val() === true"},
     "clubs":N(1500),"players":N(45000),"comps":N(200),
     "dl":counter(inc('dl','1','auth != null')),
     "rsum":counter(inc('rate','MARK.val()',V)),
     "rn":counter(inc('rate','1',V)),
     "rep":counter(inc('report','1',V)),
     "$other":{".validate":False}}},
  "file":{"$id":{".read":"root.child('dp/pub/'+$id+'/rep').val() < %d || (auth != null && %s)"%(LIMIT,OWN),
     ".write":FILEW,
     ".validate":"newData.isString() && newData.val().length <= 1500000"}},
  "cover":{"$id":{".read":"root.child('dp/pub/'+$id+'/rep').val() < %d"%LIMIT,
     ".write":FILEW,
     ".validate":"newData.isString() && newData.val().length <= 60000 && newData.val().beginsWith('data:image/')"}},
  "dl":marker("auth != null","newData.val() === true"),
  "rate":marker(V,"newData.isNumber() && (newData.val() === 1 || newData.val() === 2 || newData.val() === 3 || newData.val() === 4 || newData.val() === 5) && root.child('dp/pub/'+$id+'/uid').val() !== auth.uid"),
  "report":marker(V+" && root.child('dp/users/'+auth.uid+'/at').exists() && root.child('dp/users/'+auth.uid+'/at').val() < now - 86400000","newData.hasChildren(['why','dev']) && newData.child('why').isString() && newData.child('why').val().length <= 200 && newData.child('dev').isString() && newData.child('dev').val().length === 64 && newData.parent().parent().parent().child('reportdev/'+$id+'/'+newData.child('dev').val()).val() === auth.uid"),
  # um voto por aparelho em cada pacote (dev = impressão do identificador do aparelho junto com o código do pacote)
  "reportdev":{"$id":{"$dev":{".write":"%s && !data.exists() && $dev.length === 64 && newData.parent().parent().parent().child('report/'+$id+'/'+auth.uid+'/dev').val() === $dev"%V,".validate":"newData.val() === auth.uid"}}},
 }}}
json.dump(rules,open('database.rules.json','w'),indent=2)
