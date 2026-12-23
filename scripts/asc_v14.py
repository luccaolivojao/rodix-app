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
def api(m,path,body=None,ok=(200,201,204),quiet=False):
    for i in range(3):
        try: r=requests.request(m,B+path if path.startswith('/') else path,headers={'Authorization':'Bearer '+tok(),'Content-Type':'application/json'},data=json.dumps(body) if body is not None else None,timeout=90)
        except requests.exceptions.RequestException as e: L('RETRY',str(e)[:80]); time.sleep(4); continue
        if r.status_code in ok: return r.json() if r.content else {}
        if r.status_code>=500: time.sleep(3);continue
        break
    if not quiet: L('ERR',m,path,r.status_code,' '.join(r.text.split())[:1800])
    return None
def upload(res_path,rtype,fpath,patch_path):
    data=open(fpath,'rb').read()
    # reservation passed in res
    return data
def do_upload(created,fpath,patch_path,rtype):
    data=open(fpath,'rb').read()
    ops=created['data']['attributes']['uploadOperations']
    for o in ops:
        h={x['name']:x['value'] for x in o['requestHeaders']}
        chunk=data[o['offset']:o['offset']+o['length']]
        r=requests.request(o['method'],o['url'],headers=h,data=chunk,timeout=120)
        if r.status_code>=300: L('UPLOAD ERR',r.status_code,r.text[:200]);return False
    return api('PATCH',patch_path+'/'+created['data']['id'],{'data':{'type':rtype,'id':created['data']['id'],'attributes':({'uploaded':True} if rtype=='gameCenterAchievementImages' else {'uploaded':True,'sourceFileChecksum':hashlib.md5(data).hexdigest()})}}) is not None


import traceback
sys.excepthook=lambda t,v,tb:L('EXC',''.join(traceback.format_exception(t,v,tb))[-1500:])
MODE=os.environ.get('MODE','inspect')
VS='1.4.1'; MINB=int(os.environ.get('MINB') or 0) or 10**9  # builds 52 a 68 e 73 = Edição Creators (só TestFlight), nunca enviar para revisão
WNS={
 'pt':'Community Update!\n• DataPacks: crie ou importe equipes, jogadores, competições, escudos e uniformes.\n• Central da Comunidade: publique, baixe, avalie e favorite pacotes de outros jogadores.\n• Conta opcional com usuário e senha.\n• Novo tutorial interativo.\n• Novos nomes e escudos fictícios, melhorias e correções.',
 'en':'Community Update!\n• DataPacks: create or import teams, players, competitions, crests and kits.\n• Community Center: publish, download, rate and favorite packs from other players.\n• Optional account with username and password.\n• New interactive tutorial.\n• New fictional names and crests, improvements and fixes.',
 'es':'Community Update\n• DataPacks: crea o importa equipos, jugadores, competiciones, escudos y uniformes.\n• Centro de la Comunidad: publica, descarga, valora y guarda paquetes de otros jugadores.\n• Cuenta opcional con usuario y contraseña.\n• Nuevo tutorial interactivo.\n• Nuevos nombres y escudos ficticios, mejoras y correcciones.'}
RN=('Version 1.4 adds user-generated content (DataPacks in a Community Center). No account is needed to play or browse. '
 'An age screen is shown first (users under 13 need a parent or guardian), then a safety notice; parents can turn the community off; any player can block another player. To publish, rate or report, open DataPacks, then Community Center, and create a free account with any username and password (no e-mail needed). '
 'Moderation: terms shown before publishing; on-device filter blocks explicit images; offensive words and contact data are blocked; '
 'any player can report a pack and three reports from different accounts and devices hide it automatically; accounts older than 24 hours can report in-app, '
 'reporting is available inside the app to accounts older than 24 hours (anti-abuse measure); the support page address is shown in the app; blocked players can be listed and unblocked inside the app. Account deletion: DataPacks, My account, Delete account. No special code is needed.')
