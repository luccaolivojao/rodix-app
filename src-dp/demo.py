# Gera o DataPack de demonstração (clubes e artes originais) -> docs/demo/rodix-demo.zip e demo.js
import json, zipfile, io, base64, math, os
from PIL import Image, ImageDraw, ImageFont
exec(open('slug.py').read())
def png(im):
    b=io.BytesIO(); im.save(b,'PNG'); return b.getvalue()
def badge(c1,c2,kind):
    im=Image.new('RGBA',(640,640),(0,0,0,0)); d=ImageDraw.Draw(im)
    d.polygon([(320,20),(590,120),(570,420),(320,620),(70,420),(50,120)],fill=c1,outline=c2,width=28)
    if kind==0: d.polygon([(130,440),(270,220),(340,330),(400,260),(510,440)],fill=c2)
    elif kind==1:
        for i in range(3): d.arc([110,180+i*90,530,400+i*90],200,340,fill=c2,width=34)
    elif kind==2: d.polygon([(320+(200 if i%2==0 else 80)*math.sin(i*math.pi/5),330-(200 if i%2==0 else 80)*math.cos(i*math.pi/5)) for i in range(10)],fill=c2)
    elif kind==3:
        d.ellipse([190,190,450,450],fill=c2)
        for i in range(8): d.line([(320,320),(320+220*math.cos(i*math.pi/4),320+220*math.sin(i*math.pi/4))],fill=c2,width=30)
    elif kind==4:
        d.rectangle([240,220,400,480],fill=c2)
        for x in (240,305,370): d.rectangle([x,170,x+30,220],fill=c2)
    else: d.polygon([(360,110),(200,350),(300,350),(260,540),(450,280),(340,280)],fill=c2)
    return im.resize((160,160),Image.LANCZOS)
src=json.load(open('targets.json'))
spec=[('Aurora do Vale','AUV','#123a6b','#ffd23f'),('Maré Alta FC','MAR','#0b6b6b','#ffffff'),('Estrela do Cerrado','EDC','#7a1020','#f4d35e'),('Sol Nascente EC','SOL','#e8630a','#101417'),('Torre Branca AC','TBA','#2b2b2b','#f1efe8'),('Relâmpago Serrano','RLS','#3b1a6b','#8cf0ff')]
teams=[];files={};squads={};stad=[]
first='Caio Davi Enzo Iago Luan Nico Otto Raul Theo Vitor Yan'.split()
last='Aroeira Buriti Caldeira Dourado Encosta Figueira Gameleira Horizonte Ipezal Jangada Lajedo'.split()
pos='GOL ZAG ZAG LAT LAT VOL MEI MEI PON PON ATA'.split()
for i,(orig,(n,sh,c1,c2)) in enumerate(zip(src,spec)):
    tid='club.'+slug(orig); b=f'badges/demo{i+1}.png'; files[b]=png(badge(c1,c2,i))
    teams.append({'id':tid,'name':n,'short':sh,'colors':[c1,c2],'badge':b,'kits':{'home':{'shirt':c1,'detail':c2,'shorts':c2,'socks':c1},'away':{'shirt':'#f4f4f4','detail':c1,'shorts':c1,'socks':'#f4f4f4'}}})
    stad.append({'team':tid,'name':'Arena '+n.split()[0]+' Demo'})
    squads[tid]=[{'firstName':first[(i+j)%11],'lastName':last[(i*3+j)%11],'pos':p} for j,p in enumerate(pos)]
logo='competition_logos/liga.png'; files[logo]=png(badge('#0d3b2a','#ffd23f',2)); files['cover.png']=png(badge('#14572f','#ffffff',1))
data={'manifest.json':{'id':'pack.rodix-demo','name':'Demonstração Rodix','author':'Equipe Rodix Football','description':'Clubes completamente fictícios para testar os DataPacks.','version':'1.0','gameVersions':['1.4'],'created':'2026-12-21','cover':'cover.png'},
 'teams.json':teams,'players.json':{'edits':[],'transfers':[],'squads':squads},'competitions.json':[{'id':'BRA1','name':'Liga Demonstração','logo':logo}],'stadiums.json':stad}
os.makedirs('../docs/demo',exist_ok=True)
with zipfile.ZipFile('../docs/demo/rodix-demo.zip','w',zipfile.ZIP_DEFLATED) as z:
    for k,v in data.items(): z.writestr(k,json.dumps(v,ensure_ascii=False,indent=1))
    for k,v in files.items(): z.writestr(k,v)
open('demo.js','w').write('const DP_DEMO = "'+base64.b64encode(open('../docs/demo/rodix-demo.zip','rb').read()).decode()+'";\n')
print(os.path.getsize('../docs/demo/rodix-demo.zip'))
