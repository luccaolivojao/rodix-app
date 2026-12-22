import os, sys, google.auth
from googleapiclient.discovery import build
from googleapiclient.http import MediaFileUpload
PKG='com.rodix.football'
track=os.environ.get('TRACK','production'); notes=os.environ.get('NOTES','Melhorias e correções.'); status=os.environ.get('STATUS') or 'completed'
cred,_=google.auth.default(scopes=['https://www.googleapis.com/auth/androidpublisher'])
svc=build('androidpublisher','v3',credentials=cred,cache_discovery=False)
e=svc.edits().insert(packageName=PKG,body={}).execute()['id']
b=svc.edits().bundles().upload(packageName=PKG,editId=e,media_body=MediaFileUpload('app-release.aab',mimetype='application/octet-stream',resumable=True)).execute()
vc=b['versionCode']; print('uploaded versionCode',vc)
rel={'versionCodes':[str(vc)],'status':status,'releaseNotes':[{'language':'pt-BR','text':notes}]}
old=svc.edits().tracks().get(packageName=PKG,editId=e,track=track).execute().get('releases',[])
for r in old: print('antes:',r.get('name'),r.get('versionCodes'),r.get('status'))
keep=[r for r in old if r.get('status')=='completed'] if status=='draft' else []
svc.edits().tracks().update(packageName=PKG,editId=e,track=track,body={'track':track,'releases':keep+[rel]}).execute()
r=svc.edits().commit(packageName=PKG,editId=e).execute(); print('committed',r.get('id'),'track',track)
