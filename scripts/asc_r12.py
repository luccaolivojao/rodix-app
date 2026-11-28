import os,sys,time,json,csv,hashlib,base64,jwt,requests
APP='6826431094'
kid=os.environ['ASC_KEY_ID'];iss=os.environ['ASC_ISSUER_ID']
raw=os.environ['ASC_KEY_P8_BASE64']
if 'BEGIN' in raw: p8=raw
else:
    d=base64.b64decode(raw)
    if b'BEGIN' in d: p8=d.decode()
    else:
        b=base64.b64encode(d).decode(); p8='-----BEGIN PRIVATE KEY-----\n'+'\n'.join(b[i:i+64] for i in range(0,len(b),64))+'\n-----END PRIVATE KEY-----\n'
def tok(): return jwt.encode({'iss':iss,'exp':int(time.time())+1100,'aud':'appstoreconnect-v1'},p8,algorithm='ES256',headers={'kid':kid})
B='https://api.appstoreconnect.apple.com'
log=[]
def L(*a):
    s=' '.join(str(x) for x in a);print(s,flush=True);log.append(s)
import traceback
sys.excepthook=lambda t,v,tb:L('EXC',''.join(traceback.format_exception(t,v,tb))[-1500:])
def api(m,path,body=None,ok=(200,201,204),quiet=False):
    for i in range(3):
        r=requests.request(m,B+path if path.startswith('/') else path,headers={'Authorization':'Bearer '+tok(),'Content-Type':'application/json'},data=json.dumps(body) if body is not None else None,timeout=60)
        if r.status_code in ok: return r.json() if r.content else {}
        if r.status_code>=500: time.sleep(3);continue
        break
    if not quiet: L('ERR',m,path,r.status_code,' '.join(r.text.split())[:600])
    return None
MODE=os.environ.get('MODE','events'); VS='1.3.3'; MINB=int(os.environ.get('MINB','39'))
WN={'pt':'Novidades:\n• Evento de Natal (1 a 27/12): calendário do advento com presentes diários, Gorro de Natal, meias e chuteira natalinas, bola de Natal e cutscene da ceia.\n• Evento de Ano Novo (27/12 a 5/1): presentes diários, óculos de Réveillon, chuteira prateada, bola dourada e cutscene do Réveillon.\n• Novas cutscenes: estreia profissional, título, primeira convocação, rebaixamento/eliminação, clássico, marcas históricas e Bola de Ouro.\n• Hall da Fama na aposentadoria, com camisa aposentada e replay dos melhores gols.\n• Faltas mais justas, entrevistas menos frequentes e correções.',
 'en':"What's new:\n• Christmas Event (Dec 1–27): advent calendar with daily gifts, Santa hat, Christmas socks and boots, a festive ball and a Christmas dinner cutscene.\n• New Year's Event (Dec 27–Jan 5): daily gifts, party glasses, silver boots, a golden ball and a New Year's Eve cutscene.\n• New cutscenes: pro debut, titles, first national team call-up, relegation/elimination, derbies, milestones and the Golden Ball.\n• Hall of Fame on retirement, with retired shirt and best goal replays.\n• Fairer free kicks, fewer interviews and fixes.",
 'es':"Novedades:\n• Evento de Navidad (1–27 dic): calendario de adviento con regalos diarios, gorro navideño, medias y botas navideñas, balón festivo y escena de la cena.\n• Evento de Año Nuevo (27 dic–5 ene): regalos diarios, gafas de fiesta, botas plateadas, balón dorado y escena de Nochevieja.\n• Nuevas escenas: debut profesional, títulos, primera convocatoria, descenso/eliminación, clásicos, hitos y Balón de Oro.\n• Salón de la Fama al retirarte.\n• Tiros libres más justos, menos entrevistas y correcciones."}
