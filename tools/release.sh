#!/bin/bash
# Uso: tools/release.sh N
# Fonte única: www/index.html (versão da loja). Atualiza o rótulo para "build N",
# gera creators/game.html (Edição Creators com atualizador) e creators/version.json,
# e roda o teste rápido nas duas versões. Não faz commit.
set -e; N=$1; [ -z "$N" ] && { echo "uso: tools/release.sh N"; exit 1; }
cd "$(dirname "$0")/.."
python3 - "$N" <<'PY'
import re,sys
n=sys.argv[1]; p='www/index.html'; s=open(p).read()
s,k=re.subn(r'Rodix Football · versão 1\.3 \(build \d+\)',f'Rodix Football · versão 1.3 (build {n})',s); assert k==1,'rótulo de build não encontrado'
import re as _re
co=open('tools/coop/coop.html').read(); cc=open('tools/coop/coop.css').read(); cn=open('tools/coop/connect.html').read(); fb='<script>\n'+open('tools/coop/fbconfig.js').read()+'\n</script>\n'
s=_re.sub(r'<!--COOP-BEGIN-->.*?<!--COOP-END-->\n?','',s,flags=_re.S)
assert s.count('</body>')==1
s=s.replace('</body>','<!--COOP-BEGIN-->\n<style>\n'+cc+'</style>\n'+co+'\n'+fb+cn+'\n<!--COOP-END-->\n</body>')
open(p,'w').write(s)
a='const CREATOR = false; /* true = Edição Creators (build separado) */'; assert s.count(a)==1
c=s.replace(a,'const CREATOR = true; /* true = Edição Creators (build separado) */'+f'\nconst RX_BUILD={n};')
c=c.replace(f'Rodix Football · versão 1.3 (build {n})',f'Rodix Football · Edição Creators · build {n}')
u=open('tools/updater.js').read(); assert c.count('</body>')==1
c=c.replace('</body>','<script>\n'+u+'\n</script>\n</body>')
open('creators/game.html','w').write(c); open('creators/version.json','w').write('{"build":%s}\n'%n)
PY
python3 tools/smoke.py "$PWD/www/index.html"
python3 tools/smoke.py "$PWD/creators/game.html"
echo "ok build $N"
