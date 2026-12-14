import os, sys, google.auth
from googleapiclient.discovery import build
from googleapiclient.http import MediaFileUpload
PKG='com.rodix.football'
track=os.environ.get('TRACK','production'); notes=os.environ.get('NOTES','Melhorias e correções.')
cred,_=google.auth.default(scopes=['https://www.googleapis.com/auth/androidpublisher'])
svc=build('androidpublisher','v3',credentials=cred,cache_discovery=False)
e=svc.edits().insert(packageName=PKG,body={}).execute()['id']
b=svc.edits().bundles().upload(packageName=PKG,editId=e,media_body=MediaFileUpload('app-release.aab',mimetype='application/octet-stream',resumable=True)).execute()
vc=b['versionCode']; print('uploaded versionCode',vc)
rel={'versionCodes':[str(vc)],'status':'completed','releaseNotes':[{'language':'pt-BR','text':notes}]}
svc.edits().tracks().update(packageName=PKG,editId=e,track=track,body={'track':track,'releases':[rel]}).execute()
r=svc.edits().commit(packageName=PKG,editId=e).execute(); print('committed',r.get('id'),'track',track)
