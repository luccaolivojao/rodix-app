#!/usr/bin/env python3
"""Injeta os módulos dos DataPacks em www/index.html (pode rodar quantas vezes quiser)."""
import os,re,sys,json
here=os.path.dirname(os.path.abspath(__file__)); p=os.path.join(here,'..','www','index.html')
s=open(p,encoding='utf-8').read()
js=''.join(open(os.path.join(here,f),encoding='utf-8').read() for f in ['names.js','zip.js','i18n.js','core.js','imgcheck.js','crest.js','demo.js','style.js','ui.js','account.js','community.js','tutorial.js','event.js','hooks.js','news.js','../src-fx/run.js','../src-fx/stands.js'])
sys.path.insert(0,os.path.join(here,'..','firebase')); sys.dont_write_bytecode=True; import words
js='const DP_FILTER='+json.dumps({'bad':words.BAD,'contact':words.CONTACT,'leet':words.LEET},ensure_ascii=False)+';\n'+js
assert '</script' not in js
block='<!--DP-->\n<div id="s-dp" class="screen gamebg" hidden><div class="wrap" id="dp-root"></div></div>\n<script>\n'+js+'</script>\n<!--/DP-->\n'
if '<!--DP-->' in s: s=re.sub(r'<!--DP-->.*<!--/DP-->\n',lambda m:block,s,flags=re.S)
else:
    i=s.rindex('</body></html>'); s=s[:i]+block+s[i:]
open(p,'w',encoding='utf-8').write(s); print('ok',len(block))
