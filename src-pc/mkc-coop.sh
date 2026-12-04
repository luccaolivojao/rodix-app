#!/bin/bash
# uso: ./mkc.sh N  -> gera cN.html (Creators) a partir de g.html + co-op online (com modo técnico)
set -e; N=$1; cd /home/claude/work
cp g.html c$N.html; patch -s c$N.html < r23.patch || true; rm -f c$N.html.rej c$N.html.orig
sed -i "s/Rodix Football · versão 1.3 (build $N)/Rodix Football · Edição Creators · build $N · co-op/" c$N.html
python3 - "$N" <<'PY'
import sys
n=sys.argv[1]; f=f'/home/claude/work/c{n}.html'; s=open(f).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:60]); s=s.replace(a,b)
# co-op também no modo técnico: "Jogar partida com o time" (ao vivo) e "Simular"/"Ver o time jogar"
rep("""const b = e.target.closest && e.target.closest('[data-act="play"],[data-act="sim"]'); if (!b) return;""","""const b = e.target.closest && e.target.closest('[data-act="play"],[data-act="sim"],[data-m="playas"],[data-act="mgr-play"],[data-act="mgr-watch"]'); if (!b) return;""")
rep("const kind = b.dataset.act;","const kind = ['sim', 'mgr-play', 'mgr-watch'].includes(b.dataset.act) ? 'sim' : 'play';")
rep("""hub.querySelector('[data-act="' + want + '"]')""","""hub.querySelector(want === 'play' ? '[data-act="play"],[data-act="mgr-playas"]' : '[data-act="sim"],[data-act="mgr-play"]')""")
rep("const p = up(); send({ t: 'prof', p: { name: fullName(p),","const p = up(); send({ t: 'prof', p: { name: G.mgr && G.mgr.name ? 'Téc. ' + G.mgr.name : fullName(p),")
import sys; sys.path.insert(0,'/home/claude/work'); import coopx
def rep2(s2,a,b):
    assert s2.count(a)==1,(s2.count(a),a[:60]); return s2.replace(a,b)
s=coopx.apply(s, rep2)
i=s.index('</style>'); s=s[:i]+coopx.CSS+s[i:]
rep('<small>Jogue com um amigo</small>','<small>Com amigos · jogador ou técnico</small>')
open(f,'w').write(s)
PY
echo "coop=$(grep -c 'COOP.guestLoop\|COOP.hostPre' c$N.html) label=$(grep -c "Creators · build $N" c$N.html) mgr=$(grep -c 'data-m=\"playas\"\],\[data-act=\"mgr-play' c$N.html)"
