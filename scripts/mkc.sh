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
import coopfix
s=coopfix.apply(s, rep2)
import onlc
s=onlc.apply(s, rep2)
i=s.index('</style>'); s=s[:i]+onlc.CSS+s[i:]
i=s.index('</style>'); s=s[:i]+coopfix.CSS+s[i:]
i=s.index('</style>'); s=s[:i]+coopx.CSS+s[i:]
rep('<small>Jogue com um amigo</small>','<small>Com amigos · jogador ou técnico</small>')
rep("""const g = $c('#s-menu .tilegrid3'); if (!g || $c('#coop-tile')) return;""","""const pm = $c('#s-menu [data-act="play-main"]'); if (!pm || $c('#coop-tile')) return;""")
rep("""b.className = 'tile'; b.id = 'coop-tile';""","""b.className = 'tile big coopbig'; b.id = 'coop-tile';""")
rep("""b.innerHTML = '<i data-ico="crown"></i><span><b>Co-op online</b><small>Com amigos · jogador ou técnico</small></span>'; g.appendChild(b);""","""b.innerHTML = '<i class="coopico"><svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M3 20c.6-3.4 3-5.4 6-5.4s5.4 2 6 5.4"/><circle cx="17" cy="9" r="2.6"/><path d="M16 14.7c2.6.1 4.4 1.9 5 4.8"/></svg></i><span><b>' + tr('Carreira online') + '</b><small>' + tr('Com amigos · jogador ou técnico') + '</small></span><em class="coopdot">ONLINE</em>'; pm.after(b);""")
i=s.index('</style>'); s=s[:i]+'#coop-tile.coopbig{position:relative;background:linear-gradient(90deg,#0f3d2a,#14532d);color:#fff;border-color:#22c55e}#coop-tile.coopbig .coopico{color:#4ade80;display:grid;place-items:center}#coop-tile.coopbig small{color:#bbf7d0}@media (orientation:portrait){#coop-tile.coopbig b{font-size:.78em}}#coop-tile .coopdot{position:absolute;right:12px;top:10px;font:800 10px/1 system-ui,sans-serif;letter-spacing:.1em;color:#052e16;background:#4ade80;padding:3px 6px;font-style:normal;animation:coopPing 2s infinite}@keyframes coopPing{50%{opacity:.55}}\n'+s[i:]
open(f,'w').write(s)
PY
echo "coop=$(grep -c 'COOP.guestLoop\|COOP.hostPre' c$N.html) label=$(grep -c "Creators · build $N" c$N.html) mgr=$(grep -c 'data-m=\"playas\"\],\[data-act=\"mgr-play' c$N.html)"
