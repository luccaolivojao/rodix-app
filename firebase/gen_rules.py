#!/usr/bin/env python3
"""Gera database.rules.json (Realtime Database do projeto rodix-football-5790f): só a Central da Comunidade, em dp."""
import json
V="auth != null && auth.token.email_verified === true"
OWN="root.child('dp/pub/'+$id+'/uid').val() === auth.uid"
def inc(node,delta,extra):
    mark="newData.parent().parent().parent().child('%s/'+$id+'/'+auth.uid)"%node
    return "%s && data.exists() && !root.child('dp/%s/'+$id+'/'+auth.uid).exists() && %s.exists() && newData.val() === data.val() + %s"%(extra,node,mark,delta.replace('MARK',mark))
def counter(cond):
    return {".write":cond,".validate":"newData.isNumber() && (newData.val() === (data.exists() ? data.val() : 0) || (%s))"%cond}
S=lambda n,m=1:{".validate":"newData.isString() && newData.val().length >= %d && newData.val().length <= %d"%(m,n)}
N=lambda n:{".validate":"newData.isNumber() && newData.val() >= 0 && newData.val() <= %d"%n}
NEW="(data.exists() || (newData.parent().parent().child('last/'+auth.uid).val() === now && (!root.child('dp/last/'+auth.uid).exists() || root.child('dp/last/'+auth.uid).val() < now - 600000)))"
marker=lambda cond,val:{"$id":{"$uid":{".write":"%s && auth.uid === $uid && !data.exists() && root.child('dp/pub/'+$id).exists()"%cond,".validate":val}}}
owned=lambda n:".write"
rules={"rules":{
 
 "dp":{
  "fav":{"$uid":{".read":"auth != null && auth.uid === $uid",".write":"auth != null && auth.uid === $uid","$id":{".validate":"newData.val() === true && $id.length <= 40"}}},
  "hist":{"$id":{".read":"root.child('dp/pub/'+$id+'/rep').val() < 3",".write":"%s && %s"%(V,OWN),
     "$v":{".validate":"newData.hasChildren(['ver','at']) && $v.length <= 20","ver":S(10),"notes":S(300,0),"at":{".validate":"newData.val() === now"},"$other":{".validate":False}}}},
  "meta":{"first":{".read":True,".write":V,".validate":"newData.val() === true"}},
  "last":{"$uid":{".read":"auth != null && auth.uid === $uid",".write":"%s && auth.uid === $uid"%V,".validate":"newData.val() === now"}},
  "pub":{".read":True,"$id":{
     ".write":"%s && ((!data.exists() && newData.child('uid').val() === auth.uid) || (data.child('uid').val() === auth.uid && (!newData.exists() || newData.child('uid').val() === auth.uid)))"%V,
     ".validate":"newData.hasChildren(['uid','nick','name','cat','ver','size','up','ok','dl','rsum','rn','rep']) && %s"%NEW,
     "uid":S(128),"nick":S(24,2),"name":S(40,2),"desc":S(300,0),"cat":S(20),"ver":S(10),"country":S(8,0),"comp":S(12,0),
     "size":N(1100000),"up":{".validate":"newData.val() === now || newData.val() === data.val()"},"ok":{".validate":"newData.val() === true"},
     "clubs":N(1500),"players":N(45000),"comps":N(200),
     "dl":counter(inc('dl','1','auth != null')),
     "rsum":counter(inc('rate','MARK.val()',V)),
     "rn":counter(inc('rate','1',V)),
     "rep":counter(inc('report','1',V)),
     "$other":{".validate":False}}},
  "file":{"$id":{".read":"root.child('dp/pub/'+$id+'/rep').val() < 3 || (auth != null && %s)"%OWN,
     ".write":"%s && (newData.exists() ? newData.parent().parent().child('pub/'+$id+'/uid').val() === auth.uid : %s)"%(V,OWN),
     ".validate":"newData.isString() && newData.val().length <= 1500000"}},
  "cover":{"$id":{".read":"root.child('dp/pub/'+$id+'/rep').val() < 3",
     ".write":"%s && (newData.exists() ? newData.parent().parent().child('pub/'+$id+'/uid').val() === auth.uid : %s)"%(V,OWN),
     ".validate":"newData.isString() && newData.val().length <= 60000 && newData.val().beginsWith('data:image/')"}},
  "dl":marker("auth != null","newData.val() === true"),
  "rate":marker(V,"newData.isNumber() && (newData.val() === 1 || newData.val() === 2 || newData.val() === 3 || newData.val() === 4 || newData.val() === 5) && root.child('dp/pub/'+$id+'/uid').val() !== auth.uid"),
  "report":marker(V,"newData.isString() && newData.val().length <= 200"),
 }}}
json.dump(rules,open('database.rules.json','w'),indent=2)
