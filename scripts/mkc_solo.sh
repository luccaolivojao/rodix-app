#!/bin/bash
# uso: ./mkc_solo.sh N -> gera cN.html (Edição Creators SEM modo online) a partir de g.html
set -e; N=$1; cd /home/claude/work
python3 - "$N" <<'PY'
import sys
n=sys.argv[1]; s=open('/home/claude/work/g.html').read()
a='const CREATOR = false; /* true = Edição Creators (build separado) */'
assert s.count(a)==1; s=s.replace(a,'const CREATOR = true; /* true = Edição Creators (build separado) */')
b=f'Rodix Football · versão 1.3 (build {n})'
assert s.count(b)==1, s.count(b); s=s.replace(b,f'Rodix Football · Edição Creators · build {n}')
open(f'/home/claude/work/c{n}.html','w').write(s)
PY
echo "creator=$(grep -c 'const CREATOR = true' c$N.html) label=$(grep -c "Edição Creators · build $N" c$N.html) coop=$(grep -c 'const COOP' c$N.html)"
