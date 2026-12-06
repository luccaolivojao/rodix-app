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

import traceback
sys.excepthook=lambda t,v,tb:L('EXC',''.join(traceback.format_exception(t,v,tb))[-1500:])
IDS=['rodix_budget_editor','rodix_club_editor','rodix_lawyer']
FP='scripts/iap_review_shot.png'
iaps=api('GET',f'/v1/apps/{APP}/inAppPurchasesV2?limit=50')['data']
for q in iaps:
    pid=q['attributes']['productId']
    if pid not in IDS: continue
    L('IAP',pid,q['id'],q['attributes'].get('state'))
    ex=api('GET',f"/v2/inAppPurchases/{q['id']}/appStoreReviewScreenshot",quiet=True)
    if ex and ex.get('data'): L('HAS_SHOT',pid,ex['data']['attributes'].get('assetDeliveryState')); continue
    size=os.path.getsize(FP)
    cr=api('POST','/v1/inAppPurchaseAppStoreReviewScreenshots',{'data':{'type':'inAppPurchaseAppStoreReviewScreenshots','attributes':{'fileName':'loja.png','fileSize':size},'relationships':{'inAppPurchaseV2':{'data':{'type':'inAppPurchases','id':q['id']}}}}})
    if not cr: continue
    ok=do_upload(cr,FP,'/v1/inAppPurchaseAppStoreReviewScreenshots','inAppPurchaseAppStoreReviewScreenshots'); L('UPLOAD',pid,'ok' if ok else 'fail')
for q in api('GET',f'/v1/apps/{APP}/inAppPurchasesV2?limit=50')['data']: L('STATE',q['attributes']['productId'],q['attributes'].get('state'))
L('END')