EV=[dict(ref='Natal 2026',img='xmas',dl='rodixfootball://evento/natal',pub='2026-11-29T15:00:00Z',st='2026-12-01T03:00:00Z',en='2026-12-28T02:59:00Z',
  L={'pt':('Natal no Rodix Football','Calendário do advento com presentes diários','Abra um presente por dia até o Natal e ganhe gorro, meias e chuteira natalinas. Partidas com bola de Natal!'),
     'en':('Christmas in Rodix Football','Advent calendar with a gift every day','Open a gift each day until Christmas and unlock a Santa hat, Christmas socks and boots. Play with a festive ball!'),
     'es':('Navidad en Rodix Football','Calendario de adviento con regalos diarios','Abre un regalo cada día hasta Navidad y consigue gorro, medias y botas navideñas. ¡Juega con balón festivo!'),
     'fr':('Noël dans Rodix Football',"Calendrier de l'Avent avec un cadeau par jour","Ouvrez un cadeau chaque jour jusqu'à Noël : bonnet, chaussettes et crampons de Noël. Ballon festif en match !"),
     'de':('Weihnachten in Rodix Football','Adventskalender mit täglichen Geschenken','Öffne bis Weihnachten jeden Tag ein Geschenk: Mütze, Socken und Schuhe im Weihnachtslook. Mit Festtagsball!'),
     'tr':("Rodix Football'da Noel",'Her gün hediyeli advent takvimi',"Noel'e kadar her gün bir hediye aç; Noel şapkası, çorap ve krampon kazan. Maçlar yılbaşı topuyla!")}),
 dict(ref='Ano Novo 2027',img='ny',dl='rodixfootball://evento/ano-novo',pub='2026-12-20T03:00:00Z',st='2026-12-27T03:00:00Z',en='2027-01-06T02:59:00Z',
  L={'pt':('Réveillon no Rodix Football','Presentes diários e itens especiais de Ano Novo','De 27/12 a 5/1, resgate um presente por dia e ganhe óculos de Réveillon e chuteira prateada. Partidas com bola dourada!'),
     'en':('New Year in Rodix Football','Daily gifts and special New Year items','From Dec 27 to Jan 5, claim a gift each day and unlock party glasses and silver boots. Matches use a golden ball!'),
     'es':('Año Nuevo en Rodix Football','Regalos diarios y objetos de Año Nuevo','Del 27/12 al 5/1, reclama un regalo cada día y consigue gafas de fiesta y botas plateadas. ¡Balón dorado!'),
     'fr':('Nouvel An dans Rodix Football','Cadeaux quotidiens et objets du Nouvel An','Du 27/12 au 5/1, un cadeau par jour : lunettes de fête et crampons argentés. Les matchs se jouent au ballon doré !'),
     'de':('Neujahr in Rodix Football','Tägliche Geschenke und Neujahrs-Items','Vom 27.12. bis 5.1. jeden Tag ein Geschenk: Partybrille und silberne Schuhe. Gespielt wird mit goldenem Ball!'),
     'tr':("Rodix Football'da Yeni Yıl",'Günlük hediyeler ve özel Yeni Yıl eşyaları',"27 Aralık–5 Ocak arası her gün bir hediye al; parti gözlüğü ve gümüş krampon kazan. Maçlar altın topla!")})]
def up(fpath,rtype,attrs,rel):
    data=open(fpath,'rb').read(); attrs=dict(attrs,fileName=os.path.basename(fpath),fileSize=len(data))
    c=api('POST','/v1/'+rtype,{'data':{'type':rtype,'attributes':attrs,'relationships':rel}})
    if not c: return False
    for o in c['data']['attributes']['uploadOperations']:
        h={x['name']:x['value'] for x in o['requestHeaders']}; r=requests.request(o['method'],o['url'],headers=h,data=data[o['offset']:o['offset']+o['length']],timeout=120)
        if r.status_code>=300: L('UPLOAD ERR',r.status_code); return False
    x=api('PATCH',f"/v1/{rtype}/{c['data']['id']}",{'data':{'type':rtype,'id':c['data']['id'],'attributes':{'uploaded':True}}})
    return x is not None
