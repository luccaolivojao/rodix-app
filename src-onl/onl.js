/* ===== Liga online com amigos (Edição Creators): anfitrião guarda o mundo, até 8 amigos jogam a mesma liga ===== */
const ONL = (function () {
  /* Firebase (liga na nuvem). Preencher com o firebaseConfig do projeto. Sem config: modo anfitrião (PeerJS). */
  const FBC = (typeof window !== 'undefined' && window.RODIX_FB) || null;
  const FBV = '10.12.2';
  const LSW = 'rodix_onl_w', LSID = 'rodix_onl_id', LSNAME = 'rodix_onl_name', MAXM = 8;
  const LGS = ['BRA1', 'BRA2', 'ENG1', 'ESP1', 'ITA1', 'GER1', 'FRA1', 'POR1', 'ARG1'];
  const S = { role: null, code: '', peer: null, links: [], up: null, v: null, tab: 'rod', mkt: { pos: '', q: '' }, live: null, msg: '', chatOpen: false, test: false };
  let W = null;
  const $o = s => document.querySelector(s);
  const myId = (() => { try { let v = localStorage.getItem(LSID); if (!v) { v = 'm' + Math.random().toString(36).slice(2, 10); localStorage.setItem(LSID, v); } return v; } catch (e) { return 'm' + Math.random().toString(36).slice(2, 10); } })();
  const myName = () => { try { return localStorage.getItem(LSNAME) || ''; } catch (e) { return ''; } };
  const h = s => esc(String(s == null ? '' : s));
  const nm = p => p ? (p.fn ? p.fn[0] + '. ' : '') + (p.ln || '') : '?';

  /* ---------- mundo (anfitrião) ---------- */
  function withW(fn) { const sv = G; G = W; strCache.key = ''; try { return fn(); } finally { G = sv; strCache.key = ''; } }
  const KEY = c => LSW + '_' + c;
  function wSave() { if (!W) return; W.ver = (W.ver || 0) + 1; W.ts = Date.now(); if (S.test) { (S.copies = S.copies || {})[W.code] = JSON.parse(JSON.stringify(W)); return; } try { localStorage.setItem(KEY(W.code), JSON.stringify(W)); } catch (e) { console.warn('onl save', e); } }
  function wStore(w) { if (S.test) { (S.copies = S.copies || {})[w.code] = w; return; } try { localStorage.setItem(KEY(w.code), JSON.stringify(w)); } catch (e) { console.warn('onl copy', e); } }
  function wLoad(code) { if (S.test) return S.copies && S.copies[code] ? JSON.parse(JSON.stringify(S.copies[code])) : null; try { const s = localStorage.getItem(KEY(code)); return s ? JSON.parse(s) : null; } catch (e) { return null; } }
  function wList() { const out = []; if (S.test) return Object.values(S.copies || {}); try { const old = localStorage.getItem(LSW); if (old) { const w = JSON.parse(old); localStorage.setItem(KEY(w.code), old); localStorage.removeItem(LSW); }
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith(LSW + '_')) { try { const w = JSON.parse(localStorage.getItem(k)); if (w && w.mem && w.mem[myId]) out.push(w); } catch (e) { } } } } catch (e) { } return out.sort((a, b) => (b.ts || 0) - (a.ts || 0)); }
  /* cópia completa da liga para os aparelhos dos amigos (em pedaços, para caber no canal) */
  function sendFull(l, w) { w = w || W; if (!w) return; if (w === W) W.ts = Date.now(); const js = JSON.stringify(w), n = Math.ceil(js.length / 48000), id = 'w' + w.ver + Math.random().toString(36).slice(2, 6); for (let i = 0; i < n; i++) l.send({ t: 'wpart', id, i, n, d: js.slice(i * 48000, (i + 1) * 48000) }); }
  function sendFullAll() { S.links.forEach(l => { if (l.id) try { sendFull(l); } catch (e) { } }); }
  const PARTS = {};
  function gotPart(m, done) { const P = PARTS[m.id] || (PARTS[m.id] = []); P[m.i] = m.d; if (P.filter(x => x != null).length === m.n) { delete PARTS[m.id]; try { done(JSON.parse(P.join(''))); } catch (e) { console.warn('onl part', e); } } }
  function wNew(lg) {
    const sv = G; let NW;
    try {
      newWorld(); NW = G; const keep = new Set(NW.leagues[lg].clubs);
      for (const id in NW.clubs) if (!keep.has(id)) delete NW.clubs[id];
      for (const id in NW.players) { const p = NW.players[id]; if (!keep.has(p.club)) delete NW.players[id]; }
      NW.leagues = { [lg]: NW.leagues[lg] }; NW.comps = null; NW.cups = null;
    } finally { G = sv; strCache.key = ''; }
    W = Object.assign(NW, { onl: 1, lg, code: S.code, host: myId, owner: myId, round: 0, mem: {}, ctl: {}, onews: [], ooff: [], ochat: [], hall: [], last: null, nOff: 1 });
    W.mem[myId] = memNew(myId, myName() || 'Anfitrião');
    wSave();
  }
  function memNew(id, name) { return { id, name: (name || 'Amigo').slice(0, 18), kind: null, pid: null, cid: null, ready: false, on: true, form: '4-3-3', tac: 'bal', sel: [], out: [], cash: 0, conf: 60, focus: 'fin', list: false, titles: 0, hist: [], lastR: null }; }
  const L = () => W.leagues[W.lg];
  function onews(t, cls) { W.onews.unshift({ t, c: cls || '', s: W.season, r: W.round }); W.onews = W.onews.slice(0, 60); }
  function sys(t) { W.ochat.push({ f: '', t, ts: Date.now() }); W.ochat = W.ochat.slice(-60); }
  function xiFor(cid) {
    const ow = W.ctl[cid], m = ow && W.mem[ow];
    if (m) { m.sel = onlAuto(cid, m); return m.sel.map(pl).filter(Boolean); }
    const xi = pickXI(cid);
    club(cid).sq.map(pl).filter(p => p && p.om && p.inj === 0 && !xi.includes(p)).forEach(p => {
      const same = xi.filter(q => !q.om && (q.pos === p.pos || posNear(q.pos, p.pos)) && (q.pos === 'GOL') === (p.pos === 'GOL')).sort((a, b) => a.ovr - b.ovr)[0];
      if (same && (p.ovr >= same.ovr - 3 || (p.bench || 0) >= 2 && rnd() < .55)) xi[xi.indexOf(same)] = p;
    });
    return xi;
  }
  function onlAuto(cid, m) {
    const slots = mgSlots(m.form), c = club(cid), out = new Set(m.out || []), used = new Set(), res = [];
    const ok = p => p && p.club === cid && p.inj === 0 && !out.has(p.id), pool = c.sq.map(pl).filter(ok).sort((a, b) => b.ovr - a.ovr);
    (m.sel || []).forEach((id, i) => { const p = pl(id); if (i < slots.length && ok(p) && !used.has(id)) { res[i] = id; used.add(id); } });
    const fill = t => slots.forEach((pos, i) => { if (res[i]) return; const p = pool.find(q => !used.has(q.id) && t(q, pos)); if (p) { used.add(p.id); res[i] = p.id; } });
    fill((q, pos) => q.pos === pos); for (let r = 0; r < 3; r++) fill((q, pos) => (POS_NEAR[pos] || [])[r] === q.pos); fill((q, pos) => (pos === 'GOL') === (q.pos === 'GOL')); fill(() => true);
    return slots.map((_, i) => res[i] || null).filter(Boolean).length ? slots.map((_, i) => res[i] || null) : [];
  }
  function fxRatesO(f) {
    const xh = f._x[0].map(pl).filter(Boolean), xa = f._x[1].map(pl).filter(Boolean), sh = xiStr(xh) + 2.2, sa = xiStr(xa);
    let lh = clamp(1.4 * Math.exp((sh - sa) / 16), 0.15, 4.5), la = clamp(1.12 * Math.exp((sa - sh) / 16), 0.15, 4.5);
    const th = W.ctl[f.h] && MG_TAC[W.mem[W.ctl[f.h]].tac], ta = W.ctl[f.a] && MG_TAC[W.mem[W.ctl[f.a]].tac];
    if (th) { lh *= th.a; la *= th.d; } if (ta) { la *= ta.a; lh *= ta.d; }
    return { xh, xa, lh, la };
  }
  const minsIn = (n, a, b) => Array.from({ length: n }, () => ri(a, b)).sort((x, y) => x - y);
  const fkey = (h, a) => h + '-' + a;
  function fixEv(F, f, R) { const xi = [R.xh, R.xa]; return F.ev.map(e => { const side = xi[e.sd], ok = id => id && W.players[id] && W.players[id].club === (e.sd ? f.a : f.h); let s2 = ok(e.s) ? e.s : null, a2 = ok(e.a) && e.a !== s2 ? e.a : null; if (!s2) { const g = simGoals(side, 1)[0]; s2 = g.s; a2 = g.a; } return { m: e.m, sd: e.sd, s: s2, a: a2, j: 1 }; }); }
  function prepFx(f) {
    f._x = [xiFor(f.h).map(p => p.id), xiFor(f.a).map(p => p.id)]; const R = fxRatesO(f);
    const F = W.played && W.played.r === W.round && W.played.map[fkey(f.h, f.a)];
    if (F) { const ev = fixEv(F, f, R); f._F = { ev, rt: F.rt, pid: F.pid, by: F.by }; f._h1 = ev.filter(e => e.m <= 45); return; }
    const g = [poisson(R.lh * .5), poisson(R.la * .5)], s1 = [simGoals(R.xh, g[0]), simGoals(R.xa, g[1])], m1 = [minsIn(g[0], 2, 45), minsIn(g[1], 2, 45)];
    f._h1 = s1.map((gs, sd) => gs.map((x, i) => ({ m: m1[sd][i], sd, s: x.s, a: x.a }))).flat().sort((a, b) => a.m - b.m);
  }
  function finFx(f) {
    const R = fxRatesO(f), g2 = [poisson(R.lh * .5), poisson(R.la * .5)], m2 = [minsIn(g2[0], 46, 93), minsIn(g2[1], 46, 93)];
    const e2 = f._F ? f._F.ev.filter(e => e.m > 45) : [simGoals(R.xh, g2[0]), simGoals(R.xa, g2[1])].map((gs, sd) => gs.map((x, i) => ({ m: m2[sd][i], sd, s: x.s, a: x.a }))).flat();
    f.ev = f._h1.concat(e2).sort((a, b) => a.m - b.m); f.hg = f.ev.filter(e => e.sd === 0).length; f.ag = f.ev.filter(e => e.sd === 1).length;
    const r0 = new Map(); R.xh.concat(R.xa).forEach(p => r0.set(p.id, p.s.r));
    const gl = sd => f.ev.filter(e => e.sd === sd).map(e => ({ s: e.s, a: e.a }));
    creditXI(R.xh, f.hg, f.ag, gl(0)); creditXI(R.xa, f.ag, f.hg, gl(1));
    if (f._F && f._F.pid && f._F.rt && r0.has(f._F.pid)) { const p = W.players[f._F.pid]; p.s.r = r0.get(p.id) + clamp(f._F.rt, 3, 10); }
    f.lu = f._x; f.rt = {}; f.ra = {}; r0.forEach((v, id) => { const d = Math.round((W.players[id].s.r - v) * 10) / 10; f.ra[id] = d; if (W.players[id].om) f.rt[id] = d; });
    if (f._F) f.jog = f._F.by; delete f._x; delete f._h1; delete f._F; return f;
  }
  function simFx(f) { prepFx(f); return finFx(f); }
  function trainWeek(m) {
    const p = W.players[m.pid]; if (!p || !p.a) return;
    const T = TRAIN[m.focus] || TRAIN.fin, room = Math.max(0, (p.pot || 90) - p.ovr), sp = p.age <= 21 ? 1 : p.age <= 25 ? .75 : p.age <= 29 ? .45 : .2;
    T.k.forEach(k => { if (p.a[k] < 99 && rnd() < (.45 + room / 80) * sp) p.a[k] = Math.min(99, p.a[k] + 1); });
    p.ovr = clamp(ovrOf(p.a, p.pos), 30, p.pot || 95);
  }
  function aiOffersFor(m) {
    const p = W.players[m.pid]; if (!p) return; const ap = p.s.ap, avg = ap ? p.s.r / ap : 6.5;
    if (!(m.list || (ap >= 4 && avg >= 7.1 && rnd() < .3))) return; if (rnd() > (m.list ? .45 : .5)) return;
    const cands = Object.values(W.clubs).filter(c => c.id !== p.club && !W.ctl[c.id] && clubAvg(c.id) <= p.ovr + 4 && clubAvg(c.id) >= p.ovr - 8);
    if (!cands.length) return; const c = pick(cands);
    W.ooff.push({ id: 'o' + (W.nOff++), k: 'ai', to: m.id, pid: p.id, cid: c.id, fee: valueOf(p), rd: W.round });
    onews(c.name + ' fez proposta por ' + fullName(p) + '.');
  }
  function roundA() {
    const rd = L().rounds[W.round]; if (!rd) return null;
    withW(() => { Object.values(W.mem).forEach(m => { if (m.kind === 'pl') trainWeek(m); }); Object.values(W.players).forEach(p => { if (p.inj > 0) p.inj--; }); rd.forEach(prepFx); });
    return rd;
  }
  function simRound() { if (roundA()) roundB(); }
  function roundB() {
    const rd = L().rounds[W.round]; if (!rd) return;
    withW(() => {
      rd.forEach(finFx);
      const rep = {};
      Object.values(W.mem).forEach(m => {
        if (m.kind === 'pl' && m.pid) {
          const p = W.players[m.pid], f = rd.find(x => x.h === p.club || x.a === p.club); if (!f) return;
          const sd = f.h === p.club ? 0 : 1, st = f.lu[sd].includes(p.id), g = f.ev.filter(e => e.s === p.id).length, a = f.ev.filter(e => e.a === p.id).length;
          rep[m.id] = { k: 'pl', f: [f.h, f.a, f.hg, f.ag], st, r: f.rt[p.id] || null, g, a };
          if (!st) { p.bench = (p.bench || 0) + 1; if (p.bench === 3) { const cm = W.ctl[p.club] && W.mem[W.ctl[p.club]]; sys('😤 ' + m.name + ' está há 3 rodadas no banco' + (cm ? ' e cobra ' + cm.name + '.' : '.')); onews(fullName(p) + ' está insatisfeito com a falta de minutos.', 'bad'); } } else p.bench = 0;
          if (g >= 2) sys('⚽ ' + m.name + ' marcou ' + g + ' gols!'); else if (g === 1) sys('⚽ ' + m.name + ' marcou.');
          if (st && rnd() < .025) { p.inj = ri(1, 3); rep[m.id].inj = p.inj; onews(fullName(p) + ' se machucou (' + p.inj + ' rodada' + (p.inj > 1 ? 's' : '') + ').', 'bad'); }
          aiOffersFor(m);
        } else if (m.kind === 'mg' && m.cid) {
          const f = rd.find(x => x.h === m.cid || x.a === m.cid); if (!f) return; const me = f.h === m.cid ? 0 : 1, gf = me ? f.ag : f.hg, ga = me ? f.hg : f.ag;
          const opp = me ? f.h : f.a, exp = clamp((clubAvg(m.cid) - clubAvg(opp)) / 4, -3, 3), res = gf > ga ? 1 : gf < ga ? -1 : 0;
          const dc = Math.round(res === 1 ? 4 - exp * .6 : res === 0 ? -exp * .8 : -5 - exp * .6);
          const c = W.clubs[m.cid], inc = Math.round((40000 + c.rep * 9000) * (res === 1 ? 1.3 : 1) / 1000) * 1000;
          m.cash += inc; m.conf = clamp(m.conf + dc, 0, 100);
          rep[m.id] = { k: 'mg', f: [f.h, f.a, f.hg, f.ag], dc, inc, conf: m.conf };
          if (m.conf <= 0) { onews(m.name + ' foi demitido do ' + c.name + '.', 'bad'); sys('🚪 ' + m.name + ' foi demitido do ' + c.name + '.'); delete W.ctl[m.cid]; m.fired = c.rep; m.cid = null; m.conf = 50; rep[m.id].fired = 1; }
        }
      });
      const fr = rd.filter(f => W.ctl[f.h] && W.ctl[f.a]);
      fr.forEach(f => { const a = W.mem[W.ctl[f.h]], b = W.mem[W.ctl[f.a]]; onews(`Clássico dos amigos: ${club(f.h).name} ${f.hg} × ${f.ag} ${club(f.a).name} (${a.name} × ${b.name}).`, 'good'); });
      const best = rd.map(f => Object.entries(f.ra || {})).flat().map(([id, r]) => [id, r]).sort((a, b) => b[1] - a[1]);
      const pickPos = (ps, n) => best.filter(([id]) => ps.includes(W.players[id].pos)).slice(0, n);
      const xi = [].concat(pickPos(['GOL'], 1), pickPos(['ZAG', 'LAT'], 4), pickPos(['VOL', 'MEI'], 3), pickPos(['PON', 'ATA'], 3));
      if (best[0]) { const cp = W.players[best[0][0]]; if (cp.om && W.mem[cp.om]) sys('🌟 ' + W.mem[cp.om].name + ' foi o craque da rodada (' + best[0][1].toFixed(1) + ')!'); }
      W.last = { r: W.round, rep, best: { cr: best[0] || null, xi } }; W.lastFx = rd.map(f => ({ h: f.h, a: f.a, hg: f.hg, ag: f.ag, ev: f.ev || [], jog: f.jog || null })); W.played = null; W.coop = null; W.round++;
      Object.values(W.mem).forEach(m => { m.ready = false; });
      if (W.round >= L().rounds.length) seasonEnd();
    });
    wSave();
  }
  function seasonEnd() {
    const T = table(W.lg), champ = T[0].c, ps = Object.values(W.players).filter(p => p.club);
    const top = ps.slice().sort((a, b) => b.s.g - a.s.g)[0];
    const memPl = Object.values(W.mem).filter(m => m.kind === 'pl' && W.players[m.pid] && W.players[m.pid].s.ap >= 5).map(m => ({ m, avg: W.players[m.pid].s.r / W.players[m.pid].s.ap })).sort((a, b) => b.avg - a.avg)[0];
    const memMg = Object.values(W.mem).filter(m => m.kind === 'mg' && m.cid).map(m => ({ m, pos: T.findIndex(r => r.c === m.cid) + 1 })).sort((a, b) => a.pos - b.pos)[0];
    const hof = { s: W.season, champ: club(champ).name, top: top ? fullName(top) + ' (' + top.s.g + ')' : '-', bp: memPl ? memPl.m.name + ' (' + memPl.avg.toFixed(2) + ')' : '-', bm: memMg ? memMg.m.name + ' (' + memMg.pos + 'º)' : '-' };
    W.hall.unshift(hof);
    Object.values(W.mem).forEach(m => {
      const cid = m.kind === 'pl' && m.pid ? W.players[m.pid].club : m.cid; if (cid === champ) { m.titles++; sys('🏆 ' + m.name + ' é campeão com o ' + club(champ).name + '!'); }
      const p = m.pid && W.players[m.pid];
      m.hist.unshift({ s: W.season, c: cid ? club(cid).name : '-', pos: cid ? T.findIndex(r => r.c === cid) + 1 : 0, ap: p ? p.s.ap : 0, g: p ? p.s.g : 0, a: p ? p.s.a : 0, r: p && p.s.ap ? +(p.s.r / p.s.ap).toFixed(2) : 0 });
    });
    onews(`Fim da temporada ${W.season}: ${hof.champ} campeão. Artilheiro: ${hof.top}.`, 'good');
    W.season++; W.round = 0;
    for (const id in W.players) {
      const p = W.players[id]; p.age++; p.s = { ap: 0, g: 0, a: 0, r: 0 }; p.bench = 0;
      if (p.om) continue;
      if (p.age <= 23) p.ovr = Math.min(p.pot || p.ovr, p.ovr + ri(0, 4)); else if (p.age >= 31) p.ovr = Math.max(40, p.ovr - ri(0, 3));
      if (p.age >= 36 && rnd() < .6) { const c = W.clubs[p.club]; if (c) c.sq = c.sq.filter(x => x !== id); delete W.players[id]; }
    }
    for (const id in W.clubs) fillSquad(W.clubs[id], true);
    makeFixtures(W.lg); W.ooff = [];
  }
  /* ---------- ações (anfitrião) ---------- */
  function act(mid, a) {
    if (!W) return; const m = W.mem[mid];
    if (a.t === 'hi') { if (!m) { if (Object.keys(W.mem).length >= MAXM) return 'full'; W.mem[mid] = memNew(mid, a.name); sys('👋 ' + (a.name || 'Amigo') + ' entrou na liga.'); } else { m.on = true; if (a.name) m.name = a.name.slice(0, 18); } return wSave(); }
    if (!m) return;
    withW(() => {
      switch (a.t) {
        case 'pick': {
          if (m.kind) break; const c = W.clubs[a.cid]; if (!c) break;
          if (a.kind === 'mg') { if (W.ctl[c.id]) break; m.kind = 'mg'; m.cid = c.id; W.ctl[c.id] = mid; m.cash = Math.round((2e6 + c.rep * c.rep * 900) / 1e5) * 1e5; m.conf = 60; sys('📋 ' + m.name + ' é o novo técnico do ' + c.name + '.'); }
          else { const pos = POS.includes(a.pos) ? a.pos : 'ATA', n = W.nextP + 7000, nat = c.co || 'BRA'; const ov = 63; const p = newPlayer({ fn: (a.fn || m.name).slice(0, 14), ln: (a.ln || '').slice(0, 16), nat, age: 18, pos, ovr: ov, pot: 90, club: null, om: mid, num: pos === 'GOL' ? 1 : (+a.num || 9) });
            p.a = genAttrs(ov, pos, n); p.ovr = clamp(ovrOf(p.a, pos), 58, 66); moveClub(p, c.id); m.kind = 'pl'; m.pid = p.id; m.focus = pos === 'GOL' ? 'gk' : pos === 'ZAG' || pos === 'LAT' || pos === 'VOL' ? 'def' : pos === 'MEI' ? 'pas' : 'fin'; sys('⭐ ' + m.name + ' estreia como ' + POSN[pos].toLowerCase() + ' do ' + c.name + '.'); }
          break; }
        case 'newclub': { if (m.kind !== 'mg' || m.cid) break; const c = W.clubs[a.cid]; if (!c || W.ctl[c.id] || (m.fired && c.rep > m.fired)) break; m.cid = c.id; W.ctl[c.id] = mid; m.conf = 55; m.sel = []; sys('📋 ' + m.name + ' assumiu o ' + c.name + '.'); break; }
        case 'ready': m.ready = !!a.v; break;
        case 'coop': { const cid = m.kind === 'pl' ? (W.players[m.pid] || {}).club : m.cid; if (a.code && /^[A-Z]{4}$/.test(a.code)) { W.coop = { r: W.round, by: mid, code: a.code, cid, ts: Date.now() }; sys('👥 ' + m.name + ' abriu uma partida para jogar junto. Quem é do ' + club(cid).name + ' pode entrar!'); } else if (W.coop && W.coop.by === mid) W.coop = null; break; }
        case 'custom': {
          const okHex = x => typeof x === 'string' && /^#[0-9a-f]{6}$/i.test(x), lk = {}; if (a.look && typeof a.look === 'object') for (const k in a.look) { const n = +a.look[k]; if (/^[a-zA-Z]{2,6}$/.test(k) && Number.isFinite(n) && n >= 0 && n < 40) lk[k] = Math.floor(n); }
          if (a.nick && String(a.nick).trim()) m.name = String(a.nick).trim().slice(0, 18);
          if (m.kind === 'pl' && W.players[m.pid]) { const p = W.players[m.pid]; p.look = lk; if (a.fn && String(a.fn).trim()) p.fn = String(a.fn).trim().slice(0, 14); p.ln = String(a.ln || '').trim().slice(0, 16); const n = Math.round(+a.num); if (n >= 1 && n <= 99) p.num = n; }
          else { m.look = lk; if (m.kind === 'mg' && m.cid && a.kit && okHex(a.kit.c1) && okHex(a.kit.c2) && a.kit.c1.toLowerCase() !== a.kit.c2.toLowerCase()) { const c = W.clubs[m.cid]; c.c1 = a.kit.c1; c.c2 = a.kit.c2; delete c.pk; } }
          break; }
        case 'played': { if (S.ht || a.r !== W.round) { m.err = 'A rodada já tinha sido jogada: o resultado não valeu.'; break; } const f = (L().rounds[W.round] || []).find(x => x.h === a.h && x.a === a.a); if (!f) break;
          const mc = m.kind === 'pl' ? (W.players[m.pid] || {}).club : m.cid; if (mc !== f.h && mc !== f.a) break;
          if (!W.played || W.played.r !== W.round) W.played = { r: W.round, map: {} }; const k = fkey(f.h, f.a); if (W.played.map[k]) { m.err = W.mem[W.played.map[k].by].name + ' já jogou esta partida antes.'; break; }
          const ev = (Array.isArray(a.ev) ? a.ev : []).slice(0, 20).map(e => ({ m: clamp(+e.m || 45, 1, 93), sd: e.sd ? 1 : 0, s: e.s || null, a: e.a || null }));
          W.played.map[k] = { by: mid, hg: ev.filter(e => !e.sd).length, ag: ev.filter(e => e.sd).length, ev, rt: m.kind === 'pl' && a.pid === m.pid ? clamp(+a.rt || 0, 0, 10) || null : null, pid: m.kind === 'pl' ? m.pid : null };
          m.ready = true; sys('🎮 ' + m.name + ' jogou a partida: ' + club(f.h).name + ' ' + W.played.map[k].hg + ' × ' + W.played.map[k].ag + ' ' + club(f.a).name + '. Vale para a rodada!'); break; }
        case 'ht': if (S.ht && S.ht.need.has(mid) && MG_TAC[a.tac]) { m.tac = a.tac; S.ht.got.add(mid); if (a.tac !== 'keep') sys('🗣️ ' + m.name + ' mudou para ' + MG_TAC[a.tac].n.toLowerCase() + ' no intervalo.'); if ([...S.ht.need].every(x => S.ht.got.has(x)) && Date.now() - S.ht.t0 > HT_ANIM()) setTimeout(hostFinish, 300); } break;
        case 'kick': if (mid === (W.owner || W.host) && a.id !== mid && W.mem[a.id] && !(S.role === 'cloud' ? onlineIds().has(a.id) : W.mem[a.id].on)) { const k = W.mem[a.id]; if (k.cid) delete W.ctl[k.cid]; if (k.pid && W.players[k.pid]) delete W.players[k.pid].om; sys('🚪 ' + k.name + ' foi removido da liga.'); delete W.mem[a.id]; } break;
        case 'focus': if (TRAIN[a.k]) m.focus = a.k; break;
        case 'list': m.list = !!a.v; if (m.list) onews(m.name + ' pediu para ser negociado.'); break;
        case 'tac': if (MG_FORMS[a.form]) { if (m.form !== a.form) m.sel = []; m.form = a.form; } if (MG_TAC[a.tac]) m.tac = a.tac; break;
        case 'pin': { if (m.kind !== 'mg' || !m.cid) break; const p = pl(a.pid); if (!p || p.club !== m.cid) break; m.out = (m.out || []).filter(x => W.players[x] && W.players[x].club === m.cid);
          const cur = onlAuto(m.cid, m);
          if (cur.includes(p.id)) { m.out.push(p.id); m.sel = cur.map(x => x === p.id ? null : x); m.sel = onlAuto(m.cid, m); }
          else { m.out = m.out.filter(x => x !== p.id); const slots = mgSlots(m.form); let best = -1, bo = 999; slots.forEach((s2, k) => { const q = pl(cur[k]); const sc = s2 === p.pos ? 0 : posNear(s2, p.pos) ? 100 : 1000; if (q && (s2 === 'GOL') === (p.pos === 'GOL') && sc + q.ovr < bo) { bo = sc + q.ovr; best = k; } }); if (best >= 0) { const sel = cur.slice(); sel[best] = p.id; m.sel = sel; m.sel = onlAuto(m.cid, m); } }
          break; }
        case 'bid': {
          if (m.kind !== 'mg' || !m.cid) break; const p = pl(a.pid); if (!p || !p.club || p.club === m.cid) break; const fee = Math.round(+a.fee || 0);
          if (fee > m.cash) { m.err = 'Caixa insuficiente.'; break; } if (club(m.cid).sq.length >= 32) { m.err = 'Elenco cheio (32).'; break; }
          const own = W.ctl[p.club];
          if (own) { W.ooff.push({ id: 'o' + (W.nOff++), k: 'club', from: mid, to: own, pid: p.id, cid: m.cid, fee, rd: W.round }); sys('📨 ' + m.name + ' fez proposta a ' + W.mem[own].name + ' por ' + fullName(p) + ' (' + money(fee) + ').'); }
          else if (fee >= valueOf(p) * (1.05 + hash(p.n * 3 + W.round) * .3)) clubAgreed({ from: mid, pid: p.id, cid: m.cid, fee });
          else { m.err = club(p.club).name + ' recusou ' + money(fee) + ' por ' + fullName(p) + '.'; }
          break; }
        case 'resp': {
          const o = W.ooff.find(x => x.id === a.oid && x.to === mid); if (!o) break; W.ooff = W.ooff.filter(x => x !== o);
          if (!a.ok) { if (o.from && W.mem[o.from]) W.mem[o.from].err = m.name + ' recusou a proposta por ' + fullName(pl(o.pid)) + '.'; break; }
          if (o.k === 'club') clubAgreed(o);
          else if (o.k === 'pl' || o.k === 'ai') doMove(o);
          break; }
        case 'resign': if (m.kind === 'mg' && m.cid) { sys('🚪 ' + m.name + ' deixou o ' + club(m.cid).name + '.'); delete W.ctl[m.cid]; m.cid = null; m.fired = null; } break;
        case 'chat': { const t = String(a.x || '').slice(0, 140).trim(); if (t) { W.ochat.push({ f: mid, t, ts: Date.now() }); W.ochat = W.ochat.slice(-60); } break; }
      }
    });
    wSave();
  }
  function clubAgreed(o) {
    const p = W.players[o.pid];
    if (p.om && W.mem[p.om]) { W.ooff.push({ id: 'o' + (W.nOff++), k: 'pl', from: o.from, to: p.om, pid: p.id, cid: o.cid, fee: o.fee, rd: W.round }); sys('🤝 Clube aceitou. Agora ' + W.mem[p.om].name + ' decide se vai para o ' + club(o.cid).name + '.'); return; }
    doMove(o);
  }
  function doMove(o) {
    const p = W.players[o.pid], buyer = o.from && W.mem[o.from], seller = W.ctl[p.club] && W.mem[W.ctl[p.club]], fee = o.fee || 0, to = club(o.cid);
    if (!to || p.club === o.cid) return; if (buyer) { if (buyer.cash < fee) { buyer.err = 'Caixa insuficiente para fechar.'; return; } buyer.cash -= fee; }
    if (seller) seller.cash += fee; const from = club(p.club);
    if (seller && seller.sel) seller.sel = seller.sel.map(x => x === p.id ? null : x);
    moveClub(p, o.cid); p.bench = 0; if (p.om && W.mem[p.om]) W.mem[p.om].list = false;
    onews(`${fullName(p)} trocou o ${from ? from.name : '?'} pelo ${to.name} (${money(fee)}).`, 'good'); sys('✍️ ' + fullName(p) + ' é do ' + to.name + '!');
  }

  /* ===================== liga na nuvem (Firebase Realtime Database) ===================== */
  const cloudOn = () => !!(FBC || window.__FBMOCK);
  const enc = w => LZString.compressToUTF16(JSON.stringify(w)), dec = z => { if (!z) return null; try { return JSON.parse(LZString.decompressFromUTF16(z)); } catch (e) { return null; } };
  let DB = null;
  function loadJs(src) { return new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = src; sc.onload = ok; sc.onerror = () => no(new Error('load ' + src)); document.head.appendChild(sc); }); }
  async function dbInit() {
    if (DB) return DB;
    if (window.__FBMOCK) { DB = mockDB(window.__FBMOCK); return DB; }
    const base = 'https://www.gstatic.com/firebasejs/' + FBV + '/';
    if (typeof firebase === 'undefined') { await loadJs(base + 'firebase-app-compat.js'); await loadJs(base + 'firebase-auth-compat.js'); await loadJs(base + 'firebase-database-compat.js'); }
    if (!firebase.apps.length) firebase.initializeApp(FBC);
    if (!firebase.auth().currentUser) await firebase.auth().signInAnonymously();
    const db = firebase.database(), R = p => db.ref(p);
    DB = {
      get: async p => (await R(p).get()).val(),
      set: (p, v) => R(p).set(v),
      push: (p, v) => R(p).push(v),
      on: (p, cb, last) => { const q = last ? R(p).limitToLast(last) : R(p); const hnd = q.on('value', sn => cb(sn.val())); return () => q.off('value', hnd); },
      txn: async (p, fn) => { const r = await R(p).transaction(fn, undefined, false); return { ok: r.committed, val: r.snapshot.val() }; },
      presence: p => { R(p).onDisconnect().remove(); return R(p).set(Date.now()); },
    };
    return DB;
  }
  function mockDB(url) {
    const call = (op, b) => fetch(url + '/' + op, { method: 'POST', body: JSON.stringify(b) }).then(r => r.json());
    return {
      get: p => call('get', { p }).then(r => r.val),
      set: (p, v) => call('set', { p, v }), push: (p, v) => call('push', { p, v }),
      on: (p, cb, last) => { let k = '@', stop = false; const tick = async () => { if (stop) return; try { const r = await call('get', { p, last }); const j = JSON.stringify(r.val); if (j !== k) { k = j; cb(r.val); } } catch (e) { } setTimeout(tick, 200); }; tick(); return () => { stop = true; }; },
      txn: async (p, fn) => { for (let i = 0; i < 12; i++) { const r = await call('get', { p, ver: 1 }); const nv = fn(r.val); if (nv === undefined) return { ok: false, val: r.val }; const c = await call('cas', { p, v: nv, ver: r.ver }); if (c.ok) return { ok: true, val: nv }; } return { ok: false }; },
      presence: p => call('set', { p, v: Date.now() }),
    };
  }
  const CP = k => 'ligas/' + S.code + (k ? '/' + k : '');
  const BLOCK_IN_ROUND = new Set(['custom', 'ready', 'pick', 'newclub', 'focus', 'list', 'tac', 'pin', 'bid', 'resp', 'resign', 'played', 'kick', 'multi']);
  function onlineIds() { const on = S.pres || {}, now = Date.now(); return new Set(Object.keys(on).filter(k => now - (+on[k] || 0) < 120000)); }
  function cloudApplyPresence() { if (!W) return; const on = onlineIds(); Object.values(W.mem).forEach(m => { m.on = on.has(m.id) || m.id === myId; }); }
  function cloudGotW(z) {
    const w = dec(z); if (!w) { if (S.cwait) { S.msg = 'Liga não encontrada. Confira o código.'; render(); } return; }
    S.cwait = false; W = w; wStore(JSON.parse(JSON.stringify(w))); cloudApplyPresence(); recvState(snap());
    if (!W.mem[myId] && !S.joining) { S.joining = true; cloudAct({ t: 'hi', name: myName() }).then(() => { S.joining = false; }); }
  }
  async function cloudOpen(code, create) {
    netReset(); cloudClose(); S.liveInit = false; S.role = 'cloud'; S.code = code; S.v = null; W = null; S.msg = 'Conectando à nuvem…'; S.cwait = !create; render();
    try { await Promise.race([dbInit(), new Promise((_, no) => setTimeout(() => no(new Error('tempo esgotado')), 20000))]); } catch (e) { console.error(e); DB = null; S.msg = 'Não deu para conectar à nuvem (' + ((e && (e.code || e.message)) || 'rede') + '). Confira a internet e tente de novo.'; S.role = null; return render(); }
    if (create) { const ex = await DB.get(CP('w')); if (ex) { S.code = codeNew(); return cloudOpen(S.code, create); } wNew(create); W.code = S.code; W.cloud = 1; await DB.set(CP('w'), enc(W)); }
    else { const ex = await DB.get(CP('w')); if (!ex) { S.msg = 'Liga não encontrada. Confira o código.'; S.role = null; return render(); } }
    S.msg = '';
    S.unsub = [DB.on(CP('w'), cloudGotW), DB.on(CP('live'), m => { if (!S.liveInit) { S.liveInit = true; if (m && m.id) S.liveSeen = m.id + ':' + m.half; return; } if (m && m.id && (!S.liveSeen || S.liveSeen !== m.id + ':' + m.half)) { S.liveSeen = m.id + ':' + m.half; if (Date.now() - (m.ts || 0) < 60000) liveStart(m); } }), DB.on(CP('chat'), c => { S.cchat = c ? Object.values(c) : []; if (W) recvState(snap()); }, 50), DB.on(CP('on'), o => { S.pres = o || {}; if (W) { cloudApplyPresence(); recvState(snap()); } })];
    const beat = () => { if (S.role === 'cloud' && S.code === code) DB.presence(CP('on/' + myId)).catch(() => { }); }; beat(); S.beat = setInterval(beat, 45000);
  }
  function cloudClose() { if (DB && S.role === 'cloud' && S.code) DB.set(CP('on/' + myId), null).catch(() => { }); (S.unsub || []).forEach(f => { try { f(); } catch (e) { } }); S.unsub = []; clearInterval(S.beat); }
  async function cloudAct(a) {
    if (!DB) return; let blocked = false, res = null;
    const r = await DB.txn(CP('w'), z => { const w = dec(z); if (!w) return z; W = w; blocked = false;
      if (W.lock && W.lock.until > Date.now() && BLOCK_IN_ROUND.has(a.t)) { blocked = true; return undefined; }
      res = act(myId, a); return enc(W); });
    if (blocked) { toast('A rodada está sendo jogada. Espere ela terminar.'); return; }
    if (!r.ok) { toast('Não deu para salvar agora. Tente de novo.'); return; }
    W = dec(r.val) || W; cloudApplyPresence(); recvState(snap());
    if (a.t === 'ready' && a.v) { const on = onlineIds(); on.add(myId); const act2 = Object.values(W.mem).filter(m => m.kind && on.has(m.id)); if (act2.length && act2.every(m => m.ready)) cloudRound(); }
    return res;
  }
  async function cloudRound() {
    if (!DB || S.running) return; S.running = true;
    try {
      let mine = false; const r0 = await DB.txn(CP('w'), z => { const w = dec(z); if (!w) return z; mine = false; if (w.lock && w.lock.until > Date.now()) return undefined; if (w.round >= w.leagues[w.lg].rounds.length) return undefined; w.lock = { by: myId, until: Date.now() + 90000, r: w.round }; mine = true; return enc(w); });
      if (!r0.ok || !mine) return;
      W = dec(r0.val); const rnd0 = W.round, rd = roundA(); if (!rd) return; const WR = W; const fx = rd.slice(), rel = fx.filter(relFx), oth = fx.filter(f => !rel.includes(f)), id = 'L' + Date.now().toString(36);
      await DB.set(CP('ht'), null);
      await DB.set(CP('live'), { id, half: 1, ts: Date.now(), r: rnd0, fx: rel.concat(oth).map(f => ({ h: f.h, a: f.a, ev: f._h1 || [], rel: rel.includes(f), mg: f._F ? [] : mgIn(f), jog: f._F ? f._F.by : null })) });
      const need = new Set([].concat(...rel.filter(f => !f._F).map(mgIn))), t0 = Date.now();
      await new Promise(ok => { const tick = async () => { const ht = (await DB.get(CP('ht')).catch(() => null)) || {}; const el = Date.now() - t0; if (el > HT_ANIM() + HT_WAIT() || (el > HT_ANIM() && [...need].every(x => ht[x]))) return ok(ht); setTimeout(tick, 1000); }; tick(); }).then(ht => { W = WR; Object.entries(ht || {}).forEach(([mid, t]) => { if (W.mem[mid] && MG_TAC[t] && need.has(mid)) { if (W.mem[mid].tac !== t) sys('🗣️ ' + W.mem[mid].name + ' mudou para ' + MG_TAC[t].n.toLowerCase() + ' no intervalo.'); W.mem[mid].tac = t; } }); });
      W = WR; roundB(); W.lock = null; W.ver = (W.ver || 0) + 1; W.ts = Date.now(); const out = enc(W);
      const r1 = await DB.txn(CP('w'), z => { const w = dec(z); if (!w || !w.lock || w.lock.by !== myId || w.round !== rnd0) return undefined; return out; });
      if (!r1.ok) { toast('Outro amigo já tinha jogado a rodada.'); return; }
      await DB.set(CP('live'), { id, half: 2, ts: Date.now(), r: rnd0, fx: rel.concat(oth).map(f => ({ h: f.h, a: f.a, ev: f.ev || [], rel: rel.includes(f), mg: [], jog: f.jog || null })) });
    } catch (e) { console.error(e); toast('A rodada não terminou: ' + (e.message || e)); }
    finally { S.running = false; }
  }
  async function cloudMulti(n) {
    if (!DB) return; let k = 0;
    const r = await DB.txn(CP('w'), z => { const w = dec(z); if (!w) return z; if (w.lock && w.lock.until > Date.now()) return undefined; W = w; k = 0; for (; k < n && W.round < L().rounds.length; k++) { const s0 = W.season; simRound(); if (W.season !== s0) { k++; break; } } return enc(W); });
    if (r.ok) toast(k + ' rodada' + (k > 1 ? 's' : '') + ' simulada' + (k > 1 ? 's' : '') + '.'); else toast('A rodada está sendo jogada. Espere ela terminar.');
  }
  /* ---------- estado enviado a todos ---------- */
  function snap() {
    withW(() => Object.values(W.mem).forEach(m => { if (m.kind === 'mg' && m.cid) m.sel = onlAuto(m.cid, m); }));
    const w = W, pl0 = Object.values(w.players).map(p => [p.id, p.fn || '', p.ln || '', p.pos, p.age, p.ovr, p.pot || p.ovr, p.club, p.nat, p.s.ap, p.s.g, p.s.a, Math.round(p.s.r * 10) / 10, p.om || 0, p.inj || 0, p.num || 0, p.om ? p.a : 0, p.om ? (p.look || 0) : 0]);
    return { t: 'st', code: w.code, host: w.host, owner: w.owner || w.host, lg: w.lg, lgn: LDEF[w.lg].n, season: w.season, round: w.round, nr: w.leagues[w.lg].rounds.length,
      clubs: Object.values(w.clubs).map(c => ({ id: c.id, name: c.name, sh: c.sh, c1: c.c1, c2: c.c2, rep: c.rep, pk: c.pk, co: c.co })),
      pl: pl0, rd: w.leagues[w.lg].rounds.map(r => r.map(f => [f.h, f.a, f.hg, f.ag])), mem: w.mem, ctl: w.ctl, news: w.onews.slice(0, 30), off: w.ooff, chat: w.ochat.slice(-40), hall: w.hall, last: w.last, played: w.played || null, coop: w.coop || null,
      lastFx: w.lastFx || null };
  }
  function broadcast() { if (!W) return; const s = snap(); S.links.forEach(l => { try { l.send(s); } catch (e) { } }); recvState(s); }
  /* ---------- rede ---------- */
  function codeNew() { const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; let s = ''; for (let i = 0; i < 5; i++) s += a[Math.floor(Math.random() * a.length)]; return s; }
  function netReset() { try { S.links.forEach(l => l.close && l.close()); } catch (e) { } try { if (S.peer) S.peer.destroy(); } catch (e) { } S.peer = null; S.links = []; S.up = null; }
  function hostOpen(resume) {
    netReset(); S.role = 'host';
    if (resume) { W = resume; S.code = W.code; S.ht = null; if (W.host !== myId) { W.host = myId; W.ochat.push({ f: '', t: '👑 ' + (W.mem[myId] ? W.mem[myId].name : 'Um amigo') + ' abriu a liga e agora é o anfitrião.', ts: Date.now() }); } Object.values(W.mem).forEach(m => { m.on = m.id === myId; }); wSave(); } else S.code = codeNew();
    if (S.test) return;
    if (typeof Peer === 'undefined') { S.msg = 'Biblioteca de rede não carregada.'; return render(); }
    const peer = new Peer('rodixliga-' + S.code, { debug: 0 }); S.peer = peer;
    peer.on('open', () => { S.msg = ''; render(); });
    peer.on('connection', conn => { const l = { id: null, conn, send: m => { if (conn.open) conn.send(m); }, close: () => conn.close() }; S.links.push(l);
      conn.on('data', m => hostRecv(l, m)); const cl = () => { S.links = S.links.filter(x => x !== l); if (W && l.id && W.mem[l.id]) { W.mem[l.id].on = false; broadcast(); } }; conn.on('close', cl); conn.on('error', cl); });
    peer.on('error', e => { if (e && e.type === 'unavailable-id' && !resume) { hostOpen(); return; } if (e && e.type === 'unavailable-id') { W = null; guestJoin(S.code); toast('Alguém já está com a liga aberta: entrando como convidado.'); return; } S.msg = 'Erro de conexão: ' + ((e && e.type) || 'rede'); render(); });
  }
  function hostRecv(l, m) {
    if (!m || !W) return;
    if (m.t === 'hi') { if (act(m.id, { t: 'hi', name: m.name }) === 'full') { l.send({ t: 'full' }); return; } l.id = m.id;
      if ((m.ver || 0) > (W.ver || 0) && !S.ht && !S.live) { l.send({ t: 'pull' }); } else { broadcast(); sendFull(l); } return; }
    if (m.t === 'wpart' && l.id) { gotPart(m, w => { if ((w.ver || 0) > (W.ver || 0) && w.code === W.code && !S.ht && !S.live) { const name = W.mem[myId] && W.mem[myId].name; W = w; W.host = myId; Object.values(W.mem).forEach(x => { x.on = x.id === myId || S.links.some(k => k.id === x.id); }); W.ochat.push({ f: '', t: '🔄 Liga atualizada com a versão mais nova, que estava com ' + ((W.mem[l.id] || {}).name || 'um amigo') + '.', ts: Date.now() }); wSave(); } broadcast(); sendFullAll(); }); return; }
    if (m.t === 'act' && l.id) { if (m.a.t === 'start' || m.a.t === 'multi' || m.a.t === 'kick') return; act(l.id, m.a); broadcast(); copySoon(); }
  }
  /* abrir uma liga salva: entra se alguém já estiver com ela aberta; se não, vira anfitrião */
  function openLeague(code) {
    const cp = wLoad(code); if (!cp) return guestJoin(code); S.canHost = false;
    if (S.test) { hostOpen(cp); broadcast(); return render(); }
    S.msg = 'Procurando a liga…'; S.role = 'guest'; S.code = code; render();
    const probe = new Peer({ debug: 0 }); let done = false; const fin = host => { if (done) return; done = true; try { probe.destroy(); } catch (e) { } if (host) { hostOpen(wLoad(code)); broadcast(); render(); } else guestJoin(code); };
    probe.on('open', () => { const c = probe.connect('rodixliga-' + code, { serialization: 'json' }); c.on('open', () => { try { c.close(); } catch (e) { } fin(false); }); setTimeout(() => fin(true), 7000); });
    probe.on('error', e => fin(e && e.type === 'peer-unavailable'));
  }
  function guestJoin(code) { S.canHost = false;
    netReset(); S.role = 'guest'; S.code = (code || '').toUpperCase().trim(); S.v = null; S.msg = 'Conectando…'; W = null; render();
    if (S.test) return;
    if (typeof Peer === 'undefined') { S.msg = 'Biblioteca de rede não carregada.'; return render(); }
    const peer = new Peer({ debug: 0 }); S.peer = peer;
    peer.on('open', () => { const conn = peer.connect('rodixliga-' + S.code, { serialization: 'json', reliable: true });
      conn.on('open', () => { S.up = { send: x => { if (conn.open) conn.send(x); }, close: () => conn.close() }; const cp = wLoad(S.code); S.up.send({ t: 'hi', id: myId, name: myName(), ver: cp ? cp.ver || 0 : 0 }); S.msg = ''; });
      conn.on('data', guestRecv); const cl = () => { if (S.role === 'guest' && S.up) { S.up = null; S.msg = 'Conexão caiu. Reconectando…'; render(); clearTimeout(S.rt); S.rt = setTimeout(() => { if (S.role === 'guest' && !S.up && curScreen === 's-onl') guestJoin(S.code); }, 4000); } }; conn.on('close', cl); conn.on('error', cl); });
    peer.on('error', e => { if (e && e.type === 'peer-unavailable') { const cp = wLoad(S.code); S.msg = cp ? 'Ninguém está com a liga aberta agora. Você tem uma cópia: toque em "Abrir como anfitrião" para continuar de onde parou.' : 'Liga não encontrada. Alguém da liga precisa estar com ela aberta.'; S.canHost = !!cp; } else S.msg = 'Erro de conexão: ' + ((e && e.type) || 'rede'); render(); });
    setTimeout(() => { if (S.role === 'guest' && !S.up) { S.msg = 'Não conectou. Confira o código e a internet.'; render(); } }, 15000);
  }
  function guestRecv(m) { if (!m) return; if (m.t === 'wpart') { gotPart(m, w => { wStore(w); S.hasCopy = true; }); return; } if (m.t === 'pull') { const cp = wLoad(S.code); if (cp && S.up) sendFull({ send: x => S.up.send(x) }, cp); return; } if (m.t === 'st') recvState(m); else if (m.t === 'live') liveStart(m); else if (m.t === 'full') { S.msg = 'A liga está cheia (8 pessoas).'; render(); } }
  function send(a) { if (S.role === 'cloud') { if (a.t === 'start') return cloudRound(); if (a.t === 'multi') return cloudMulti(a.n || 5); if (a.t === 'ht') return DB && DB.set(CP('ht/' + myId), a.tac); if (a.t === 'chat') { const t = String(a.x || '').slice(0, 140).trim(); if (t) DB.push(CP('chat'), { f: myId, t, ts: Date.now() }); return; } if (a.t === 'clrerr') { if (me()) me().err = null; return render(); } return cloudAct(a); } if (S.role === 'host') { if (a.t === 'start') return hostStartRound(); if (a.t === 'multi') return hostMulti(a.n || 5); act(myId, a); broadcast(); maybeAuto(); } else if (S.up) S.up.send({ t: 'act', a }); }
  function maybeAuto() { copySoon(); }
  function copySoon() { clearTimeout(S.ct); S.ct = setTimeout(sendFullAll, S.test ? 10 : 20000); }
  const HT_ANIM = () => S.test ? 400 : 11000, HT_WAIT = () => S.test ? 300 : 12000;
  function mgIn(f) { return [W.ctl[f.h], W.ctl[f.a]].filter(Boolean); }
  function relFx(f) { return Object.values(W.mem).some(m => m.cid === f.h || m.cid === f.a || (m.pid && W.players[m.pid] && (W.players[m.pid].club === f.h || W.players[m.pid].club === f.a))); }
  function hostStartRound() {
    if (!W || S.live || S.ht) return; const r0 = W.round, rd = roundA(); if (!rd) return; const fx = rd.slice();
    const rel = fx.filter(relFx), oth = fx.filter(f => !rel.includes(f)), mg = [].concat(...rel.map(mgIn));
    S.ht = { r0, fx, need: new Set(mg), got: new Set(), t0: Date.now() };
    const msg = { t: 'live', half: 1, r: r0, fx: rel.concat(oth).map(f => ({ h: f.h, a: f.a, ev: f._h1, rel: rel.includes(f), mg: f._F ? [] : mgIn(f), jog: f._F ? f._F.by : null })) };
    S.links.forEach(l => { try { l.send(msg); } catch (e) { } }); liveStart(msg);
    S.ht.timer = setTimeout(hostFinish, HT_ANIM() + HT_WAIT());
  }
  function hostFinish() {
    if (!W || !S.ht) return; const H = S.ht; clearTimeout(H.timer); S.ht = null;
    const rel = H.fx.filter(relFx); roundB(); wSave();
    const msg = { t: 'live', half: 2, r: H.r0, fx: rel.concat(H.fx.filter(f => !rel.includes(f))).map(f => ({ h: f.h, a: f.a, ev: f.ev || [], rel: rel.includes(f), mg: [], jog: f.jog || null })) };
    S.links.forEach(l => { try { l.send(msg); } catch (e) { } }); broadcast(); sendFullAll(); liveStart(msg);
  }
  function hostMulti(n) { if (!W || S.live || S.ht) return; let k = 0; for (; k < n && W.round < L().rounds.length; k++) { const s0 = W.season; simRound(); if (W.season !== s0) { k++; break; } } broadcast(); sendFullAll(); toast(k + ' rodada' + (k > 1 ? 's' : '') + ' simulada' + (k > 1 ? 's' : '') + '.'); }
  /* ---------- visão do cliente ---------- */
  function recvState(s) {
    const P = {}; s.pl.forEach(a => { P[a[0]] = { id: a[0], fn: a[1], ln: a[2], pos: a[3], age: a[4], ovr: a[5], pot: a[6], club: a[7], nat: a[8], ap: a[9], g: a[10], as: a[11], rs: a[12], om: a[13], inj: a[14], num: a[15], a: a[16] || null, lk: a[17] || null }; });
    const C = {}; s.clubs.forEach(c => { C[c.id] = c; c.sq = []; }); Object.values(P).forEach(p => { if (C[p.club]) C[p.club].sq.push(p.id); });
    const before = S.v ? (S.v.off || []).filter(o => o.to === myId).length : 0, after = (s.off || []).filter(o => o.to === myId).length;
    S.v = Object.assign({}, s, { P, C }); if (after > before) { try { sfx('ok'); navigator.vibrate && navigator.vibrate([60, 40, 60]); } catch (e) { } toast('Nova proposta no Mercado!'); }
    if (!S.live) render();
  }
  const V = () => S.v, me = () => S.v && S.v.mem[myId], vP = id => S.v.P[id], vC = id => S.v.C[id];
  function vTable() {
    const v = V(), T = {}; v.clubs.forEach(c => T[c.id] = { c: c.id, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0, form: [] });
    v.rd.forEach(r => r.forEach(([h, a, hg, ag]) => { if (hg == null) return; const x = T[h], y = T[a]; x.p++; y.p++; x.gf += hg; x.ga += ag; y.gf += ag; y.ga += hg; if (hg > ag) { x.w++; x.pts += 3; y.l++; x.form.push('V'); y.form.push('D'); } else if (hg < ag) { y.w++; y.pts += 3; x.l++; x.form.push('D'); y.form.push('V'); } else { x.d++; y.d++; x.pts++; y.pts++; x.form.push('E'); y.form.push('E'); } }));
    return Object.values(T).map(r => (r.gd = r.gf - r.ga, r.form = r.form.slice(-5), r)).sort((x, y) => y.pts - x.pts || y.gd - x.gd || y.gf - x.gf);
  }
  function cAvg(cid) { const ps = vC(cid).sq.map(vP).sort((a, b) => b.ovr - a.ovr).slice(0, 16); return ps.length ? ps.reduce((s, p) => s + p.ovr, 0) / ps.length : 50; }
  function vVal(p) { return valueOf({ age: p.age, pot: p.pot, ovr: p.ovr }); }
  function memOf(cid) { const v = V(); return v.ctl[cid] ? v.mem[v.ctl[cid]] : null; }
  function memClub(m) { return m.kind === 'pl' ? (vP(m.pid) || {}).club : m.cid; }
  function bdg(cid, s) { const c = vC(cid); return c ? badge(c, s || 26) : ''; }
  function nextFx(cid) { const v = V(), r = v.rd[v.round]; if (!r || !cid) return null; const f = r.find(x => x[0] === cid || x[1] === cid); return f; }

  /* ---------- tela ---------- */
  function ensureScreen() {
    if ($o('#s-onl')) return; const d = document.createElement('section'); d.id = 's-onl'; d.className = 'screen gamebg'; d.hidden = true;
    d.innerHTML = '<header class="band slim onlhead" id="onl-head"></header><main class="hubmain onlmain" id="onl-main"></main>'; document.body.appendChild(d);
  }
  function open() { ensureScreen(); show('s-onl'); render(); }
  function render() {
    ensureScreen(); const main = $o('#onl-main'), head = $o('#onl-head'); if (!main) return; const v = V(), m = me();
    if ((S.role === 'host' && !W) || S.creating) { head.innerHTML = `<button class="btn ghost sm" data-onl="exit">‹ Menu</button><b class="onltitle">Liga online</b>`; main.innerHTML = createHtml(); return; }
    if (!S.role || (S.role === 'guest' && !v)) { head.innerHTML = `<button class="btn ghost sm" data-onl="exit">‹ Menu</button><b class="onltitle">Liga online</b>`; main.innerHTML = lobbyHtml(); return; }
    if (!v) { main.innerHTML = '<p class="mut">Carregando…</p>'; return; }
    const tabs = [['rod', 'Rodada'], ['eu', m && m.kind === 'mg' ? 'Meu clube' : 'Meu jogador'], ['mer', 'Mercado'], ['tab', 'Tabela'], ['amg', 'Amigos']];
    const pend = (v.off || []).filter(o => o.to === myId).length, unread = S.chatSeen != null ? Math.max(0, v.chat.length - S.chatSeen) : 0;
    head.innerHTML = `<button class="btn ghost sm" data-onl="exit">‹ Menu</button><div class="onlh"><b class="onltitle">${h(v.lgn)}</b><small>Temporada ${v.season} · Rodada ${Math.min(v.round + 1, v.nr)}/${v.nr} · código <b class="acc">${h(v.code)}</b>${S.role === 'host' ? ' · você é o anfitrião' : S.role === 'cloud' ? ' · ☁️ na nuvem' : ''}</small></div>`;
    if (!m || !m.kind || (m.kind === 'mg' && !m.cid)) { main.innerHTML = setupHtml(m); return; }
    main.innerHTML = `<nav class="onltabs">${tabs.map(t => `<button data-onl="tab" data-v="${t[0]}" aria-pressed="${S.tab === t[0]}">${t[1]}${t[0] === 'mer' && pend ? ` <i class="onldot">${pend}</i>` : ''}${t[0] === 'amg' && unread ? ` <i class="onldot">${unread}</i>` : ''}</button>`).join('')}</nav>${S.msg ? `<p class="onlerr">${h(S.msg)}</p>` : ''}${m.err ? `<p class="onlerr">${h(m.err)} <button class="btn sm ghost" data-onl="clr">OK</button></p>` : ''}<div id="onl-view">${({ rod: vRod, eu: vEu, mer: vMer, tab: vTab, amg: vAmg })[S.tab]()}</div>`;
    setTimeout(paintAv, 0);
    if (S.tab === 'amg') { S.chatSeen = v.chat.length; const cb = $o('#onl-chatlog'); if (cb) cb.scrollTop = cb.scrollHeight; }
  }
  function lobbyHtml() {
    const ls = wList();
    return `<div class="onlwrap"><div class="card stack onlhero"><h2>Liga online com amigos</h2><p class="mut">Até 8 amigos na mesma liga. Cada um escolhe ser <b>jogador</b> ou <b>técnico</b>, e a temporada avança rodada a rodada quando todos dão Pronto. ${cloudOn() ? 'A liga fica <b>na nuvem</b>: ninguém precisa ficar com ela aberta, cada um entra quando quiser e a rodada anda quando quem está online der Pronto.' : 'A liga fica salva no aparelho de <b>todos</b>: se quem abriu não estiver online, qualquer amigo abre a liga e vira o anfitrião.'}</p>
      <label class="lbl" for="onl-name">Seu nome na liga</label><input id="onl-name" class="input" maxlength="18" value="${h(myName())}" placeholder="Seu apelido">
      ${ls.length ? `<div class="card stack"><b>Suas ligas</b>${ls.map(w => `<div class="onlrow onlsaved"><span class="chip acc">${w.cloud ? '☁️ ' : ''}${h(w.code)}</span><b>${h(LDEF[w.lg] ? LDEF[w.lg].n : w.lg)}<small class="mut" style="display:block">Temporada ${w.season} · rodada ${Math.min(w.round + 1, (w.leagues[w.lg] || { rounds: [] }).rounds.length)} · ${Object.values(w.mem).filter(x => x.kind).length} amigos${w.ts ? ' · salva ' + new Date(w.ts).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : ''}</small></b><button class="btn sm primary" data-onl="openl" data-v="${h(w.code)}">Abrir</button></div>`).join('')}${cloudOn() ? '' : '<small class="mut">"Abrir" entra na liga se alguém já estiver com ela aberta. Se ninguém estiver, você vira o anfitrião com a sua cópia.</small>'}</div>` : ''}
      <div class="grid2"><div class="card stack"><b>Criar liga</b><p class="mut" style="font-size:13px">Você cria a liga e passa o código para os amigos.</p><button class="btn primary" data-onl="create">Criar nova liga</button></div>
      <div class="card stack"><b>Entrar numa liga</b><p class="mut" style="font-size:13px">Digite o código de 5 letras.</p><input id="onl-code" class="input" maxlength="5" placeholder="CÓDIGO" style="text-transform:uppercase;letter-spacing:.2em;font-weight:800;text-align:center"><button class="btn primary" data-onl="join">Entrar</button></div></div>
      ${S.msg ? `<p class="onlerr">${h(S.msg)}</p>` : ''}${S.canHost ? `<button class="btn primary" data-onl="takeover">👑 Abrir como anfitrião</button>` : ''}${S.role === 'guest' && !S.up && !S.canHost ? `<button class="btn" data-onl="rejoin">Reconectar</button>` : ''}</div></div>`;
  }
  function createHtml() {
    return `<div class="onlwrap"><div class="card stack"><h2>Escolha a liga</h2><p class="mut">Todos os amigos vão jogar nesta liga. Código da sala: <b class="acc" style="font-size:22px;letter-spacing:.15em">${h(S.code)}</b></p>
      <div class="onlgrid">${LGS.map(id => `<button class="onlpick" data-onl="lg" data-v="${id}"><b>${h(LDEF[id].n)}</b><small>${LDEF[id].clubs.length} clubes</small></button>`).join('')}</div>${S.msg ? `<p class="onlerr">${h(S.msg)}</p>` : ''}</div></div>`;
  }
  function setupHtml(m) {
    const v = V(); if (!m) return '<p class="mut">Entrando na liga…</p>';
    const cl = v.clubs.slice().sort((a, b) => b.rep - a.rep);
    if (m.kind === 'mg' && !m.cid) {
      return `<div class="onlwrap"><div class="card stack"><h2>Escolha um novo clube</h2><p class="mut">${m.fired ? 'Depois da demissão, só clubes do mesmo tamanho ou menores aceitam você.' : 'Escolha um clube sem técnico amigo.'}</p><div class="onlgrid">${cl.filter(c => !v.ctl[c.id] && (!m.fired || c.rep <= m.fired)).map(c => `<button class="onlpick" data-onl="newclub" data-v="${c.id}">${bdg(c.id, 30)}<b>${h(c.name)}</b><small>${'★'.repeat(Math.max(1, Math.round(c.rep / 20)))}</small></button>`).join('')}</div></div></div>`;
    }
    const sk = S.setup || (S.setup = { kind: 'pl', pos: 'ATA', cid: null, fn: myName().split(' ')[0] || '', ln: myName().split(' ').slice(1).join(' ') || '' });
    return `<div class="onlwrap"><div class="card stack"><h2>Como você vai jogar?</h2><div class="seg onlseg"><button data-onl="sk" data-v="pl" aria-pressed="${sk.kind === 'pl'}">⚽ Jogador</button><button data-onl="sk" data-v="mg" aria-pressed="${sk.kind === 'mg'}">📋 Técnico</button></div>
      ${sk.kind === 'pl' ? `<p class="mut">Todos os jogadores amigos começam iguais: 18 anos, overall por volta de 60 e potencial 90. Treine, jogue bem e conquiste o seu espaço.</p><div class="grid2"><input id="onl-fn" class="input" maxlength="14" placeholder="Nome" value="${h(sk.fn)}"><input id="onl-ln" class="input" maxlength="16" placeholder="Sobrenome" value="${h(sk.ln)}"></div><div class="seg onlseg">${POS.map(p => `<button data-onl="spos" data-v="${p}" aria-pressed="${sk.pos === p}">${POSN[p]}</button>`).join('')}</div>`
        : `<p class="mut">Você comanda um clube: escalação, tática, mercado e a confiança da diretoria. Cada clube só pode ter um técnico amigo.</p>`}
      <span class="lbl">${sk.kind === 'pl' ? 'Clube onde você começa' : 'Clube que você vai treinar'}</span>
      <div class="onlgrid">${cl.map(c => { const tk = sk.kind === 'mg' && v.ctl[c.id], mm = memOf(c.id); return `<button class="onlpick" data-onl="scl" data-v="${c.id}" aria-pressed="${sk.cid === c.id}" ${tk ? 'disabled' : ''}>${bdg(c.id, 30)}<b>${h(c.name)}</b><small>${'★'.repeat(Math.max(1, Math.round(c.rep / 20)))}${mm ? ' · técnico: ' + h(mm.name) : ''}</small></button>`; }).join('')}</div>
      <button class="btn primary" data-onl="confirm" ${sk.cid ? '' : 'disabled'}>Confirmar</button></div></div>`;
  }
  function fxLine(f, hl) { const [hc, ac, hg, ag] = f; return `<div class="onlfx${hl ? ' hl' : ''}"><span class="t r">${h(vC(hc).name)} ${bdg(hc, 20)}</span><b>${hg == null ? '×' : hg + ' – ' + ag}</b><span class="t">${bdg(ac, 20)} ${h(vC(ac).name)}</span></div>`; }
  function vRod() {
    const v = V(), m = me(), cid = memClub(m), f = nextFx(cid), mems = Object.values(v.mem), allR = mems.filter(x => x.on && x.kind).every(x => x.ready);
    const T = vTable(), pos = T.findIndex(r => r.c === cid) + 1;
    let card = '';
    if (v.round >= v.nr) card = `<div class="card"><b>Temporada encerrada.</b></div>`;
    else if (f) { const opp = f[0] === cid ? f[1] : f[0], om = memOf(opp) || mems.find(x => x.kind === 'pl' && vP(x.pid) && vP(x.pid).club === opp);
      card = `<div class="card next onlnext"><span class="lbl">Próxima partida · rodada ${v.round + 1}${om ? ` · <b class="acc">Clássico contra ${h(om.name)}</b>` : ''}</span><div class="fixture"><div class="tm">${bdg(f[0], 64)}<b>${h(vC(f[0]).name)}</b><small>${memOf(f[0]) ? '📋 ' + h(memOf(f[0]).name) : 'Força ' + Math.round(cAvg(f[0]))}</small></div><div class="vs">×</div><div class="tm">${bdg(f[1], 64)}<b>${h(vC(f[1]).name)}</b><small>${memOf(f[1]) ? '📋 ' + h(memOf(f[1]).name) : 'Força ' + Math.round(cAvg(f[1]))}</small></div></div>
      ${(() => { const pk = v.played && v.played.r === v.round && v.played.map[f[0] + '-' + f[1]]; return pk ? `<p class="onljog">🎮 Partida jogada por <b>${h((v.mem[pk.by] || {}).name)}</b>: ${pk.hg} × ${pk.ag}. Esse placar vale para a rodada.</p>` : `<button class="btn primary onlplay" data-onl="play" data-coopplay="1">🎮 Jogar a partida</button>${togetherHtml(cid)}<small class="mut" style="display:block;text-align:center;margin:-4px 0 8px">Jogue os lances com o controle. Se ninguém jogar, a partida é simulada.</small>`; })()}
      <div class="row" style="justify-content:center;gap:8px;flex-wrap:wrap"><button class="btn ${m.ready ? '' : 'primary'}" data-onl="ready">${m.ready ? '✓ Pronto (toque para desfazer)' : 'Estou pronto'}</button>${S.role === 'host' || S.role === 'cloud' ? `<button class="btn ${allR ? 'primary' : 'ghost'}" data-onl="start">${allR ? '▶ Jogar rodada' : '▶ Jogar mesmo assim'}</button><button class="btn ghost" data-onl="multi" title="Simula 5 rodadas sem transmissão">⏩ 5 rodadas</button>` : ''}</div><small class="mut" style="text-align:center;display:block;margin-top:6px">Seu clube: ${pos}º lugar</small></div>`; }
    const ready = `<div class="card stack"><span class="lbl">Quem está pronto</span><div class="onlmems">${mems.filter(x => x.kind).map(x => `<span class="onlmem ${x.ready ? 'ok' : ''} ${x.on ? '' : 'off'}">${(() => { const L2 = memLook(x); return avHtml(L2.l, L2.k, null, 22, false); })()}<i></i>${h(x.name)}${x.id === v.host ? ' 👑' : ''}<small>${x.on ? (x.ready ? 'pronto' : 'decidindo') : 'offline'}</small></span>`).join('')}</div>${S.role === 'cloud' ? '<small class="mut">A rodada começa sozinha quando todos que estão online derem Pronto. Quem estiver offline continua com as escolhas que já fez.</small>' : S.role === 'host' ? '' : '<small class="mut">O anfitrião começa a rodada quando todos estiverem prontos.</small>'}</div>`;
    const rd = v.rd[v.round] || [], fr = rd.filter(x => (memOf(x[0]) || mems.some(y => y.kind === 'pl' && vP(y.pid) && vP(y.pid).club === x[0])) && (memOf(x[1]) || mems.some(y => y.kind === 'pl' && vP(y.pid) && vP(y.pid).club === x[1])));
    const rep = v.last && v.last.rep && v.last.rep[myId];
    let last = '';
    if (rep) { const [a, b, x, y] = rep.f; last = `<div class="card stack onlrep"><span class="lbl">Sua última rodada</span>${fxLine(rep.f, 1)}${rep.k === 'pl' ? `<div class="onlstats"><span><b>${rep.st ? 'Titular' : 'Banco'}</b>escalação</span><span><b style="color:${rep.r ? attrCol(rep.r * 10) : ''}">${rep.r ? rep.r.toFixed(1) : '–'}</b>nota</span><span><b>${rep.g}</b>gols</span><span><b>${rep.a}</b>assist.</span></div>${rep.inj ? `<p class="onlerr">Lesão: fora por ${rep.inj} rodada(s).</p>` : ''}` : `<div class="onlstats"><span><b style="color:${rep.dc >= 0 ? '#3fc27a' : '#ff6b6b'}">${rep.dc >= 0 ? '+' : ''}${rep.dc}</b>diretoria</span><span><b>${rep.conf}%</b>confiança</span><span><b>${money(rep.inc)}</b>receita</span></div>${rep.fired ? '<p class="onlerr">Você foi demitido. Escolha um novo clube.</p>' : ''}`}</div>`; }
    const B = v.last && v.last.best, sel = B && B.xi && B.xi.length ? `<div class="card stack"><span class="lbl">Seleção da rodada ${v.last.r + 1}</span><div class="onlxi">${B.xi.map(([id, r]) => { const p = vP(id); return p ? `<span class="${p.om ? 'fr' : ''}"><i>${p.pos}</i><b>${h(nm(p))}</b><em style="color:${attrCol(r * 10)}">${r.toFixed(1)}</em></span>` : ''; }).join('')}</div></div>` : '';
    const news = `<div class="card stack"><span class="lbl">Notícias da liga</span>${v.news.slice(0, 8).map(n => `<p class="onlnews ${n.c}">${h(n.t)}</p>`).join('') || '<p class="mut">Nada ainda.</p>'}</div>`;
    return `<div class="onlcols"><div class="stack">${card}${sel}${fr.length ? `<div class="card stack"><span class="lbl">Clássicos dos amigos nesta rodada</span>${fr.map(x => fxLine(x, 1)).join('')}</div>` : ''}${last}</div><div class="stack">${ready}${news}</div></div>`;
  }
  function vEu() {
    const v = V(), m = me();
    if (m.kind === 'pl') {
      const p = vP(m.pid); if (!p) return ''; const c = vC(p.club), a = p.a || {}, avg = p.ap ? (p.rs / p.ap).toFixed(2) : '–', cm = memOf(p.club);
      const grp = [['Físico', ['vel', 'ace', 'for', 'res']], ['Técnica', ['fin', 'pas', 'dri', 'con', 'vis']], ['Defesa e bola parada', ['mar', 'des', 'fal', 'pen'].concat(p.pos === 'GOL' ? ['gol'] : [])]];
      const tr = Object.keys(TRAIN).filter(k => p.pos === 'GOL' ? TRAIN[k].k.includes('gol') || ['fis', 'pas'].includes(k) : !TRAIN[k].k.includes('gol'));
      return `<div class="onlcols"><div class="stack"><div class="card onlcard" style="--k1:${c.c1};--k2:${c.c2}">${avHtml(p.lk || m.look || defLook(myId), { c1: c.c1, c2: c.c2 }, p.num, 74, true)}<div class="onlovr"><b>${p.ovr}</b><span>${p.pos}</span></div><div style="flex:1;min-width:0"><h3>${h(p.fn + ' ' + p.ln)}</h3><small>${h(POSN[p.pos])} · ${p.age} anos · #${p.num} · pot. ${p.pot}</small><div class="row" style="gap:6px;margin-top:6px">${bdg(p.club, 24)}<b>${h(c.name)}</b>${cm ? `<span class="chip">técnico: ${h(cm.name)}</span>` : ''}</div><button class="btn sm onlcustb" data-onl="custom">✏️ Personalizar</button></div></div>
        <div class="card onlstats"><span><b>${p.ap}</b>jogos</span><span><b>${p.g}</b>gols</span><span><b>${p.as}</b>assist.</span><span><b>${avg}</b>nota média</span></div>
        <div class="card stack"><span class="lbl">Treino da semana</span><div class="onlgrid sm">${tr.map(k => `<button class="onlpick" data-onl="focus" data-v="${k}" aria-pressed="${m.focus === k}"><b>${TRAIN[k].n}</b><small>${TRAIN[k].k.map(x => ATTRN[x] + ' ' + (a[x] || '–')).join(' · ')}</small></button>`).join('')}</div><small class="mut">Quanto mais novo e mais longe do potencial, mais rápido você evolui.</small></div>
        <div class="card row" style="justify-content:space-between;gap:10px"><div><b>Pedir para ser negociado</b><br><small class="mut">Clubes da liga ficam sabendo e fazem propostas.</small></div><button class="btn ${m.list ? 'primary' : ''}" data-onl="list">${m.list ? 'Na lista' : 'Pedir'}</button></div></div>
        <div class="stack">${grp.map(([g, ks]) => `<div class="card stack attrc" style="gap:8px"><span class="lbl">${g}</span>${ks.map(k => `<div class="attr"><span>${ATTRN[k]}</span><span class="v" style="color:${attrCol(a[k] || 0)}">${a[k] || '–'}</span><div class="bar"><i style="width:${a[k] || 0}%;background:${attrCol(a[k] || 0)}"></i></div></div>`).join('')}</div>`).join('')}
        ${m.hist.length ? `<div class="card stack"><span class="lbl">Carreira</span><table class="tbl"><tr><th>Temp.</th><th>Clube</th><th>J</th><th>G</th><th>A</th><th>Nota</th></tr>${m.hist.map(r => `<tr><td>${r.s}</td><td>${h(r.c)}</td><td>${r.ap}</td><td>${r.g}</td><td>${r.a}</td><td>${r.r || '–'}</td></tr>`).join('')}</table></div>` : ''}</div></div>`;
    }
    const c = vC(m.cid), sq = c.sq.map(vP).sort((x, y) => POS.indexOf(x.pos) - POS.indexOf(y.pos) || y.ovr - x.ovr), sel = new Set(m.sel || []);
    return `<div class="onlcols"><div class="stack"><div class="card row" style="gap:12px;flex-wrap:wrap">${avHtml(m.look || defLook(myId), { c1: c.c1, c2: c.c2 }, null, 54, true)}${bdg(c.id, 54)}<div style="flex:1;min-width:120px"><h3 style="margin:0">${h(c.name)}</h3><small class="mut">${h(m.name)} · Força ${Math.round(cAvg(c.id))}</small><br><button class="btn sm onlcustb" data-onl="custom">✏️ Personalizar</button></div><div class="onlstats"><span><b>${money(m.cash)}</b>caixa</span><span><b style="color:${m.conf >= 50 ? '#3fc27a' : m.conf >= 25 ? '#ffb347' : '#ff6b6b'}">${m.conf}%</b>diretoria</span></div></div>
      <div class="card stack"><span class="lbl">Formação</span><div class="seg onlseg">${Object.keys(MG_FORMS).map(f => `<button data-onl="form" data-v="${f}" aria-pressed="${m.form === f}">${f}</button>`).join('')}</div><span class="lbl">Estilo</span><div class="seg onlseg">${Object.keys(MG_TAC).map(k => `<button data-onl="tac" data-v="${k}" aria-pressed="${m.tac === k}">${MG_TAC[k].n}</button>`).join('')}</div><small class="mut">${MG_TAC[m.tac].t}</small></div>
      <div class="card row" style="justify-content:space-between"><small class="mut">A diretoria demite quando a confiança chega a zero.</small><button class="btn sm ghost" data-onl="resign">Pedir demissão</button></div></div>
      <div class="card stack"><span class="lbl">Elenco · toque para colocar ou tirar do time titular</span><div class="onlsq">${sq.map(p => `<button class="onlrow ${sel.has(p.id) ? 'on' : ''}" data-onl="pin" data-v="${p.id}"><span class="chip">${p.pos}</span><b>${h(nm(p))}${p.om ? ` <i class="chip acc">amigo: ${h(v.mem[p.om] ? v.mem[p.om].name : '')}</i>` : ''}</b><small>${p.age}a${p.inj ? ' · 🚑 ' + p.inj : ''}</small><span class="v" style="color:${attrCol(p.ovr)}">${p.ovr}</span><span class="st">${sel.has(p.id) ? 'Titular' : ''}</span></button>`).join('')}</div></div></div>`;
  }
  function vMer() {
    const v = V(), m = me(), mine = (v.off || []).filter(o => o.to === myId), sent = (v.off || []).filter(o => o.from === myId);
    const inbox = mine.length ? `<div class="card stack onlinbox"><span class="lbl">Propostas para você</span>${mine.map(o => { const p = vP(o.pid), to = vC(o.cid), from = o.from ? v.mem[o.from] : null; return `<div class="onloff">${bdg(o.cid, 30)}<div style="flex:1"><b>${o.k === 'club' ? h(from.name) + ' quer o seu ' + h(nm(p)) : h(to.name) + ' quer contratar você'}</b><small>${o.k === 'club' ? 'Oferta: ' + money(o.fee) + ' · ' + h(to.name) : 'Taxa: ' + money(o.fee) + (from ? ' · técnico: ' + h(from.name) : '')}</small></div><button class="btn sm primary" data-onl="resp" data-v="${o.id}" data-ok="1">Aceitar</button><button class="btn sm ghost" data-onl="resp" data-v="${o.id}" data-ok="0">Recusar</button></div>`; }).join('')}</div>` : '';
    const out = sent.length ? `<div class="card stack"><span class="lbl">Aguardando resposta</span>${sent.map(o => `<p class="mut">${h(nm(vP(o.pid)))} · ${money(o.fee)} · ${h(v.mem[o.to] ? v.mem[o.to].name : '')} vai decidir</p>`).join('')}</div>` : '';
    if (m.kind !== 'mg') return `<div class="stack">${inbox || '<div class="card"><p class="mut">Nenhuma proposta por enquanto. Jogue bem (nota média acima de 7) ou peça para ser negociado em Meu jogador.</p></div>'}${out}</div>`;
    const q = S.mkt, list = Object.values(v.P).filter(p => p.club && p.club !== m.cid && (!q.pos || p.pos === q.pos) && (!q.q || (p.fn + ' ' + p.ln).toLowerCase().includes(q.q.toLowerCase()))).sort((a, b) => (b.om ? 1 : 0) - (a.om ? 1 : 0) || b.ovr - a.ovr).slice(0, 40);
    return `<div class="stack">${inbox}${out}<div class="card stack"><div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:8px"><span class="lbl">Mercado da liga · caixa ${money(m.cash)}</span><input id="onl-q" class="input" style="max-width:200px" placeholder="Buscar nome" value="${h(q.q)}"></div><div class="seg onlseg"><button data-onl="mpos" data-v="" aria-pressed="${!q.pos}">Todos</button>${POS.map(p => `<button data-onl="mpos" data-v="${p}" aria-pressed="${q.pos === p}">${p}</button>`).join('')}</div>
      <div class="onlsq">${list.map(p => { const val = vVal(p), om = memOf(p.club); return `<div class="onlrow"><span class="chip">${p.pos}</span><b>${h(nm(p))}${p.om ? ' <i class="chip acc">amigo</i>' : ''}<small style="display:block" class="mut">${h(vC(p.club).name)}${om ? ' · técnico ' + h(om.name) : ''} · ${p.age}a</small></b><span class="v" style="color:${attrCol(p.ovr)}">${p.ovr}</span><span class="onlbid">${[1, 1.25, 1.5].map(k => `<button class="btn sm ${k === 1.25 ? 'primary' : ''}" data-onl="bid" data-v="${p.id}" data-f="${Math.round(val * k / 1e4) * 1e4}" ${val * k > m.cash ? 'disabled' : ''}>${money(Math.round(val * k / 1e4) * 1e4)}</button>`).join('')}</span></div>`; }).join('')}</div><small class="mut">Clube de amigo decide a venda. Se o jogador for amigo, ele também precisa aceitar.</small></div></div>`;
  }
  function vTab() {
    const v = V(), T = vTable(), mine = new Set(Object.values(v.mem).map(memClub).filter(Boolean));
    const sc = Object.values(v.P).filter(p => p.g > 0).sort((a, b) => b.g - a.g || a.ap - b.ap).slice(0, 10);
    return `<div class="onlcols"><div class="card"><table class="tbl onltbl"><tr><th>#</th><th>Clube</th><th>J</th><th>V</th><th>E</th><th>D</th><th>SG</th><th>Pts</th></tr>${T.map((r, i) => { const mm = memOf(r.c) || Object.values(v.mem).find(x => x.kind === 'pl' && vP(x.pid) && vP(x.pid).club === r.c); return `<tr class="${mine.has(r.c) ? 'me' : ''}"><td>${i + 1}</td><td><span class="row" style="gap:6px">${bdg(r.c, 18)}${h(vC(r.c).sh || vC(r.c).name)}${mm ? ` <small class="acc">${h(mm.name)}</small>` : ''}</span></td><td>${r.p}</td><td>${r.w}</td><td>${r.d}</td><td>${r.l}</td><td>${r.gd}</td><td><b>${r.pts}</b></td></tr>`; }).join('')}</table></div>
      <div class="stack"><div class="card stack"><span class="lbl">Artilharia</span>${sc.map((p, i) => `<div class="onlrow"><span>${i + 1}</span><b>${h(nm(p))}${p.om ? ' <i class="chip acc">amigo</i>' : ''}<small class="mut" style="display:block">${h(vC(p.club).name)}</small></b><span class="v">${p.g}</span></div>`).join('') || '<p class="mut">Sem gols ainda.</p>'}</div>
      ${v.lastFx ? `<div class="card stack"><span class="lbl">Resultados da rodada ${v.last.r + 1}</span>${v.lastFx.map(f => fxLine([f.h, f.a, f.hg, f.ag], mine.has(f.h) || mine.has(f.a))).join('')}</div>` : ''}</div></div>`;
  }
  function vAmg() {
    const v = V(), ms = Object.values(v.mem).filter(x => x.kind);
    const score = x => { if (x.kind === 'pl') { const p = vP(x.pid); return p ? (p.ap ? p.rs / p.ap : 0) * 10 + p.g * 2 + p.as + x.titles * 40 : 0; } const T = vTable(), i = T.findIndex(r => r.c === x.cid); return i >= 0 ? (T[i].p ? T[i].pts / T[i].p * 30 : 0) + x.titles * 40 : x.titles * 40; };
    const rk = ms.map(x => ({ x, s: score(x) })).sort((a, b) => b.s - a.s);
    const chat = (S.role === 'cloud' ? (v.chat || []).concat(S.cchat || []).sort((a, b) => (a.ts || 0) - (b.ts || 0)).slice(-60) : v.chat).map(c => c.f ? `<p class="${c.f === myId ? 'me' : ''}"><b>${h((v.mem[c.f] || {}).name || '?')}:</b> ${h(c.t)}</p>` : `<p class="sys">${h(c.t)}</p>`).join('');
    return `<div class="onlcols"><div class="stack"><div class="card stack"><span class="lbl">Ranking dos amigos</span>${rk.map((r, i) => { const x = r.x, p = x.kind === 'pl' && vP(x.pid), cid = memClub(x); const L2 = memLook(x); return `<div class="onlrow onlrkrow"><span class="onlrk">${i + 1}</span>${avHtml(L2.l, L2.k, L2.n, 34, false)}<b>${h(x.name)}${x.id === v.host ? ' 👑' : ''}<small class="mut" style="display:block">${x.kind === 'pl' ? (p ? POSN[p.pos] + ' · OVR ' + p.ovr + ' · ' + p.g + ' gols' : '') : (cid ? 'Técnico do ' + h(vC(cid).name) : 'Sem clube')}${x.titles ? ' · 🏆×' + x.titles : ''}</small></b><span class="v">${Math.round(r.s)}</span>${((S.role === 'host' && x.id !== v.host) || (S.role === 'cloud' && myId === (v.owner || v.host) && x.id !== myId)) && !x.on ? `<button class="btn sm ghost" data-onl="kick" data-v="${x.id}">Remover</button>` : ''}</div>`; }).join('')}</div>
      ${v.hall.length ? `<div class="card stack"><span class="lbl">Galeria da liga</span>${v.hall.map(x => `<p><b>${x.s}</b> · 🏆 ${h(x.champ)} · ⚽ ${h(x.top)}<br><small class="mut">Melhor jogador amigo: ${h(x.bp)} · Melhor técnico amigo: ${h(x.bm)}</small></p>`).join('')}</div>` : ''}</div>
      <div class="card stack onlchat"><span class="lbl">Resenha</span><div id="onl-chatlog" class="onlchatlog">${chat || '<p class="mut">Mande a primeira provocação.</p>'}</div><div class="row" style="gap:6px;flex-wrap:wrap">${['⚽', '🔥', '😂', '😭', '👏', 'Vai perder!', 'Bora!'].map(e => `<button class="btn sm ghost" data-onl="quick" data-v="${h(e)}">${h(e)}</button>`).join('')}</div><div class="row" style="gap:6px"><input id="onl-msg" class="input" maxlength="140" placeholder="Escreva para a liga"><button class="btn primary" data-onl="chat">Enviar</button></div></div></div>`;
  }
  /* ---------- jogar junto (co-op dentro da liga) ---------- */
  function mates(cid) { const v = V(); return Object.values(v.mem).filter(x => x.id !== myId && x.kind && memClub(x) === cid); }
  function togetherHtml(cid) {
    const v = V(), cp = v.coop && v.coop.r === v.round && v.coop.cid === cid ? v.coop : null, ms = mates(cid), hosting = typeof COOP !== 'undefined' && COOP.C.role === 'host';
    if (cp && cp.by !== myId) { const inIt = typeof COOP !== 'undefined' && COOP.C.role === 'guest' && COOP.C.ready; return `<div class="onltog"><b>👥 ${h((v.mem[cp.by] || {}).name)} chamou para jogar junto</b>${inIt ? '<small>Você está na sala. Espere o anfitrião começar e toque em Pronto.</small>' : `<button class="btn primary" data-onl="coopjoin" data-v="${h(cp.code)}">Entrar na partida</button>`}</div>`; }
    if (!ms.length || typeof COOP === 'undefined') return '';
    if (hosting) { const n = COOP.C.slots.filter(x => x.ready).length; return `<div class="onltog"><b>👥 Sala aberta · ${n} amigo${n === 1 ? '' : 's'} dentro</b><small>Quando todos entrarem, toque em Jogar a partida: cada um controla um jogador do time.</small><button class="btn sm ghost" data-onl="coopstop">Fechar a sala</button></div>`; }
    return `<button class="btn onltogb" data-onl="coophost">👥 Jogar junto com ${ms.map(x => h(x.name)).join(', ')}</button>`;
  }
  function coopHost() {
    if (typeof COOP === 'undefined') return; COOP.hostStart(); let n = 0;
    const t = setInterval(() => { n++; const C = COOP.C; if (C.role === 'host' && C.code && C.peer && C.peer.open) { clearInterval(t); send({ t: 'coop', code: C.code }); try { closeModal(); } catch (e) { } toast('Sala aberta! Seus amigos do time veem o botão "Entrar na partida".'); render(); } else if (n > 50) { clearInterval(t); toast('Não deu para abrir a sala. Confira a internet.'); } }, 300);
  }
  setInterval(() => { try { if (curScreen === 's-onl' && !S.live && S.tab === 'rod' && typeof COOP !== 'undefined' && (COOP.C.role || (S.v && S.v.coop))) { const k = COOP.C.role + ':' + COOP.C.ready + ':' + COOP.C.slots.filter(x => x.ready).length; if (k !== S.coopK) { S.coopK = k; render(); } } } catch (e) { } }, 1500);
  /* ---------- personalização ---------- */
  const KITC = ['#d71920', '#8b0000', '#ff6b00', '#ffd23f', '#1fa64a', '#0b6b3a', '#00a3e0', '#1d4ed8', '#0b1f4b', '#6b21a8', '#ec4899', '#111111', '#ffffff', '#9ca3af', '#8b5a2b'];
  function defLook(seed) { const n = [...String(seed)].reduce((a, c) => a + c.charCodeAt(0), 0); return { skin: n % 6, hair: n % 6, hairC: n % 5 }; }
  function avHtml(look, kit, num, w, full) { return `<canvas class="onlav" width="${w * 2}" height="${Math.round(w * (full ? 2.5 : 2))}" style="width:${w}px;height:${Math.round(w * (full ? 1.25 : 1))}px" data-av='${h(JSON.stringify({ l: look || {}, k: kit || { c1: '#888888', c2: '#ffffff' }, n: num || null, f: full ? 1 : 0 }))}'></canvas>`; }
  function paintAv() { document.querySelectorAll('#s-onl canvas[data-av], #modal canvas[data-av]').forEach(cv => { try { const d = JSON.parse(cv.dataset.av); drawAvatar(cv, d.l, d.k, d.n, !!d.f); } catch (e) { } }); }
  function memLook(x) { const v = V(); if (x.kind === 'pl') { const p = vP(x.pid); return { l: (p && p.lk) || x.look || defLook(x.id), k: p && vC(p.club) ? { c1: vC(p.club).c1, c2: vC(p.club).c2 } : null, n: p ? p.num : null }; } const c = x.cid && vC(x.cid); return { l: x.look || defLook(x.id), k: c ? { c1: c.c1, c2: c.c2 } : null, n: null }; }
  function custOpen() {
    const m = me(), v = V(); if (!m) return; const p = m.kind === 'pl' ? vP(m.pid) : null, c = m.kind === 'mg' && m.cid ? vC(m.cid) : null;
    S.cust = { look: Object.assign({}, (p && p.lk) || m.look || defLook(myId)), num: p ? p.num : 0, fn: p ? p.fn : '', ln: p ? p.ln : '', nick: m.name, kit: c ? { c1: c.c1, c2: c.c2 } : null };
    renderCust();
  }
  function renderCust() {
    const m = me(), C = S.cust, p = m.kind === 'pl' ? vP(m.pid) : null, club0 = p ? vC(p.club) : vC(m.cid), kit = C.kit || { c1: club0.c1, c2: club0.c2 };
    modal(`<h2>Personalizar</h2><div class="onlcust"><div class="onlcustpv">${avHtml(C.look, kit, p ? C.num : null, 120, true)}<button class="btn" data-onl="custlook">✨ Editar visual</button></div><div class="stack">
      <label class="lbl">Apelido na liga</label><input id="cu-nick" class="input" maxlength="18" value="${h(C.nick)}">
      ${p ? `<div class="grid2"><div><label class="lbl">Nome</label><input id="cu-fn" class="input" maxlength="14" value="${h(C.fn)}"></div><div><label class="lbl">Sobrenome</label><input id="cu-ln" class="input" maxlength="16" value="${h(C.ln)}"></div></div><label class="lbl">Número da camisa</label><input id="cu-num" class="input" type="number" min="1" max="99" value="${C.num || 10}" style="max-width:110px">` : ''}
      ${C.kit ? `<span class="lbl">Uniforme do clube · cor principal</span><div class="onlkit">${KITC.map(x => `<button data-onl="kitc" data-k="c1" data-v="${x}" style="background:${x}" aria-pressed="${C.kit.c1 === x}"></button>`).join('')}</div><span class="lbl">Cor secundária</span><div class="onlkit">${KITC.map(x => `<button data-onl="kitc" data-k="c2" data-v="${x}" style="background:${x}" aria-pressed="${C.kit.c2 === x}"></button>`).join('')}</div><div class="row" style="gap:8px">${badge(Object.assign({}, club0, C.kit, { pk: null }), 40)}<small class="mut">O escudo e o uniforme do ${h(club0.name)} mudam para todos na liga.</small></div>` : ''}
    </div></div><div class="row" style="margin-top:12px"><button class="btn ghost" data-act="close-modal">Cancelar</button><button class="btn primary" data-onl="custsave">Salvar</button></div>`);
    setTimeout(paintAv, 0);
  }
  function custGrab() { const C = S.cust, g = id => ($o(id) || {}).value; if (g('#cu-nick') != null) C.nick = g('#cu-nick'); if (g('#cu-fn') != null) C.fn = g('#cu-fn'); if (g('#cu-ln') != null) C.ln = g('#cu-ln'); if (g('#cu-num') != null) C.num = +g('#cu-num'); }
  function custLook() {
    custGrab(); const m = me(), C = S.cust, p = m.kind === 'pl' ? vP(m.pid) : null, club0 = p ? vC(p.club) : vC(m.cid), kit = C.kit || { c1: club0.c1, c2: club0.c2 }; const lk = Object.assign({}, C.look);
    closeModal(); lookEditor(lk, { coach: m.kind === 'mg', kit, num: p ? C.num : null, name: m.kind === 'pl' ? (C.fn + ' ' + C.ln) : C.nick, sub: m.kind === 'pl' ? POSN[p.pos] + ' · ' + club0.name : 'Técnico · ' + club0.name, done: () => { C.look = Object.assign({}, lk); renderCust(); }, cancel: () => renderCust() });
  }
  function custSave() { custGrab(); const C = S.cust; closeModal(); send({ t: 'custom', look: C.look, num: C.num, fn: C.fn, ln: C.ln, nick: C.nick, kit: C.kit }); try { localStorage.setItem(LSNAME, String(C.nick || '').slice(0, 18)); } catch (e) { } toast('Personalização salva.'); }
  /* ---------- jogar a partida da rodada com o motor do jogo ---------- */
  function playMine() {
    const v = V(), m = me(); if (!v || !m || S.live) return; const cid = memClub(m), f = nextFx(cid); if (!f) return;
    const src = S.role === 'host' || S.role === 'cloud' ? W : wLoad(S.code); if (!src) { toast('A cópia da liga ainda está chegando. Tente de novo em alguns segundos.'); return; }
    if (typeof QM !== 'undefined' && QM) return; if (m.kind === 'pl' && vP(m.pid) && vP(m.pid).inj) { toast('Você está machucado nesta rodada.'); return; }
    const w = JSON.parse(JSON.stringify(src)); try { saveFlush(); } catch (e) { }
    QM = { prevG: G, prevSlot: SLOT, side: 0, h: f[0], a: f[1], onl: { r: v.round, h: f[0], a: f[1], us: f[0] === cid ? 0 : 1, title: v.lgn + ' · Rodada ' + (v.round + 1) + ' · Liga online', pid: m.kind === 'pl' ? m.pid : null } };
    try {
      G = w; G.user = null; G.mgr = null; G.news = G.news || []; G.comps = G.comps || {}; strCache.key = ''; try { attrCache.clear(); } catch (e) { }
      mgrInit(cid, m.name || 'Rodix'); const M = G.mgr; M.quick = true; const mm = v.mem[myId];
      if (m.kind === 'mg') { M.form = mm.form; M.tac = mm.tac; M.sel = (mm.sel || []).filter(id => G.players[id] && G.players[id].club === cid); }
      let pr = m.kind === 'pl' ? G.players[m.pid] : null; let xi = mgrXI(cid);
      if (pr && !xi.includes(pr)) { const slots = mgSlots(M.form), sel = xi.map(p => p.id); let k = slots.findIndex((s2, i) => s2 === pr.pos); if (k < 0) k = slots.findIndex(s2 => posNear(s2, pr.pos)); if (k < 0) k = slots.length - 1; sel[k] = pr.id; M.sel = sel; xi = mgrXI(cid); }
      if (!pr) pr = xi.filter(p => ['ATA', 'PON', 'MEI'].includes(p.pos)).sort((a, b) => b.ovr - a.ovr)[0] || xi.find(p => p.pos !== 'GOL');
      M.playAs = pr.id; M.dummy = G.user.pid; if (!pr.a) pr.a = Object.assign({}, attrsOf(pr)); pr.u = 1; pr.num = pr.num || 10; G.user.pid = pr.id; strCache.key = '';
      startPlayed('quick'); try { feedMsg(m.kind === 'pl' ? 'Você está em campo! Comande o jogador com a bola.' : 'Você comanda o time: o jogador com a bola é seu.'); } catch (e) { }
    } catch (e) { console.error(e); const prev = QM; QM = null; if (prev) { G = prev.prevG; SLOT = prev.prevSlot; } strCache.key = ''; toast('Não deu para abrir a partida.'); open(); }
  }
  function played(res) {
    open(); if (!res) return; const v = V();
    if (!v || v.round !== res.r) { toast('A rodada já foi jogada enquanto você estava em campo: o placar não valeu.'); return; }
    send(Object.assign({ t: 'played' }, res)); toast('Placar enviado: ' + res.hg + ' × ' + res.ag + '. Vale para a rodada!');
  }
  /* ---------- rodada ao vivo ---------- */
  function liveStart(m) {
    const v = V(); let ov = $o('#onl-live'); if (!ov) { ov = document.createElement('div'); ov.id = 'onl-live'; document.body.appendChild(ov); }
    ov.hidden = false; try { navigator.vibrate && navigator.vibrate(60); } catch (e) { }
    const L0 = S.live && S.live.r === m.r ? S.live : null; S.live = m; m.htc = L0 ? L0.htc : null;
    const t0 = performance.now(), DUR = S.test ? 400 : 11000, a0 = m.half === 2 ? 45 : 0, a1 = m.half === 2 ? 93 : 45;
    const nmOf = id => { const p = v && v.P[id]; return p ? nm(p) : ''; };
    const rel = m.fx.filter(f => f.rel), oth = m.fx.filter(f => !f.rel), myF = m.half === 1 ? rel.find(f => f.mg.includes(myId)) : null;
    let htEnd = 0;
    const draw = () => {
      if (S.live !== m) return; const k = Math.min(1, (performance.now() - t0) / DUR), min = Math.round(a0 + (a1 - a0) * k);
      const row = (f, big) => { const ev = f.ev.filter(e => e.m <= min), hg = ev.filter(e => e.sd === 0).length, ag = ev.filter(e => e.sd === 1).length, ln = ev.slice(-2).reverse().map(e => `⚽ ${e.m}' ${h(nmOf(e.s))}`).join(' · '), hot = ev.length && min - ev[ev.length - 1].m < 4 && k < 1;
        return `<div class="olrow ${big ? 'big' : ''} ${hot ? 'hot' : ''}"><span class="t r">${h(vC(f.h) ? vC(f.h).name : '')} ${bdg(f.h, big ? 26 : 18)}</span><b>${hg} – ${ag}</b><span class="t">${bdg(f.a, big ? 26 : 18)} ${h(vC(f.a) ? vC(f.a).name : '')}</span>${big ? `<small>${f.jog && v && v.mem[f.jog] ? '🎮 jogada por ' + h(v.mem[f.jog].name) + (ln ? ' · ' : '') : ''}${ln}</small>` : ''}</div>`; };
      let foot = '';
      if (k >= 1 && m.half === 1) {
        if (!htEnd) htEnd = performance.now() + (S.test ? 300 : 12000); const left = Math.max(0, Math.ceil((htEnd - performance.now()) / 1000));
        foot = myF ? `<div class="olht"><b>Intervalo: mude o estilo para o 2º tempo</b><div class="seg onlseg">${Object.keys(MG_TAC).map(t => `<button data-onl="ht" data-v="${t}" aria-pressed="${(m.htc || (me() && me().tac)) === t}">${MG_TAC[t].n}</button>`).join('')}</div><small class="mut">${m.htc ? 'Escolha enviada. ' : ''}O 2º tempo começa em ${left}s.</small></div>` : `<div class="olht"><b>Intervalo</b><small class="mut">Os técnicos estão ajustando os times… ${left}s</small></div>`;
        if (!left && performance.now() > htEnd + 10000) foot += `<div class="row" style="justify-content:center;margin-top:8px"><button class="btn ghost" data-onl="liveforce">O anfitrião não respondeu. Fechar</button></div>`;
      } else if (k >= 1) foot = `<div class="row" style="justify-content:center;margin-top:10px"><button class="btn primary" data-onl="liveskip">Ver como foi</button></div>${bestHtml()}`;
      ov.innerHTML = `<div class="olbox"><div class="olhead"><b>RODADA ${m.r + 1} · AO VIVO</b><span class="olmin">${k >= 1 ? (m.half === 1 ? 'INTERVALO' : 'FIM') : min + "'"}</span></div><div class="olbar"><i style="width:${(a0 + (a1 - a0) * k) / 93 * 100}%"></i></div>${rel.map(f => row(f, 1)).join('')}${foot}${oth.length ? `<div class="lbl" style="margin:8px 0 4px">Outros jogos</div>${oth.map(f => row(f, 0)).join('')}` : ''}</div>`;
      if (k < 1 || (m.half === 1)) setTimeout(() => requestAnimationFrame(draw), k < 1 ? 250 : 500);
    };
    draw();
  }
  function bestHtml() {
    const v = V(), B = v && v.last && v.last.best; if (!B || !B.cr) return '';
    const p = v.P[B.cr[0]]; if (!p) return '';
    return `<div class="olbest"><span class="lbl">Craque da rodada</span><div class="row" style="gap:10px;justify-content:center">${bdg(p.club, 30)}<b style="font-size:18px">${h(p.fn + ' ' + p.ln)}${p.om ? ' <i class="chip acc">amigo</i>' : ''}</b><b class="olnote" style="color:${attrCol(B.cr[1] * 10)}">${B.cr[1].toFixed(1)}</b></div></div>`;
  }
  function liveEnd() { if (S.live && S.live.half === 1) return; S.live = null; const ov = $o('#onl-live'); if (ov) ov.hidden = true; S.tab = 'rod'; render(); }
  /* ---------- cliques ---------- */
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-onl]'); if (!b) return; e.preventDefault(); const a = b.dataset.onl, val = b.dataset.v;
    const nameIn = $o('#onl-name'); if (nameIn && nameIn.value.trim()) { try { localStorage.setItem(LSNAME, nameIn.value.trim().slice(0, 18)); } catch (er) { } }
    switch (a) {
      case 'exit': if (S.live) return; if (S.role === 'cloud') { cloudClose(); S.role = null; S.v = null; W = null; } S.creating = false; show('s-menu'); break;
      case 'create': if (!myName()) { S.msg = 'Digite seu nome primeiro.'; return render(); } W = null; S.msg = ''; if (cloudOn()) { S.creating = true; S.code = codeNew(); render(); } else { hostOpen(); render(); } break;
      case 'openl': { if (!myName()) { S.msg = 'Digite seu nome primeiro.'; return render(); } const cp0 = wLoad(val); if (cloudOn() && (!cp0 || cp0.cloud)) cloudOpen(val); else openLeague(val); break; }
      case 'takeover': { const cp = wLoad(S.code); if (!cp) return; S.canHost = false; S.msg = ''; hostOpen(cp); broadcast(); render(); break; }
      case 'lg': if (S.creating) { S.creating = false; cloudOpen(S.code, val); } else { wNew(val); broadcast(); } break;
      case 'join': { const c = ($o('#onl-code') || {}).value || ''; if (!myName()) { S.msg = 'Digite seu nome primeiro.'; return render(); } if (c.trim().length < 5) { S.msg = 'Digite o código de 5 letras.'; return render(); } if (cloudOn()) cloudOpen(c.trim().toUpperCase()); else guestJoin(c); break; }
      case 'rejoin': guestJoin(S.code); break;
      case 'tab': S.tab = val; render(); break;
      case 'sk': S.setup.kind = val; S.setup.cid = null; render(); break;
      case 'spos': S.setup.fn = ($o('#onl-fn') || {}).value || S.setup.fn; S.setup.ln = ($o('#onl-ln') || {}).value || S.setup.ln; S.setup.pos = val; render(); break;
      case 'scl': S.setup.fn = ($o('#onl-fn') || {}).value || S.setup.fn; S.setup.ln = ($o('#onl-ln') || {}).value || S.setup.ln; S.setup.cid = val; render(); break;
      case 'confirm': { const k = S.setup; if (k.kind === 'pl') { k.fn = ($o('#onl-fn') || {}).value || k.fn; k.ln = ($o('#onl-ln') || {}).value || k.ln; if (!k.fn.trim()) { S.msg = 'Digite o nome do jogador.'; return render(); } } S.msg = ''; send({ t: 'pick', kind: k.kind, cid: k.cid, pos: k.pos, fn: k.fn.trim(), ln: k.ln.trim() }); break; }
      case 'newclub': send({ t: 'newclub', cid: val }); break;
      case 'ready': send({ t: 'ready', v: !me().ready }); break;
      case 'start': send({ t: 'start' }); break;
      case 'focus': send({ t: 'focus', k: val }); break;
      case 'list': send({ t: 'list', v: !me().list }); break;
      case 'form': send({ t: 'tac', form: val, tac: me().tac }); break;
      case 'tac': send({ t: 'tac', form: me().form, tac: val }); break;
      case 'pin': send({ t: 'pin', pid: val }); break;
      case 'resign': if (confirmOnce(b)) send({ t: 'resign' }); break;
      case 'mpos': S.mkt.pos = val; S.mkt.q = ($o('#onl-q') || {}).value || ''; render(); break;
      case 'bid': send({ t: 'bid', pid: val, fee: +b.dataset.f }); toast('Proposta enviada.'); break;
      case 'resp': send({ t: 'resp', oid: val, ok: b.dataset.ok === '1' }); break;
      case 'clr': send({ t: 'clrerr' }); if (me()) me().err = null; render(); break;
      case 'quick': send({ t: 'chat', x: val }); break;
      case 'chat': { const i = $o('#onl-msg'); if (i && i.value.trim()) { send({ t: 'chat', x: i.value }); i.value = ''; } break; }
      case 'liveskip': liveEnd(); break;
      case 'goliga': closeModal(); open(); break;
      case 'coophost': coopHost(); break;
      case 'coopjoin': if (typeof COOP !== 'undefined') { COOP.guestJoin(val); toast('Entrando na partida…'); setTimeout(() => { try { closeModal(); } catch (e) { } render(); }, 4000); } break;
      case 'coopstop': if (typeof COOP !== 'undefined') COOP.reset(); send({ t: 'coop', code: '' }); break;
      case 'custom': custOpen(); break;
      case 'kitc': S.cust.kit[b.dataset.k] = val; renderCust(); break;
      case 'custlook': custLook(); break;
      case 'custsave': custSave(); break;
      case 'play': playMine(); break;
      case 'liveforce': S.live = null; { const ov = $o('#onl-live'); if (ov) ov.hidden = true; } render(); break;
      case 'ht': if (S.live) { S.live.htc = val; send({ t: 'ht', tac: val }); } break;
      case 'multi': send({ t: 'multi', n: 5 }); break;
      case 'kick': if (confirmOnce(b)) send({ t: 'kick', id: val }); break;
    }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target && e.target.id === 'onl-msg') { const i = e.target; if (i.value.trim()) { send({ t: 'chat', x: i.value }); i.value = ''; } } if (e.key === 'Enter' && e.target && e.target.id === 'onl-q') { S.mkt.q = e.target.value; render(); } });
  function confirmOnce(b) { if (b.dataset.sure) return true; b.dataset.sure = '1'; b.textContent = 'Toque de novo para confirmar'; setTimeout(() => { delete b.dataset.sure; }, 4000); return false; }
  const _act = act; act = function (mid, a) { if (a && a.t === 'clrerr') { if (W && W.mem[mid]) W.mem[mid].err = null; return; } if (W && W.mem[mid] && a.t !== 'hi') W.mem[mid].err = null; return _act(mid, a); };
  /* ---------- menu ---------- */
  function menu() {
    const g = $o('#s-menu .tilegrid3'); if (!g || $o('#onl-tile')) return;
    const b = document.createElement('button'); b.className = 'tile'; b.id = 'onl-tile'; b.addEventListener('click', open);
    b.innerHTML = '<i data-ico="crown"></i><span><b>Online</b><small>Liga e partidas com até 8 amigos</small></span>'; g.insertBefore(b, g.firstChild);
    const hideCoop = () => { const c = $o('#coop-tile'); if (c) c.style.display = 'none'; }; hideCoop(); setTimeout(hideCoop, 0); try { paintIcons(); } catch (e) { }
  }
  function chooser() {
    modal(`<h2>Jogar online</h2><div class="onlchoose"><button class="onlch" data-onl="goliga"><b>🏆 Liga com amigos</b><span>Carreira de jogador ou técnico na mesma liga, até 8 amigos. Fica salva na nuvem: cada um entra quando quiser, as rodadas são ao vivo e dá para jogar as partidas.</span></button>
      <button class="onlch" data-act="coop-open"><b>🎮 Co-op ao vivo</b><span>Joga junto agora, na mesma partida, com até 2 amigos, usando a sua carreira.</span></button></div><div class="row"><button class="btn ghost" data-act="close-modal">Voltar</button></div>`);
  }
  menu();
  return { S, open, render, played, get W() { return W; },
    _test: { on() { S.test = true; }, host(lg) { S.test = true; try { localStorage.setItem(LSNAME, 'Host'); } catch (e) { } hostOpen(); wNew(lg || 'BRA1'); broadcast(); },
      link(id) { const l = { id: null, send: m => { (window.__onlOut = window.__onlOut || []).push({ to: id, m: JSON.parse(JSON.stringify(m)) }); } }; l.key = id; S.links.push(l); return true; },
      hostRecv(id, m) { const l = S.links.find(x => x.key === id); hostRecv(l, m); },
      guest(code, name) { S.test = true; try { localStorage.setItem(LSNAME, name); } catch (e) { } guestJoin(code); S.msg = ''; S.up = { send: x => { (window.__onlOut = window.__onlOut || []).push({ m: JSON.parse(JSON.stringify(x)) }); } }; S.up.send({ t: 'hi', id: myId, name }); },
      guestRecv, myId: () => myId, send, liveEnd, copies: () => S.copies || {}, open: openLeague, reset() { netReset(); S.role = null; S.v = null; W = null; },
      cloud: { open: (c, lg) => cloudOpen(c, lg), round: () => cloudRound(), act: a => cloudAct(a) },
      hiAgain() { const cp = wLoad(S.code); S.up.send({ t: 'hi', id: myId, name: myName(), ver: cp ? cp.ver || 0 : 0 }); } } };
})();
