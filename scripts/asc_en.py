import os,sys,time,json,base64,hashlib,jwt,requests
exec(open('scripts/asc_r12.py').read().split("MODE=os.environ")[0])
MODE=os.environ.get('MODE','inspect')
info=api('GET',f'/v1/apps/{APP}/appInfos')['data']
for i in info:
    L('INFO',i['id'],i['attributes'].get('appStoreState') or i['attributes'].get('state'))
    for l in api('GET',f"/v1/appInfos/{i['id']}/appInfoLocalizations")['data']: L('INFOLOC',json.dumps(l['attributes'],ensure_ascii=False))
vs=api('GET',f'/v1/apps/{APP}/appStoreVersions?limit=2')['data']; v=vs[0]; L('V',v['attributes']['versionString'],v['attributes']['appStoreState'])
for l in api('GET',f"/v1/appStoreVersions/{v['id']}/appStoreVersionLocalizations")['data']: L('VLOC',json.dumps(l['attributes'],ensure_ascii=False))