vs=api('GET',f'/v1/apps/{APP}/appStoreVersions?limit=5')['data']
v=[x for x in vs if x['attributes']['versionString']==VS][0]; vid=v['id']; L('VERSION',VS,v['attributes']['appStoreState'])
vlocs=[l['attributes']['locale'] for l in api('GET',f'/v1/appStoreVersions/{vid}/appStoreVersionLocalizations')['data']]; L('LOCALES',vlocs)
terr=[t['id'] for t in api('GET','/v1/territories?limit=200')['data']]; L('TERR',len(terr))
# eventos
evs=api('GET',f'/v1/apps/{APP}/appEvents?limit=50') or {'data':[]}
have={e['attributes']['referenceName']:e for e in evs['data']}; L('HAVE_EVENTS',{k:e['attributes'].get('eventState') for k,e in have.items()})
ev_ids=[]
for E in EV:
    e=have.get(E['ref'])
    if not e:
        e=api('POST','/v1/appEvents',{'data':{'type':'appEvents','attributes':{'referenceName':E['ref'],'badge':'SPECIAL_EVENT','deepLink':E['dl'],'primaryLocale':'pt-BR' if 'pt-BR' in vlocs else vlocs[0],'priority':'HIGH','purpose':'APPROPRIATE_FOR_ALL_USERS','purchaseRequirement':'NO_COST_ASSOCIATED','territorySchedules':[{'territories':terr,'publishStart':E['pub'],'eventStart':E['st'],'eventEnd':E['en']}]},'relationships':{'app':{'data':{'type':'apps','id':APP}}}}})
        if not e: continue
        e=e['data']; L('CREATED',E['ref'],e['id'])
    if not e['attributes'].get('deepLink') if 'attributes' in e else True: x=api('PATCH',f"/v1/appEvents/{e['id']}",{'data':{'type':'appEvents','id':e['id'],'attributes':{'deepLink':E['dl']}}}); L('DEEPLINK',E['ref'],'ok' if x else 'fail')
    ev_ids.append(e['id'])
    ls=(api('GET',f"/v1/appEvents/{e['id']}/localizations?limit=50") or {'data':[]})['data']; byloc={l['attributes']['locale']:l for l in ls}
    for loc in vlocs:
        t=E['L'].get(loc.split('-')[0]) or E['L']['en']; attrs={'name':t[0][:30],'shortDescription':t[1][:50],'longDescription':t[2][:120]}
        if loc in byloc: lid=byloc[loc]['id']; api('PATCH',f'/v1/appEventLocalizations/{lid}',{'data':{'type':'appEventLocalizations','id':lid,'attributes':attrs}})
        else:
            x=api('POST','/v1/appEventLocalizations',{'data':{'type':'appEventLocalizations','attributes':dict(attrs,locale=loc),'relationships':{'appEvent':{'data':{'type':'appEvents','id':e['id']}}}}})
            if not x: continue
            lid=x['data']['id']
        sc=(api('GET',f'/v1/appEventLocalizations/{lid}/appEventScreenshots',quiet=True) or {'data':[]})['data']; kinds={s['attributes'].get('appEventAssetType') for s in sc}
        for kind,fn in (('EVENT_CARD','card'),('EVENT_DETAILS_PAGE','details')):
            if kind in kinds: continue
            ok=up(f"scripts/events/{E['img']}_{fn}.jpg",'appEventScreenshots',{'appEventAssetType':kind},{'appEventLocalization':{'data':{'type':'appEventLocalizations','id':lid}}}); L('SHOT',E['ref'],loc,kind,ok)
        L('LOC',E['ref'],loc,'ok')
if MODE=='evsub':
    for eid in ev_ids: L('EV', json.dumps(api('GET',f'/v1/appEvents/{eid}')['data']['attributes'])[:900])
    subs=api('GET',f'/v1/apps/{APP}/reviewSubmissions?limit=5')['data']; L('SUBS',[(s['id'],s['attributes']['state']) for s in subs])
    rs=api('POST','/v1/reviewSubmissions',{'data':{'type':'reviewSubmissions','attributes':{'platform':'IOS'},'relationships':{'app':{'data':{'type':'apps','id':APP}}}}})
    if rs:
        sid=rs['data']['id']
        for eid in ev_ids:
            r=requests.post(B+'/v1/reviewSubmissionItems',headers={'Authorization':'Bearer '+tok(),'Content-Type':'application/json'},data=json.dumps({'data':{'type':'reviewSubmissionItems','relationships':{'reviewSubmission':{'data':{'type':'reviewSubmissions','id':sid}},'appEvent':{'data':{'type':'appEvents','id':eid}}}}}))
            L('ITEM',r.status_code,' '.join(r.text.split())[:2500])
    sys.exit()
