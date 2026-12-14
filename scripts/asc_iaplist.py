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
        r=requests.request(m,B+path if path.startswith('/') else path,headers={'Authorization':'Bearer '+tok(),'Content-Type':'application/json'},data=json.dumps(body) if body is not None else None,timeout=60)
        if r.status_code in ok: return r.json() if r.content else {}
        if r.status_code>=500: time.sleep(3);continue
        break
    if not quiet: L('ERR',m,path,r.status_code,' '.join(r.text.split())[:350])
    return None

ps=api('GET',f'/v1/apps/{APP}/inAppPurchasesV2?limit=50&include=inAppPurchaseLocalizations&fields[inAppPurchases]=name,productId,inAppPurchaseType,state,reviewNote,familySharable,contentHosting')
L('TOTAL',len((ps or {}).get('data',[])))
for q in sorted((ps or {}).get('data',[]),key=lambda x:x['attributes'].get('productId','')):
    a=q['attributes']; L('IAP',a.get('productId'),'|',a.get('name'),'|',a.get('inAppPurchaseType'),'|',a.get('state'),'| review:',(a.get('reviewNote') or '')[:60])
    loc=api('GET',f"/v1/inAppPurchases/{q['id']}/inAppPurchaseLocalizations?limit=10",quiet=True)
    for l in (loc or {}).get('data',[]): L('   LOC',l['attributes'].get('locale'),'|',l['attributes'].get('name'),'|',(l['attributes'].get('description') or '')[:70])
    pp=api('GET',f"/v1/inAppPurchasesV2/{q['id']}/pricePoints?filter[territory]=BRA&limit=1",quiet=True)
    sc=api('GET',f"/v1/inAppPurchasesV2/{q['id']}/iapPriceSchedule/manualPrices?include=inAppPurchasePricePoint&filter[territory]=BRA",quiet=True)
    try:
        inc=(sc or {}).get('included',[])
        for x in inc: L('   PRICE BRA',x['attributes'].get('customerPrice'),'proceeds',x['attributes'].get('proceeds'))
    except Exception as e: L('   PRICE ?',e)