vs=api('GET',f'/v1/apps/{APP}/appStoreVersions?limit=10')['data']
for v in vs: L('V',v['id'],v['attributes']['versionString'],v['attributes']['appStoreState'],v['attributes'].get('releaseType'))
cur=next((v for v in vs if v['attributes']['versionString']==VS),None)
bs=api('GET',f'/v1/builds?filter[app]={APP}&sort=-uploadedDate&limit=5')['data']
for b in bs: L('B',b['id'],b['attributes']['version'],b['attributes']['processingState'],b['attributes'].get('usesNonExemptEncryption'))
subs=api('GET',f'/v1/apps/{APP}/reviewSubmissions?limit=10')['data']
for s in subs: L('S',s['id'],s['attributes']['state'])
if MODE in ('go','prepare'):
    good=[b for b in bs if b['attributes']['processingState']=='VALID' and not b['attributes'].get('expired') and int(b['attributes']['version'])>=MINB]
    if not good: L('NOT_READY'); sys.exit()
    nb=good[0]; L('USING_BUILD',nb['attributes']['version'])
    for sb in (subs if MODE=='go' else []):
        if sb['attributes']['state'] in ('WAITING_FOR_REVIEW','UNRESOLVED_ISSUES'):
            api('PATCH',f"/v1/reviewSubmissions/{sb['id']}",{'data':{'type':'reviewSubmissions','id':sb['id'],'attributes':{'canceled':True}}}); L('CANCELED',sb['id'])
            for _ in range(20):
                time.sleep(6); st=api('GET',f"/v1/reviewSubmissions/{sb['id']}")['data']['attributes']['state']
                if st not in ('WAITING_FOR_REVIEW','CANCELING'): break
            L('SUB_STATE',st)
    subs=api('GET',f'/v1/apps/{APP}/reviewSubmissions?limit=10')['data']
    if not cur:
        vs2=api('GET',f'/v1/apps/{APP}/appStoreVersions?limit=10')['data']
        ed=next((v for v in vs2 if v['attributes']['appStoreState'] in ('PREPARE_FOR_SUBMISSION','DEVELOPER_REJECTED','REJECTED','METADATA_REJECTED','WAITING_FOR_REVIEW')),None)
        if ed:
            L('RENAME',ed['attributes']['versionString'],'->',VS,ed['attributes']['appStoreState'])
            cur=api('PATCH',f"/v1/appStoreVersions/{ed['id']}",{'data':{'type':'appStoreVersions','id':ed['id'],'attributes':{'versionString':VS}}})['data']
    if not cur:
        cur=api('POST','/v1/appStoreVersions',{'data':{'type':'appStoreVersions','attributes':{'platform':'IOS','versionString':VS,'releaseType':'AFTER_APPROVAL'},'relationships':{'app':{'data':{'type':'apps','id':APP}}}}})['data']
    vid=cur['id']; L('USING_VERSION',vid)
    if nb['attributes'].get('usesNonExemptEncryption') is None:
        api('PATCH',f'/v1/builds/{nb["id"]}',{'data':{'type':'builds','id':nb['id'],'attributes':{'usesNonExemptEncryption':False}}})
    api('PATCH',f'/v1/appStoreVersions/{vid}/relationships/build',{'data':{'type':'builds','id':nb['id']}})
    api('PATCH',f'/v1/appStoreVersions/{vid}',{'data':{'type':'appStoreVersions','id':vid,'attributes':{'releaseType':'AFTER_APPROVAL'}}})
    ls=api('GET',f'/v1/appStoreVersions/{vid}/appStoreVersionLocalizations')['data']
    for l in ls:
        api('PATCH',f'/v1/appStoreVersionLocalizations/{l["id"]}',{'data':{'type':'appStoreVersionLocalizations','id':l['id'],'attributes':{'whatsNew':WNS.get(l['attributes']['locale'][:2],WNS['en'])}}})
        L('WHATSNEW',l['attributes']['locale'])
    for ai in (api('GET',f'/v1/apps/{APP}/appInfos') or {}).get('data',[]):
        if ai['attributes'].get('appStoreState',ai['attributes'].get('state'))=='READY_FOR_SALE': continue
        ag=api('GET',f"/v1/appInfos/{ai['id']}/ageRatingDeclaration")
        if ag: L('AGE_UGC','ok' if api('PATCH',f"/v1/ageRatingDeclarations/{ag['data']['id']}",{'data':{'type':'ageRatingDeclarations','id':ag['data']['id'],'attributes':{'userGeneratedContent':True}}}) is not None else 'fail')
    try:
        rd=api('GET',f'/v1/appStoreVersions/{vid}/appStoreReviewDetail',ok=(200,),quiet=True)
        if rd and rd.get('data'): r=api('PATCH',f"/v1/appStoreReviewDetails/{rd['data']['id']}",{'data':{'type':'appStoreReviewDetails','id':rd['data']['id'],'attributes':{'notes':RN}}})
        else: r=api('POST','/v1/appStoreReviewDetails',{'data':{'type':'appStoreReviewDetails','attributes':{'notes':RN},'relationships':{'appStoreVersion':{'data':{'type':'appStoreVersions','id':vid}}}}})
        L('REVIEW_NOTES','ok' if r is not None else 'fail')
    except Exception as e: L('REVIEW_NOTES','err',str(e)[:120])
    if MODE=='prepare': L('PREPARED_STOP'); sys.exit()
    op=next((s for s in subs if s['attributes']['state']=='READY_FOR_REVIEW'),None)
    if op: sid=op['id']; L('REUSE_SUB',sid)
    else: sid=api('POST','/v1/reviewSubmissions',{'data':{'type':'reviewSubmissions','attributes':{'platform':'IOS'},'relationships':{'app':{'data':{'type':'apps','id':APP}}}}})['data']['id']
    it=api('POST','/v1/reviewSubmissionItems',{'data':{'type':'reviewSubmissionItems','relationships':{'reviewSubmission':{'data':{'type':'reviewSubmissions','id':sid}},'appStoreVersion':{'data':{'type':'appStoreVersions','id':vid}}}}})
    L('ITEM','ok' if it else 'fail')
    ps=api('GET',f'/v1/apps/{APP}/inAppPurchasesV2?limit=50')
    for q in (ps or {}).get('data',[]):
        st=q['attributes'].get('state'); L('IAP',q['attributes'].get('productId'),st)
        if st=='READY_TO_SUBMIT':
            r=api('POST','/v1/inAppPurchaseSubmissions',{'data':{'type':'inAppPurchaseSubmissions','relationships':{'inAppPurchaseV2':{'data':{'type':'inAppPurchases','id':q['id']}}}}}); L('IAP_SUBMIT',q['attributes'].get('productId'),'ok' if r is not None else 'fail')
    if os.environ.get('NEEDIAP')=='1' and any('fail' in x for x in log if x.startswith('IAP_SUBMIT')): L('IAP_FAIL_STOP'); sys.exit()
    x=api('PATCH',f'/v1/reviewSubmissions/{sid}',{'data':{'type':'reviewSubmissions','id':sid,'attributes':{'submitted':True}}})
    L('RESULT',json.dumps((x or {}).get('data',{}).get('attributes'))[:300] if x else 'fail')
    v=api('GET',f'/v1/appStoreVersions/{vid}')['data']['attributes']; L('VERSION',v['versionString'],v['appStoreState'],v['releaseType'])
