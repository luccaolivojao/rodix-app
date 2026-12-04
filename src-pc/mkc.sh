#!/bin/bash
# uso: ./mkc.sh N  -> gera cN.html (Creators) a partir de g.html + co-op + liga online
set -e; N=$1; cd /home/claude/work
cp g.html c$N.html; patch -s c$N.html < r23.patch || true; rm -f c$N.html.rej c$N.html.orig
sed -i "s/Rodix Football · versão 1.3 (build $N)/Rodix Football · Edição Creators · build $N · co-op/" c$N.html
python3 - "$N" <<'PY'
import sys
n=sys.argv[1]; f=f'/home/claude/work/c{n}.html'; s=open(f).read()
fb=open('/home/claude/work/fbconfig.js').read() if __import__('os').path.exists('/home/claude/work/fbconfig.js') else ''
add='<style>\n'+open('/home/claude/work/pc.css').read()+'</style>\n<script>\n/* lz-string 1.5.0 (MIT, pieroxy) */\n'+open('/home/claude/work/lz-string.min.js').read()+'\n'+fb+'\n'+open('/home/claude/work/pc.js').read()+'\n</script>\n'
s=s.replace("closest('[data-act=\"play\"],[data-act=\"sim\"]')","closest('[data-act=\"play\"],[data-act=\"sim\"],[data-coopplay]')",1)
s=s.replace("} else show('s-menu'); toast('Partida terminada. De volta à sua carreira.');","} else if (window.PC_BACK) PC_BACK(); else show('s-menu'); toast('Partida terminada.');",1)
s=s.replace("if (C.slots.length >= 2)","if (C.slots.length >= 3)",1)
s=s.replace("function sendProfile() { try { if (typeof G !== 'undefined' && G && G.user)","function sendProfile() { try { if (window.PC_PROF && PC_PROF()) { send({ t: 'prof', p: PC_PROF() }); return; } if (typeof G !== 'undefined' && G && G.user)",1)
s=s.replace("playing.forEach(k => { const p = cand.shift();","playing.forEach(k => { const pr0 = C.slots[k].prof; let p = pr0 && pr0.mid ? cand.find(q => G && G.players && G.players[q.id] && G.players[q.id].mid === pr0.mid) : null; if (p) cand.splice(cand.indexOf(p), 1); else p = cand.shift();",1)
for k in ["if (C.slots.length >= 3)","PC_PROF()) { send","G.players[q.id].mid === pr0.mid","window.PC_BACK"]: assert k in s, k
i=s.rindex('</body>'); s=s[:i]+add+s[i:]; open(f,'w').write(s)
PY
echo "coop=$(grep -c 'COOP.guestLoop\|COOP.hostPre' c$N.html) label=$(grep -c "Creators · build $N" c$N.html) onl=$(grep -c 'const ONL = ' c$N.html)"
