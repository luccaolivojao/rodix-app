#!/bin/bash
# uso: ./mkc.sh N  -> gera cN.html (Creators) a partir de g.html + co-op + liga online
set -e; N=$1; cd /home/claude/work
cp g.html c$N.html; patch -s c$N.html < r23.patch || true; rm -f c$N.html.rej c$N.html.orig
sed -i "s/Rodix Football · versão 1.3 (build $N)/Rodix Football · Edição Creators · build $N · co-op/" c$N.html
python3 - "$N" <<'PY'
import sys
n=sys.argv[1]; f=f'/home/claude/work/c{n}.html'; s=open(f).read()
fb=open('/home/claude/work/fbconfig.js').read() if __import__('os').path.exists('/home/claude/work/fbconfig.js') else ''
add='<style>\n'+open('/home/claude/work/onl.css').read()+'</style>\n<script>\n/* lz-string 1.5.0 (MIT, pieroxy) */\n'+open('/home/claude/work/lz-string.min.js').read()+'\n'+fb+'\n'+open('/home/claude/work/onl.js').read()+'\n</script>\n'
s=s.replace("closest('[data-act=\"play\"],[data-act=\"sim\"]')","closest('[data-act=\"play\"],[data-act=\"sim\"],[data-coopplay]')",1)
s=s.replace("} else show('s-menu'); toast('Partida terminada. De volta à sua carreira.');","} else if (typeof ONL !== 'undefined' && ONL.S.role) ONL.open(); else show('s-menu'); toast('Partida terminada.');",1)
i=s.rindex('</body>'); s=s[:i]+add+s[i:]; open(f,'w').write(s)
PY
echo "coop=$(grep -c 'COOP.guestLoop\|COOP.hostPre' c$N.html) label=$(grep -c "Creators · build $N" c$N.html) onl=$(grep -c 'const ONL = ' c$N.html)"
