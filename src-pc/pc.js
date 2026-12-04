/* ===== Clube dos amigos (Edição Creators): lobby estilo Pro Clubs, squad ao vivo, divisões, evolução do jogador ===== */
const CDA = (function () {
  const FBC = (typeof window !== 'undefined' && window.RODIX_FB) || null, FBV = '10.12.2';
  const LSP = 'rodix_pc_prof', LSID = 'rodix_onl_id', MAXSQ = 4, SEASON_N = 10, UP_PTS = 17, DOWN_PTS = 9;
  const S = { view: 'lobby', panel: null, club: null, prof: null, msg: '', test: false, unsub: [], busy: false, post: null };
  const $p = s => document.querySelector(s), h = s => esc(String(s == null ? '' : s));
  const myId = (() => { try { let v = localStorage.getItem(LSID); if (!v) { v = 'm' + Math.random().toString(36).slice(2, 10); localStorage.setItem(LSID, v); } return v; } catch (e) { return 'm' + Math.random().toString(36).slice(2, 10); } })();
  const DIVN = d => 'Divisão ' + d, divRep = d => clamp(92 - (d - 1) * 6, 30, 95);
  const KITC = ['#d71920', '#8b0000', '#ff6b00', '#ffd23f', '#1fa64a', '#0b6b3a', '#00a3e0', '#1d4ed8', '#0b1f4b', '#6b21a8', '#ec4899', '#111111', '#ffffff', '#9ca3af', '#8b5a2b'];
  const SPACE = ['vel', 'ace', 'fin', 'pas', 'dri', 'con', 'for', 'res', 'mar', 'des', 'vis', 'fal', 'pen', 'gol'];
  /* ---------- nuvem ---------- */
  let DB = null;
  function loadJs(src) { return new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = src; sc.onload = ok; sc.onerror = () => no(new Error('load')); document.head.appendChild(sc); }); }
  async function dbInit() {
    if (DB) return DB;
    if (window.__FBMOCK) { const url = window.__FBMOCK, call = (op, b) => fetch(url + '/' + op, { method: 'POST', body: JSON.stringify(b) }).then(r => r.json());
      DB = { get: p => call('get', { p }).then(r => r.val), set: (p, v) => call('set', { p, v }),
        on: (p, cb) => { let k = '@', stop = false; const tick = async () => { if (stop) return; try { const r = await call('get', { p }); const j = JSON.stringify(r.val); if (j !== k) { k = j; cb(r.val); } } catch (e) { } setTimeout(tick, 250); }; tick(); return () => { stop = true; }; },
        txn: async (p, fn) => { for (let i = 0; i < 12; i++) { const r = await call('get', { p }); const nv = fn(r.val == null ? null : JSON.parse(JSON.stringify(r.val))); if (nv === undefined) return { ok: false, val: r.val }; const c = await call('cas', { p, v: nv, ver: r.ver }); if (c.ok) return { ok: true, val: nv }; } return { ok: false }; } };
      return DB; }
    if (!FBC) throw new Error('sem configuração da nuvem');
    const base = 'https://www.gstatic.com/firebasejs/' + FBV + '/';
    if (typeof firebase === 'undefined') { await loadJs(base + 'firebase-app-compat.js'); await loadJs(base + 'firebase-auth-compat.js'); await loadJs(base + 'firebase-database-compat.js'); }
    if (!firebase.apps.length) firebase.initializeApp(FBC);
    if (!firebase.auth().currentUser) await firebase.auth().signInAnonymously();
    const R = p => firebase.database().ref(p);
    DB = { get: async p => (await R(p).get()).val(), set: (p, v) => R(p).set(v), on: (p, cb) => { const q = R(p), hd = q.on('value', s => cb(s.val())); return () => q.off('value', hd); },
      txn: async (p, fn) => { const r = await R(p).transaction(fn, undefined, false); return { ok: r.committed, val: r.snapshot.val() }; } };
    return DB;
  }
  const PP = id => 'ligas/pcp-' + id, PCL = id => 'ligas/pcc-' + id;
  /* ---------- perfil ---------- */
  function profLoad() { try { const s = localStorage.getItem(LSP); return s ? JSON.parse(s) : null; } catch (e) { return null; } }
  function profSave() { const P = S.prof; if (!P) return; try { localStorage.setItem(LSP, JSON.stringify(P)); } catch (e) { } if (DB) DB.set(PP(myId), P).catch(() => { }); memSync(); }
  function ovrP(P) { return clamp(ovrOf(P.a, P.pos), 30, 99); }
  function xpNeed(l) { return 250 + 50 * l; }
  function spCost(v) { return v >= 85 ? 3 : v >= 75 ? 2 : 1; }
  function newProf(o) { const n = [...myId].reduce((a, c) => a + c.charCodeAt(0), 0), a = genAttrs(62, o.pos, n + 1000); return { id: myId, fn: o.fn, ln: o.ln, pos: o.pos, num: o.num || 10, look: o.look || { skin: n % 6, hair: n % 6, hairC: n % 5 }, a, lvl: 1, xp: 0, sp: 3, st: { ap: 0, g: 0, a: 0, w: 0, d: 0, l: 0 }, club: null, applied: [] }; }
  function memInfo(P) { return { name: (P.fn + ' ' + P.ln).trim(), pos: P.pos, ovr: ovrP(P), lvl: P.lvl, num: P.num, look: P.look, ts: Date.now() }; }
  function memSync() { const P = S.prof; if (!DB || !P || !P.club) return; DB.txn(PCL(P.club), c => { if (!c) return c; c.mem = c.mem || {}; c.mem[myId] = memInfo(P); return c; }).catch(() => { }); }
  window.PC_PROF = () => { const P = S.prof; return P ? { name: (P.fn + ' ' + P.ln).trim(), mid: myId, pos: P.pos, num: P.num, look: P.look, a: P.a, ovr: ovrP(P), fn: P.fn, ln: P.ln, lvl: P.lvl } : null; };
  /* ---------- clube ---------- */
  function codeNew(n) { const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; let s = ''; for (let i = 0; i < (n || 6); i++) s += a[Math.floor(Math.random() * a.length)]; return s; }
  async function clubCreate(o) {
    const id = codeNew(6), P = S.prof;
    const c = { id, name: o.name.slice(0, 24), sh: (o.sh || o.name).slice(0, 3).toUpperCase(), c1: o.c1, c2: o.c2, base: o.base || null, owner: myId, mem: { [myId]: memInfo(P) }, div: 10, se: { n: 1, gp: 0, w: 0, d: 0, l: 0, pts: 0, gf: 0, ga: 0 }, hist: [], titles: 0, log: {}, lobby: null, ts: Date.now() };
    await DB.set(PCL(id), c); P.club = id; profSave(); clubListen(id);
  }
  async function clubJoin(code) {
    const c = await DB.get(PCL(code)); if (!c) { S.msg = 'Clube não encontrado. Confira o código.'; return render(); }
    if (Object.keys(c.mem || {}).length >= 11 && !(c.mem || {})[myId]) { S.msg = 'Esse clube já tem 11 jogadores.'; return render(); }
    S.prof.club = code; profSave(); clubListen(code); S.msg = '';
  }
  function clubLeave() { const P = S.prof, id = P.club; if (!id) return; lobbyLeave(); DB.txn(PCL(id), c => { if (!c) return c; if (c.mem) delete c.mem[myId]; if (c.owner === myId) c.owner = Object.keys(c.mem || {})[0] || null; return c; }).catch(() => { }); P.club = null; S.club = null; clubUnlisten(); profSave(); render(); }
  function clubUnlisten() { S.unsub.forEach(f => { try { f(); } catch (e) { } }); S.unsub = []; clearInterval(S.beat); }
  function clubListen(id) {
    clubUnlisten();
    S.unsub.push(DB.on(PCL(id), c => { S.club = c; if (c) applyLogs(c); render(); }));
    const beat = () => { if (S.prof && S.prof.club === id) DB.set(PCL(id) + '/on/' + myId, Date.now()).catch(() => { }); }; beat(); S.beat = setInterval(beat, 40000);
  }
  const online = (c, mid) => mid === myId || (c && c.on && Date.now() - (c.on[mid] || 0) < 100000);
  /* ---------- squad (co-op ao vivo) ---------- */
  const coopRole = () => typeof COOP !== 'undefined' ? COOP.C.role : null;
  function lobbyOpen() {
    if (typeof COOP === 'undefined' || !S.club) return; if (coopRole()) return; COOP.hostStart(); let n = 0;
    const t = setInterval(() => { n++; const C = COOP.C; if (C.role === 'host' && C.code && C.peer && C.peer.open) { clearInterval(t); try { closeModal(); } catch (e) { } DB.txn(PCL(S.club.id), c => { if (!c) return c; c.lobby = { leader: myId, code: C.code, ts: Date.now(), in: { [myId]: Date.now() } }; return c; }); toast('Squad aberto! Seus amigos do clube veem o botão "Entrar no squad".'); } else if (n > 50) { clearInterval(t); toast('Não deu para abrir o squad. Confira a internet.'); try { COOP.reset(); } catch (e) { } } }, 300);
  }
  function lobbyJoin() {
    const L = S.club && S.club.lobby; if (!L || typeof COOP === 'undefined') return; COOP.guestJoin(L.code); let n = 0;
    const t = setInterval(() => { n++; if (COOP.C.role === 'guest' && COOP.C.ready) { clearInterval(t); try { closeModal(); } catch (e) { } DB.txn(PCL(S.club.id), c => { if (!c || !c.lobby) return c; c.lobby.in = c.lobby.in || {}; c.lobby.in[myId] = Date.now(); return c; }); toast('Você entrou no squad!'); render(); } else if (n > 50) { clearInterval(t); toast('Não deu para entrar no squad.'); } }, 300);
  }
  function lobbyLeave() {
    const was = coopRole(); if (typeof COOP !== 'undefined' && was) { try { COOP.reset(); } catch (e) { } }
    if (S.club && DB) DB.txn(PCL(S.club.id), c => { if (!c || !c.lobby) return c; if (c.lobby.leader === myId) c.lobby = null; else if (c.lobby.in) delete c.lobby.in[myId]; return c; }).catch(() => { });
  }
  function squad() {
    const c = S.club; if (!c) return [myId]; const L = c.lobby, role = coopRole();
    if (L && role && L.in && (L.leader === myId || L.in[myId])) { const ids = Object.keys(L.in).filter(id => c.mem && c.mem[id]); ids.sort((a, b) => (a === L.leader ? -1 : b === L.leader ? 1 : (L.in[a] - L.in[b]))); return ids.slice(0, MAXSQ); }
    return [myId];
  }
  /* ---------- partida ---------- */
  function pcPlay() {
    const P = S.prof, c = S.club; if (!P || !c || typeof QM === 'undefined' || QM) return;
    if (coopRole() === 'guest') { toast('Quem começa a partida é o líder do squad.'); return; }
    const mates = [window.PC_PROF()].concat(coopRole() === 'host' ? COOP.C.slots.filter(s => s.ready && s.prof && s.prof.mid).map(s => s.prof) : []);
    try { saveFlush(); } catch (e) { }
    const home = (c.se.gp % 2) === 0, map = {};
    QM = { prevG: G, prevSlot: SLOT, side: 0, onl: { us: home ? 0 : 1, title: c.name + ' · ' + DIVN(c.div) + ' · Jogo ' + (c.se.gp + 1) + '/' + SEASON_N, cb: pcEnd, map } };
    try {
      newWorld(); let cid;
      if (c.base) { const f = Object.values(G.clubs).find(x => x.name === c.base.name && x.lg === c.base.lg); cid = f ? f.id : null; }
      if (!cid) { cid = 'cPC'; G.clubs[cid] = { id: cid, name: c.name, sh: c.sh, rep: divRep(c.div), rep0: divRep(c.div), c1: c.c1, c2: c.c2, lg: 'BRA1', co: 'BRA', sq: [], tt: {} }; fillSquad(G.clubs[cid]); }
      else { const cc = G.clubs[cid]; cc.name = c.name; cc.sh = c.sh; cc.c1 = c.c1; cc.c2 = c.c2; if (!c.base.keepKit) delete cc.pk; }
      const tgt = divRep(c.div), opps = Object.values(G.clubs).filter(x => x.id !== cid).sort((a, b) => Math.abs(a.rep - tgt) - Math.abs(b.rep - tgt)).slice(0, 12), opp = pick(opps);
      const cl = G.clubs[cid]; const mine = [];
      mates.forEach(m => { const same = cl.sq.map(pl).filter(q => q && q.pos === m.pos && !q.mid).sort((a, b) => a.ovr - b.ovr)[0]; if (same) { cl.sq = cl.sq.filter(x => x !== same.id); delete G.players[same.id]; }
        const p = newPlayer({ fn: m.fn || m.name, ln: m.ln || '', nat: 'BRA', age: 24, pos: m.pos, ovr: m.ovr, pot: m.ovr, club: null, num: m.num, look: m.look, mid: m.mid }); p.a = Object.assign({}, m.a); p.ovr = ovrOf(p.a, p.pos); moveClub(p, cid); map[p.id] = m.mid; mine.push(p); });
      QM.h = home ? cid : opp.id; QM.a = home ? opp.id : cid; QM.onl.opp = opp.name; QM.onl.cid = cid; QM.onl.mates = mates.map(m => m.mid);
      mgrInit(cid, P.fn); const M = G.mgr; M.quick = true; strCache.key = '';
      let xi = mgrXI(cid); const slots = mgSlots(M.form), sel = xi.map(p => p.id);
      mine.forEach(p => { if (sel.includes(p.id)) return; let k = slots.findIndex((s2, i) => s2 === p.pos && !map[sel[i]]); if (k < 0) k = slots.findIndex((s2, i) => posNear(s2, p.pos) && !map[sel[i]]); if (k < 0) k = slots.findIndex((s2, i) => s2 !== 'GOL' && !map[sel[i]]); if (k >= 0) sel[k] = p.id; });
      M.sel = sel; xi = mgrXI(cid);
      const me = mine[0]; M.playAs = me.id; M.dummy = G.user.pid; me.u = 1; G.user.pid = me.id; QM.onl.pid = me.id; strCache.key = '';
      startPlayed('quick'); try { feedMsg('Partida do ' + c.name + '! Você é o ' + (P.fn) + '.'); } catch (e) { }
    } catch (e) { console.error(e); const prev = QM; QM = null; if (prev) { G = prev.prevG; SLOT = prev.prevSlot; } strCache.key = ''; toast('Não deu para abrir a partida.'); open(); }
  }
  async function pcEnd(res) {
    open(); if (!res) return; const c = S.club; if (!c) return; const map = res.map || {}, us = res.us, gf = us === 0 ? res.hg : res.ag, ga = us === 0 ? res.ag : res.hg, r = gf > ga ? 'w' : gf < ga ? 'l' : 'd';
    const st = {}; (QM_LAST.mates || [myId]).forEach(mid => st[mid] = { g: 0, a: 0 });
    (res.ev || []).forEach(e => { if (e.sd !== us) return; const ms = map[e.s], ma = map[e.a]; if (ms && st[ms]) st[ms].g++; if (ma && st[ma]) st[ma].a++; });
    if (st[myId] && res.rt) st[myId].rt = Math.round(res.rt * 10) / 10;
    const id = 'g' + Date.now().toString(36), entry = { id, ts: Date.now(), opp: QM_LAST.opp || 'Adversário', gf, ga, r, st, div: c.div, n: c.se.gp + 1 };
    await DB.txn(PCL(c.id), cc => { if (!cc) return cc; const se = cc.se; se.gp++; se[r]++; se.pts += r === 'w' ? 3 : r === 'd' ? 1 : 0; se.gf += gf; se.ga += ga;
      cc.log = cc.log || {}; cc.log[id] = entry; const ks = Object.keys(cc.log).sort(); while (ks.length > 20) delete cc.log[ks.shift()];
      if (se.gp >= SEASON_N) { const old = cc.div; let res2 = 'Permaneceu'; if (se.pts >= UP_PTS) { if (cc.div > 1) { cc.div--; res2 = 'Subiu!'; } else { cc.titles = (cc.titles || 0) + 1; res2 = 'Campeão da Divisão 1!'; } } else if (se.pts <= DOWN_PTS && cc.div < 10) { cc.div++; res2 = 'Caiu'; }
        cc.hist = [{ n: se.n, div: old, pts: se.pts, w: se.w, d: se.d, l: se.l, res: res2 }].concat(cc.hist || []).slice(0, 20); entry.season = { div: old, pts: se.pts, res: res2, nd: cc.div };
        cc.se = { n: se.n + 1, gp: 0, w: 0, d: 0, l: 0, pts: 0, gf: 0, ga: 0 }; }
      return cc; });
  }
  let QM_LAST = {};
  /* captura dados da partida antes de o QM ser limpo */
  function xpOf(e, s) { return 80 + (e.r === 'w' ? 50 : e.r === 'd' ? 20 : 0) + s.g * 35 + s.a * 20 + (s.rt ? Math.round(clamp(s.rt - 6, -1, 4) * 20) : 0); }
  function applyLogs(c) {
    const P = S.prof; if (!P || !c.log) return; P.applied = P.applied || []; let changed = false, last = null;
    Object.values(c.log).sort((a, b) => a.ts - b.ts).forEach(e => { if (!e.st || !e.st[myId] || P.applied.includes(e.id)) return; const s = e.st[myId], xp = xpOf(e, s);
      P.st.ap++; P.st.g += s.g; P.st.a += s.a; P.st[e.r]++; P.xp += xp; let up = 0; while (P.xp >= xpNeed(P.lvl)) { P.xp -= xpNeed(P.lvl); P.lvl++; P.sp += 3; up++; }
      P.applied.push(e.id); P.applied = P.applied.slice(-40); changed = true; last = { e, s, xp, up }; });
    if (changed) { profSave(); if (last && Date.now() - last.e.ts < 10 * 60000) S.post = last; }
  }
  /* ---------- telas ---------- */
  function ensure() { if ($p('#s-pc')) return; const d = document.createElement('section'); d.id = 's-pc'; d.className = 'screen'; d.hidden = true; d.innerHTML = '<div id="pc-root"></div>'; document.body.appendChild(d); }
  async function open() {
    ensure(); show('s-pc'); if (!S.prof) S.prof = profLoad(); render();
    if (!DB) { try { await dbInit(); } catch (e) { S.msg = 'Sem conexão com a nuvem: ' + (e.message || e) + '. Você ainda pode criar o seu jogador.'; render(); return; } }
    if (S.prof && S.prof.club && !S.unsub.length) clubListen(S.prof.club);
    render();
  }
  function avC(look, kit, num, w, full) { return `<canvas class="pcav" width="${w * 2}" height="${Math.round(w * (full ? 2.6 : 2))}" style="width:${w}px;height:${Math.round(w * (full ? 1.3 : 1))}px" data-pav='${h(JSON.stringify({ l: look || {}, k: kit || { c1: '#888888', c2: '#ffffff' }, n: num || null, f: full ? 1 : 0 }))}'></canvas>`; }
  function paint() { document.querySelectorAll('#s-pc canvas[data-pav], #modal canvas[data-pav]').forEach(cv => { try { const d = JSON.parse(cv.dataset.pav); drawAvatar(cv, d.l, d.k, d.n, !!d.f); } catch (e) { } }); }
  function kit() { const c = S.club; return c ? { c1: c.c1, c2: c.c2 } : { c1: '#1d4ed8', c2: '#ffffff' }; }
  function render() {
    ensure(); const root = $p('#pc-root'); if (!root) return; const P = S.prof, c = S.club;
    if (!P) root.innerHTML = createPlayerHtml();
    else if (!P.club) root.innerHTML = noClubHtml();
    else if (!c) root.innerHTML = `<div class="pcwrap"><p class="mut">Carregando o clube…</p>${S.msg ? `<p class="pcerr">${h(S.msg)}</p>` : ''}<button class="btn ghost" data-pc="exit">‹ Menu</button></div>`;
    else root.innerHTML = lobbyHtml();
    setTimeout(paint, 0);
    if (S.post && P && c) { const x = S.post; S.post = null; postModal(x); }
  }
  function createPlayerHtml() {
    const k = S.nk || (S.nk = { fn: '', ln: '', pos: 'ATA', num: 9, look: null });
    return `<div class="pcwrap"><div class="pctop"><button class="btn ghost sm" data-pc="exit">‹ Menu</button><b class="pcttl">Crie o seu jogador online</b></div>
      <div class="pccreate"><div class="pcpv">${avC(k.look || { skin: 2, hair: 1, hairC: 1 }, kit(), k.num, 120, true)}<button class="btn" data-pc="nlook">✨ Visual</button></div><div class="stack">
      <div class="grid2"><input id="pc-fn" class="input" maxlength="14" placeholder="Nome" value="${h(k.fn)}"><input id="pc-ln" class="input" maxlength="16" placeholder="Sobrenome" value="${h(k.ln)}"></div>
      <span class="lbl">Posição</span><div class="seg pcseg">${POS.map(p => `<button data-pc="npos" data-v="${p}" aria-pressed="${k.pos === p}">${POSN[p]}</button>`).join('')}</div>
      <label class="lbl">Número</label><input id="pc-num" class="input" type="number" min="1" max="99" value="${k.num}" style="max-width:110px">
      <p class="mut">Você começa com overall perto de 62. Cada partida dá experiência; cada nível dá 3 pontos para melhorar os atributos que você quiser.</p>
      <button class="btn primary" data-pc="ncreate">Criar jogador</button>${S.msg ? `<p class="pcerr">${h(S.msg)}</p>` : ''}</div></div></div>`;
  }
  function noClubHtml() {
    const P = S.prof, k = S.nc || (S.nc = { mode: 'own', name: '', sh: '', c1: '#d71920', c2: '#ffffff', lg: 'BRA1', base: null });
    const lgs = ['BRA1', 'BRA2', 'ENG1', 'ESP1', 'ITA1', 'GER1', 'FRA1', 'POR1', 'ARG1'];
    const real = k.mode === 'real' ? `<div class="seg pcseg">${lgs.map(l => `<button data-pc="nclg" data-v="${l}" aria-pressed="${k.lg === l}">${h(LDEF[l].n)}</button>`).join('')}</div><div class="pcgrid">${LDEF[k.lg].clubs.map(x => `<button class="pcpick" data-pc="ncbase" data-v="${h(x[0])}" aria-pressed="${k.base === x[0]}">${badge({ name: x[0], sh: x[1], c1: x[3], c2: x[4] }, 26)}<b>${h(x[0])}</b></button>`).join('')}</div>` : '';
    const own = k.mode === 'own' ? `<div class="grid2"><input id="pc-cn" class="input" maxlength="24" placeholder="Nome do clube" value="${h(k.name)}"><input id="pc-cs" class="input" maxlength="3" placeholder="Sigla (3 letras)" value="${h(k.sh)}" style="text-transform:uppercase"></div>
      <span class="lbl">Cor principal</span><div class="pckit">${KITC.map(x => `<button data-pc="ncc" data-k="c1" data-v="${x}" style="background:${x}" aria-pressed="${k.c1 === x}"></button>`).join('')}</div><span class="lbl">Cor secundária</span><div class="pckit">${KITC.map(x => `<button data-pc="ncc" data-k="c2" data-v="${x}" style="background:${x}" aria-pressed="${k.c2 === x}"></button>`).join('')}</div>
      <div class="row" style="gap:10px">${badge({ name: k.name || 'Clube', sh: (k.sh || k.name || 'RDX').slice(0, 3).toUpperCase(), c1: k.c1, c2: k.c2 }, 44)}<small class="mut">Começa na Divisão 10. Suba de divisão jogando com os amigos.</small></div>` : '';
    return `<div class="pcwrap"><div class="pctop"><button class="btn ghost sm" data-pc="exit">‹ Menu</button><b class="pcttl">Clube dos amigos</b></div>
      <div class="grid2 pcnc"><div class="card stack"><h3>Criar um clube</h3><div class="seg pcseg"><button data-pc="ncm" data-v="own" aria-pressed="${k.mode === 'own'}">Clube próprio</button><button data-pc="ncm" data-v="real" aria-pressed="${k.mode === 'real'}">Clube real</button></div>${own}${real}<button class="btn primary" data-pc="ncreatec">Criar clube</button></div>
      <div class="card stack"><h3>Entrar num clube</h3><p class="mut">Peça o código de 6 letras para quem criou o clube.</p><input id="pc-code" class="input" maxlength="6" placeholder="CÓDIGO" style="text-transform:uppercase;letter-spacing:.2em;font-weight:800;text-align:center"><button class="btn primary" data-pc="joinc">Entrar</button></div></div>${S.msg ? `<p class="pcerr">${h(S.msg)}</p>` : ''}</div>`;
  }
  function lobbyHtml() {
    const P = S.prof, c = S.club, K = kit(), sq = squad(), L = c.lobby, role = coopRole(), ovr = ovrP(P);
    const lead = L && L.leader && L.leader !== myId && online(c, L.leader) && Date.now() - (L.ts || 0) < 3 * 3600e3 && !(L.in && L.in[myId] && role === 'guest') ? L : null;
    const slots = []; for (let i = 0; i < MAXSQ; i++) { const mid = sq[i]; if (mid) { const m = mid === myId ? memInfo(P) : c.mem[mid]; slots.push(`<div class="pcslot ${mid === myId ? 'me' : ''}">${avC(m.look, K, m.num, i === 0 ? 120 : 92, true)}<div class="pcplate"><b>${h(m.name)}</b><span>${m.pos} · ${m.ovr} · Nv ${m.lvl}</span>${L && L.leader === mid ? '<i>👑 líder</i>' : ''}</div></div>`); }
      else slots.push(`<button class="pcslot empty" data-pc="invite"><span>+</span><small>Convidar</small></button>`); }
    const se = c.se, prog = Math.round(se.gp / SEASON_N * 100), onl = Object.keys(c.mem || {}).filter(id => id !== myId && online(c, id));
    return `<div class="pclobby" style="--k1:${c.c1};--k2:${c.c2}">
      <div class="pchud"><button class="pcme" data-pc="panel" data-v="jog">${avC(P.look, K, null, 40, false)}<div><b>${h(P.fn + ' ' + P.ln)}</b><span class="pclv">Nv ${P.lvl}<i><u style="width:${Math.round(P.xp / xpNeed(P.lvl) * 100)}%"></u></i></span></div>${P.sp ? `<em class="pcsp">+${P.sp}</em>` : ''}</button>
        <div class="pcclubchip" data-pc="panel" data-v="clube">${badge({ name: c.name, sh: c.sh, c1: c.c1, c2: c.c2 }, 34)}<div><b>${h(c.name)}</b><span>${DIVN(c.div)}${c.titles ? ' · 🏆×' + c.titles : ''}</span></div></div>
        <button class="btn ghost sm" data-pc="exit">Sair</button></div>
      <div class="pcstage"><div class="pcfloor"></div><div class="pcslots">${[slots[1], slots[0], slots[2], slots[3]].filter(Boolean).join('')}</div></div>
      <div class="pcnav"><button data-pc="panel" data-v="jog"><i>⚡</i>Jogador${P.sp ? ` <em>${P.sp}</em>` : ''}</button><button data-pc="look"><i>✨</i>Visual</button><button data-pc="panel" data-v="clube"><i>🛡️</i>Clube</button><button data-pc="panel" data-v="squad"><i>👥</i>Squad${onl.length ? ` <em>${onl.length}</em>` : ''}</button></div>
      <div class="pcplay">${lead ? `<div class="pcinv"><b>👥 Squad de ${h((c.mem[lead.leader] || {}).name)}</b><button class="btn primary sm" data-pc="join">Entrar</button></div>` : ''}
        <div class="pcmode"><span class="lbl">Temporada ${se.n} · ${DIVN(c.div)}</span><b>Jogo ${Math.min(se.gp + 1, SEASON_N)}/${SEASON_N} · ${se.pts} pts</b><div class="pcbar"><i style="width:${prog}%"></i><u style="left:${UP_PTS / (SEASON_N * 3) * 100}%"></u></div><small>${se.w}V ${se.d}E ${se.l}D · ${UP_PTS} pts para subir</small></div>
        ${role === 'guest' ? `<div class="pcwait">Aguardando o líder começar…<button class="btn sm ghost" data-pc="leave">Sair do squad</button></div>` : `<button class="pcgo" data-pc="play" ${role === 'host' ? 'data-coopplay="1"' : ''}>JOGAR</button>${role === 'host' ? '<button class="btn sm ghost" data-pc="leave">Fechar squad</button>' : ''}`}</div>
      ${S.msg ? `<p class="pcerr pcfloat">${h(S.msg)}</p>` : ''}
    </div>`;
  }
  function panel(k) {
    const P = S.prof, c = S.club, K = kit();
    if (k === 'jog') {
      const keys = SPACE.filter(x => x !== 'gol' || P.pos === 'GOL'), keyW = W[P.pos] || {};
      modal(`<div class="row" style="justify-content:space-between;align-items:center"><h2 style="margin:0">${h(P.fn + ' ' + P.ln)}</h2><span class="chip acc">OVR ${ovrP(P)}</span></div>
        <div class="pcjog"><div>${avC(P.look, K, P.num, 110, true)}<div class="pcstats"><span><b>${P.st.ap}</b>jogos</span><span><b>${P.st.g}</b>gols</span><span><b>${P.st.a}</b>assist.</span><span><b>${P.st.w}</b>vitórias</span></div><p class="mut">Nível ${P.lvl} · ${P.xp}/${xpNeed(P.lvl)} XP</p></div>
        <div class="stack"><b>Pontos de habilidade: <span class="acc">${P.sp}</span></b><small class="mut">Atributos com ★ pesam mais no overall da sua posição. Acima de 75 custa 2 pontos; acima de 85, 3.</small>
        <div class="pcattrs">${keys.map(x => `<div class="pcat"><span>${ATTRN[x]}${keyW[x] ? ' <i class="acc">★</i>' : ''}</span><b style="color:${attrCol(P.a[x])}">${P.a[x]}</b><button class="btn sm" data-pc="sp" data-v="${x}" ${P.sp < spCost(P.a[x]) || P.a[x] >= 95 ? 'disabled' : ''}>+${spCost(P.a[x]) > 1 ? ' (' + spCost(P.a[x]) + ')' : ''}</button></div>`).join('')}</div></div></div>
        <div class="row" style="margin-top:10px"><button class="btn" data-pc="look">✨ Visual</button><button class="btn" data-pc="ident">✏️ Nome e número</button><button class="btn primary" data-act="close-modal">Pronto</button></div>`);
    } else if (k === 'clube') {
      const ms = Object.entries(c.mem || {}).sort((a, b) => b[1].ovr - a[1].ovr);
      modal(`<div class="row" style="gap:12px;align-items:center">${badge({ name: c.name, sh: c.sh, c1: c.c1, c2: c.c2 }, 48)}<div style="flex:1"><h2 style="margin:0">${h(c.name)}</h2><small class="mut">${DIVN(c.div)} · código <b class="acc" style="letter-spacing:.12em">${h(c.id)}</b>${c.base ? ' · base: ' + h(c.base.name) : ''}</small></div></div>
        <div class="grid2" style="margin-top:10px"><div class="card stack"><span class="lbl">Jogadores (${ms.length}/11)</span>${ms.map(([id, m]) => `<div class="pcrow">${avC(m.look, K, null, 30, false)}<b>${h(m.name)}${id === c.owner ? ' 👑' : ''}<small>${POSN[m.pos]} · Nv ${m.lvl}</small></b><span class="pcdot ${online(c, id) ? 'on' : ''}"></span><span class="v">${m.ovr}</span></div>`).join('')}</div>
        <div class="card stack"><span class="lbl">Últimos jogos</span>${Object.values(c.log || {}).sort((a, b) => b.ts - a.ts).slice(0, 6).map(e => `<p class="pclog ${e.r}"><b>${e.gf} × ${e.ga}</b> ${h(e.opp)} <small>${DIVN(e.div)}</small></p>`).join('') || '<p class="mut">Nenhum jogo ainda.</p>'}
        ${c.hist && c.hist.length ? `<span class="lbl">Temporadas</span>${c.hist.slice(0, 5).map(x => `<p class="pclog"><b>T${x.n}</b> ${DIVN(x.div)} · ${x.pts} pts · ${h(x.res)}</p>`).join('')}` : ''}</div></div>
        <div class="row" style="margin-top:10px"><button class="btn ghost" data-pc="leaveclub">Sair do clube</button><button class="btn primary" data-act="close-modal">Fechar</button></div>`);
    } else if (k === 'squad') {
      const ms = Object.entries(c.mem || {}).filter(([id]) => id !== myId), role = coopRole();
      modal(`<h2>Squad</h2><p class="mut">Até ${MAXSQ} amigos do clube jogam juntos, cada um com o seu jogador. ${role === 'host' ? 'Seu squad está aberto: os amigos online veem o botão Entrar.' : 'Abra o squad e os amigos do clube que estão online recebem o convite.'}</p>
        ${role ? '' : '<button class="btn primary" data-pc="opensq">👥 Abrir squad</button>'}
        <div class="stack" style="margin-top:10px">${ms.map(([id, m]) => `<div class="pcrow">${avC(m.look, kit(), null, 30, false)}<b>${h(m.name)}<small>${POSN[m.pos]} · OVR ${m.ovr}</small></b><span class="pcdot ${online(c, id) ? 'on' : ''}"></span><small>${online(c, id) ? 'online' : 'offline'}</small></div>`).join('') || '<p class="mut">Ninguém no clube ainda. Passe o código <b class="acc">' + h(c.id) + '</b> para os amigos.</p>'}</div>
        <p class="mut" style="margin-top:10px">Código do clube para novos jogadores: <b class="acc" style="letter-spacing:.15em">${h(c.id)}</b></p><div class="row"><button class="btn primary" data-act="close-modal">Fechar</button></div>`);
    }
    setTimeout(paint, 0);
  }
  function postModal(x) {
    const e = x.e, s = x.s, c = S.club;
    modal(`<div class="pcpost ${e.r}"><span class="lbl">${DIVN(e.div)} · Jogo ${e.n}/${SEASON_N}</span><h2>${e.r === 'w' ? 'VITÓRIA' : e.r === 'd' ? 'EMPATE' : 'DERROTA'}</h2><div class="pcscore">${badge({ name: c.name, sh: c.sh, c1: c.c1, c2: c.c2 }, 40)}<b>${e.gf} × ${e.ga}</b><span>${h(e.opp)}</span></div>
      <div class="pcstats"><span><b>${s.g}</b>gols</span><span><b>${s.a}</b>assist.</span>${s.rt ? `<span><b>${s.rt}</b>nota</span>` : ''}<span><b>+${x.xp}</b>XP</span></div>
      ${x.up ? `<p class="pclvup">⬆️ Subiu para o nível ${S.prof.lvl}! +${x.up * 3} pontos de habilidade</p>` : ''}
      ${e.season ? `<p class="pclvup">Fim da temporada: ${e.season.pts} pts · ${h(e.season.res)} ${e.season.nd !== e.season.div ? '→ ' + DIVN(e.season.nd) : ''}</p>` : ''}
      <div class="row" style="justify-content:center;margin-top:10px">${x.up ? '<button class="btn" data-pc="panel" data-v="jog">Usar pontos</button>' : ''}<button class="btn primary" data-act="close-modal">Continuar</button></div></div>`);
  }
  function editLook(after) {
    const P = S.prof || null, k = P ? null : S.nk, lk = Object.assign({}, P ? P.look : (k.look || { skin: 2, hair: 1, hairC: 1 }));
    closeModal(); lookEditor(lk, { kit: kit(), num: P ? P.num : k.num, name: P ? P.fn + ' ' + P.ln : 'Seu jogador', sub: 'Clube dos amigos', done: () => { if (P) { P.look = lk; profSave(); } else k.look = lk; render(); if (after) after(); }, cancel: () => render() });
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-pc]'); if (!b) return; e.preventDefault(); const a = b.dataset.pc, v = b.dataset.v, P = S.prof;
    const grab = () => { const k = S.nk; if (!k) return; const g = id => ($p(id) || {}).value; if (g('#pc-fn') != null) k.fn = g('#pc-fn'); if (g('#pc-ln') != null) k.ln = g('#pc-ln'); if (g('#pc-num') != null) k.num = +g('#pc-num') || 10; };
    const grabC = () => { const k = S.nc; if (!k) return; const g = id => ($p(id) || {}).value; if (g('#pc-cn') != null) k.name = g('#pc-cn'); if (g('#pc-cs') != null) k.sh = g('#pc-cs'); };
    switch (a) {
      case 'exit': if (coopRole() === 'guest') return toast('Saia do squad antes.'); show('s-menu'); break;
      case 'npos': grab(); S.nk.pos = v; render(); break;
      case 'nlook': grab(); editLook(); break;
      case 'ncreate': { grab(); const k = S.nk; if (!k.fn.trim()) { S.msg = 'Digite o nome do jogador.'; return render(); } S.msg = ''; S.prof = newProf({ fn: k.fn.trim().slice(0, 14), ln: k.ln.trim().slice(0, 16), pos: k.pos, num: clamp(k.num | 0, 1, 99), look: k.look }); profSave(); render(); break; }
      case 'ncm': grabC(); S.nc.mode = v; render(); break;
      case 'ncc': grabC(); S.nc[b.dataset.k] = v; render(); break;
      case 'nclg': S.nc.lg = v; S.nc.base = null; render(); break;
      case 'ncbase': S.nc.base = v; render(); break;
      case 'ncreatec': { grabC(); const k = S.nc; if (!DB) { S.msg = 'Sem conexão com a nuvem.'; return render(); }
        if (k.mode === 'real') { const x = k.base && LDEF[k.lg].clubs.find(y => y[0] === k.base); if (!x) { S.msg = 'Escolha um clube.'; return render(); } clubCreate({ name: x[0], sh: x[1], c1: x[3], c2: x[4], base: { lg: k.lg, name: x[0], keepKit: 1 } }); }
        else { if (!k.name.trim()) { S.msg = 'Dê um nome ao clube.'; return render(); } if (k.c1 === k.c2) { S.msg = 'Escolha duas cores diferentes.'; return render(); } clubCreate({ name: k.name.trim(), sh: (k.sh || k.name).trim(), c1: k.c1, c2: k.c2 }); }
        S.msg = ''; break; }
      case 'joinc': { const c = (($p('#pc-code') || {}).value || '').trim().toUpperCase(); if (c.length < 6) { S.msg = 'Digite o código de 6 letras.'; return render(); } if (!DB) { S.msg = 'Sem conexão com a nuvem.'; return render(); } clubJoin(c); break; }
      case 'panel': panel(v); break;
      case 'look': editLook(); break;
      case 'ident': { closeModal(); modal(`<h2>Nome e número</h2><div class="grid2"><input id="pc-fn2" class="input" maxlength="14" value="${h(P.fn)}"><input id="pc-ln2" class="input" maxlength="16" value="${h(P.ln)}"></div><label class="lbl">Número</label><input id="pc-num2" class="input" type="number" min="1" max="99" value="${P.num}" style="max-width:110px"><div class="row" style="margin-top:10px"><button class="btn ghost" data-act="close-modal">Cancelar</button><button class="btn primary" data-pc="identok">Salvar</button></div>`); break; }
      case 'identok': { const fn = ($p('#pc-fn2') || {}).value || ''; if (fn.trim()) P.fn = fn.trim().slice(0, 14); P.ln = (($p('#pc-ln2') || {}).value || '').trim().slice(0, 16); P.num = clamp((+($p('#pc-num2') || {}).value) | 0 || P.num, 1, 99); profSave(); closeModal(); render(); break; }
      case 'sp': { const c2 = spCost(P.a[v]); if (P.sp >= c2 && P.a[v] < 95) { P.sp -= c2; P.a[v]++; profSave(); panel('jog'); render(); } break; }
      case 'invite': case 'opensq': closeModal(); if (!coopRole()) lobbyOpen(); else panel('squad'); break;
      case 'join': lobbyJoin(); break;
      case 'leave': lobbyLeave(); setTimeout(render, 300); break;
      case 'leaveclub': if (b.dataset.sure) { closeModal(); clubLeave(); } else { b.dataset.sure = 1; b.textContent = 'Toque de novo para sair'; } break;
      case 'play': QM_LAST = {}; pcPlay(); if (QM && QM.onl) QM_LAST = QM.onl; break;
    }
  });
  window.PC_BACK = () => open();
  /* ---------- menu: um só botão Online ---------- */
  function menu() {
    const g = $p('#s-menu .tilegrid3'); if (!g || $p('#pc-tile')) return;
    const b = document.createElement('button'); b.className = 'tile'; b.id = 'pc-tile'; b.addEventListener('click', open);
    b.innerHTML = '<i data-ico="crown"></i><span><b>Online</b><small>Clube dos amigos · squad ao vivo</small></span>'; g.insertBefore(b, g.firstChild);
    const hide = () => { const c = $p('#coop-tile'); if (c) c.style.display = 'none'; }; hide(); setTimeout(hide, 0); try { paintIcons(); } catch (e) { }
  }
  menu();
  return { S, open, render, get DB() { return DB; }, _test: { myId: () => myId, end: pcEnd, setLast: o => { QM_LAST = o; } } };
})();