if MODE!='go': L('EVENTS_ONLY'); sys.exit()
# troca do build e reenvio
for i in range(40):
    bs=api('GET',f'/v1/builds?filter[app]={APP}&sort=-uploadedDate&limit=3')['data']; nb=bs[0]
    if int(nb['attributes']['version'])>=MINB and nb['attributes']['processingState']=='VALID': break
    L('WAIT_BUILD',nb['attributes']['version'],nb['attributes']['processingState']); time.sleep(45)
else: L('BUILD_TIMEOUT'); sys.exit()
L('BUILD',nb['attributes']['version'])
if nb['attributes'].get('usesNonExemptEncryption') is None: api('PATCH',f'/v1/builds/{nb["id"]}',{'data':{'type':'builds','id':nb['id'],'attributes':{'usesNonExemptEncryption':False}}})
subs=api('GET',f'/v1/apps/{APP}/reviewSubmissions?limit=10')['data']
for s in subs:
    if s['attributes']['state'] in ('WAITING_FOR_REVIEW','READY_FOR_REVIEW','UNRESOLVED_ISSUES'):
        x=api('PATCH',f"/v1/reviewSubmissions/{s['id']}",{'data':{'type':'reviewSubmissions','id':s['id'],'attributes':{'canceled':True}}}); L('CANCEL',s['id'],'ok' if x else 'fail')
        for i in range(30):
            r=api('GET',f"/v1/reviewSubmissions/{s['id']}",quiet=True); s2=r['data']['attributes']['state'] if r else '?'
            if s2 in ('COMPLETE','CANCELED'): break
            time.sleep(6)
        L('OLD_STATE',s2)
x=api('PATCH',f'/v1/appStoreVersions/{vid}/relationships/build',{'data':{'type':'builds','id':nb['id']}}); L('SET_BUILD','ok' if x is not None else 'fail')
for l in api('GET',f'/v1/appStoreVersions/{vid}/appStoreVersionLocalizations')['data']:
    w=WN.get(l['attributes']['locale'].split('-')[0]) or WN['en']; api('PATCH',f'/v1/appStoreVersionLocalizations/{l["id"]}',{'data':{'type':'appStoreVersionLocalizations','id':l['id'],'attributes':{'whatsNew':w}}})
rs=api('POST','/v1/reviewSubmissions',{'data':{'type':'reviewSubmissions','attributes':{'platform':'IOS'},'relationships':{'app':{'data':{'type':'apps','id':APP}}}}}); sid=rs['data']['id']
it=api('POST','/v1/reviewSubmissionItems',{'data':{'type':'reviewSubmissionItems','relationships':{'reviewSubmission':{'data':{'type':'reviewSubmissions','id':sid}},'appStoreVersion':{'data':{'type':'appStoreVersions','id':vid}}}}}); L('ITEM_VERSION','ok' if it else 'fail')
for eid in ev_ids:
    it=api('POST','/v1/reviewSubmissionItems',{'data':{'type':'reviewSubmissionItems','relationships':{'reviewSubmission':{'data':{'type':'reviewSubmissions','id':sid}},'appEvent':{'data':{'type':'appEvents','id':eid}}}}}); L('ITEM_EVENT',eid,'ok' if it else 'fail')
x=api('PATCH',f'/v1/reviewSubmissions/{sid}',{'data':{'type':'reviewSubmissions','id':sid,'attributes':{'submitted':True}}}); L('SUBMIT',json.dumps((x or {}).get('data',{}).get('attributes'))[:200] if x else 'fail')
v=api('GET',f'/v1/appStoreVersions/{vid}')['data']['attributes']; L('FINAL',v['appStoreState'])
