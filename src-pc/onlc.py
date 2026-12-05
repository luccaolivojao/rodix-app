# Carreira online unificada (Edição Creators): jogador online personalizado + carreira do grupo + amigos no elenco
TUT = r'''  const TUT = [
    ['🧑', 'Crie o seu jogador online', 'Em <b>Carreira online</b>, toque em <b>Criar meu jogador</b>: nome, nacionalidade, posição, número, estilo e visual. Ele é o seu jogador em todas as partidas online e evolui a cada jogo.'],
    ['🏟️', 'Carreira do grupo', 'Um de vocês toca em <b>Nova carreira online</b> e escolhe o clube. Ele vira o <b>dono da carreira</b> e a sala abre sozinha com um código de 4 letras.'],
    ['📤', 'Chame os amigos', 'Mande o código (botão <b>Chamar amigos</b>). Os amigos abrem <b>Carreira online</b>, digitam o código e tocam em <b>Entrar</b>. Cabem 3 pessoas.'],
    ['👕', 'Todos no mesmo time', 'O jogador de cada amigo entra no elenco do clube do dono da carreira, com o nome, o número e o visual que ele criou, e começa entre os titulares.'],
    ['✅', 'Todo mundo dá Pronto', 'O dono joga a carreira normalmente. Ao tocar em <b>Jogar momentos</b>, os amigos recebem um aviso e tocam em <b>Pronto</b>.'],
    ['🎮', 'Cada um controla o seu', 'Nos lances, cada um controla o próprio jogador. Use o 😀 para mandar reações. Se a conexão cair, o jogo reconecta sozinho.'],
    ['📈', 'Evolução', 'Jogos, gols e assistências vão para o seu jogador online, e o overall sobe com os jogos. Para continuar a carreira do grupo, o dono toca em <b>Continuar</b> e a sala abre de novo.']];
'''

OCX = r'''
/* ===== Carreira online: tudo num lugar só (jogador online, carreira do grupo, amigos no elenco) ===== */
const OCX = (function () {
  const K = 'rodix_onl_me'; let mode = null, next = null, autoG = null, mt = null;
  const load = () => { try { return JSON.parse(localStorage.getItem(K) || 'null'); } catch (e) { return null; } };
  const save = m => { try { localStorage.setItem(K, JSON.stringify(m)); } catch (e) {} };
  function cid() { let c = null; try { c = localStorage.getItem('rodix_onl_cid'); if (!c) { c = 'c' + Math.random().toString(36).slice(2, 12); localStorage.setItem('rodix_onl_cid', c); } } catch (e) {} return c || 'c' + Math.random().toString(36).slice(2, 12); }
  const me = () => load();
  function prof() { const m = load(); if (!m) return { cid: cid(), name: 'Convidado' }; const c = m.cfg; return { cid: cid(), name: (c.fn + ' ' + c.ln).trim(), fn: c.fn, ln: c.ln, nat: c.nat, age: c.age, pos: c.pos, num: c.num, look: c.look, ovr: m.ovr, pot: m.pot, foot: c.foot, height: c.height, weight: c.weight }; }
  const kitOf = c => { const n = typeof NATIONS !== 'undefined' && NATIONS[c.nat]; return n ? { c1: n.c1, c2: n.c2 || '#ffffff' } : { c1: '#1d6b4f', c2: '#ffffff' }; };
  const role = () => (typeof COOP !== 'undefined' && COOP.C.role) || null;
  async function open() {
    let list = []; try { list = (await Store.all()).filter(s => s.meta && s.meta.onl).sort((a, b) => (b.meta.saved || 0) - (a.meta.saved || 0)); } catch (e) {}
    const m = load(), c = m && m.cfg, r = role();
    const card = m ? `<div class="occard"><canvas id="ocav" width="130" height="160"></canvas><div class="ocinfo"><small>${tr('Seu jogador online')}</small><b>${esc(c.fn + ' ' + c.ln)}</b><span>${esc(tr(POSN[c.pos]))} · #${c.num} · ${c.age} ${tr('anos')}</span><div class="ocstat"><span><b>${m.ovr}</b>OVR</span><span><b>${m.st.j}</b>${tr('Jogos')}</span><span><b>${m.st.g}</b>${tr('Gols')}</span><span><b>${m.st.a}</b>${tr('Assist.')}</span></div><button class="btn sm" data-act="onl-edit">✏️ ${tr('Personalizar jogador')}</button></div></div>`
      : `<div class="occard empty"><div><b>${tr('Crie o seu jogador online')}</b><p class="mut">${tr('Nome, posição, número e visual. É ele que você controla nas partidas com os amigos, e ele evolui a cada jogo.')}</p><button class="btn pri" data-act="onl-edit">🧑 ${tr('Criar meu jogador')}</button></div></div>`;
    const inRoom = r ? `<div class="ocroom">🟢 ${r === 'host' ? tr('Sala aberta') + ': <b>' + esc(COOP.C.code) + '</b>' : tr('Você está na sala') + ' <b>' + esc(COOP.C.code) + '</b>'} <button class="btn sm" data-act="onl-room">${tr('Ver sala')}</button></div>` : '';
    modal(`<div class="oc"><div class="cxhead"><h2>🌐 ${tr('Carreira online')}</h2><button class="btn sm ghost" data-act="coop-tut">❓ ${tr('Como funciona')}</button></div>${inRoom}${card}
      <span class="lbl">${tr('Carreira do grupo')} · ${tr('você é o dono')}</span>
      <div class="stack">${list.map(s => `<button class="btn ocsave" data-act="onl-cont" data-slot="${s.slot}">▶ <b>${esc(s.meta.club)}</b> · ${esc(s.meta.season)} · ${tr('sem.')} ${s.meta.week}</button>`).join('')}<button class="btn ${list.length ? '' : 'pri'}" data-act="onl-new">➕ ${tr('Nova carreira online')}</button></div>
      <span class="lbl">${tr('Jogar na carreira de um amigo')}</span>
      <div class="row ocjoin"><input id="ocode" maxlength="4" autocapitalize="characters" placeholder="ABCD" class="cxin"><button class="btn pri" data-act="onl-join">${tr('Entrar')}</button></div>
      <p id="coopmsg" class="mut" style="text-align:center;margin:4px 0"></p>
      <p class="fine">${tr('Na carreira de um amigo, o seu jogador entra no elenco do time dele e cada um controla o próprio jogador. Jogos, gols e evolução ficam no seu jogador online.')}</p>
      <div class="row"><button class="btn ghost" data-act="close-modal" style="flex:1">${tr('Fechar')}</button></div></div>`);
    setTimeout(() => { try { $('#modal-box').classList.add('wide'); } catch (e) {} }, 0);
    if (m) try { drawAvatar($('#ocav'), c.look, kitOf(c), c.num, true); } catch (e) {}
    try { if (!localStorage.getItem('rodix_onl_tut')) { localStorage.setItem('rodix_onl_tut', '1'); localStorage.setItem('rodix_coop_tut', '1'); setTimeout(() => { const b = document.querySelector('[data-act="coop-tut"]'); b && b.click(); }, 60); } } catch (e) {}
  }
  function retitle() { document.querySelectorAll('#s-create h1, #s-create h2, #s-create .lbl, #s-create .kicker, #s-create small').forEach(el => { if (/passo 1 de 3|step 1 of 3/i.test(el.textContent)) el.textContent = tr('Carreira online') + ' · ' + tr('seu jogador'); if (/^\s*(Crie seu jogador|Create your player)\s*$/i.test(el.textContent)) el.textContent = tr('Seu jogador online'); }); }
  function edit(nx) { closeModal(); mode = 'profile'; next = nx || null; const m = load(); CR = m ? Object.assign(defaultCreate(), JSON.parse(JSON.stringify(m.cfg))) : defaultCreate(); CR.rec = false; renderCreate(); show('s-create'); retitle(); }
  function lookDone() {
    if (mode !== 'profile') return false;
    const prev = load(), keys = ['fn', 'ln', 'nat', 'age', 'pos', 'style', 'height', 'weight', 'foot', 'num', 'look'], cfg = {}; keys.forEach(k => cfg[k] = JSON.parse(JSON.stringify(CR[k])));
    cfg.fn = String(cfg.fn || 'Jogador').trim(); cfg.ln = String(cfg.ln || 'Online').trim();
    const ovr = prev ? prev.ovr : Math.min(70, startOvr(cfg.age) + 2), m = { cfg, ovr, pot: prev ? prev.pot : Math.min(92, ovr + 22), st: prev ? prev.st : { j: 0, g: 0, a: 0 }, xp: prev ? prev.xp || 0 : 0 };
    save(m); mode = null; const nx = next; next = null;
    try { if (typeof COOP !== 'undefined' && COOP.C.role === 'guest' && COOP.C.ready) COOP.sendProfile(); } catch (e) {}
    if (nx === 'new') { newCareer(); return true; }
    show('s-menu'); toast(tr('Jogador online salvo!')); open(); return true;
  }
  function newCareer() { const m = load(); if (!m) { edit('new'); return; } closeModal(); CR = Object.assign(defaultCreate(), JSON.parse(JSON.stringify(m.cfg))); CR.rec = false; CR.base = false; DF = 'semi'; newWorld(); CP = { co: 'BRA', lg: 'BRA3', club: null }; mode = 'career'; renderDiff(); show('s-diff'); }
  function isCareer() { return mode === 'career'; }
  function begun(p) { mode = null; G.online = 1; const m = load(); if (m) { m.ovr = p.ovr; m.pot = Math.max(m.pot, p.pot || 0); save(m); } }
  /* amigo conectado: o jogador dele entra (ou volta) para o elenco do clube do dono */
  function friend(pr) {
    if (typeof G === 'undefined' || !G || !G.online || !pr || !pr.cid || !pr.pos) return;
    const uc = (G.user && G.user.contract && G.user.contract.club) || (G.mgr && G.mgr.club); if (!uc) return;
    let p = Object.values(G.players).find(q => q && q.onl === pr.cid);
    if (!p) { p = newPlayer({ fn: pr.fn || pr.name, ln: pr.ln || '', nat: pr.nat || 'BRA', age: pr.age || 20, pos: pr.pos, ovr: pr.ovr || 60, pot: pr.pot || 80, club: null, look: pr.look, num: pr.num, onl: pr.cid, foot: pr.foot, height: pr.height, weight: pr.weight, a: genAttrs(pr.ovr || 60, pr.pos, 777 + G.nextP) }); moveClub(p, uc); try { addNews(fullName(p) + ' ' + tr('chega ao elenco: jogador online de um amigo.'), 'good'); } catch (e) {} }
    else { if (p.club !== uc) moveClub(p, uc); Object.assign(p, { fn: pr.fn || p.fn, ln: pr.ln != null ? pr.ln : p.ln, look: pr.look || p.look, num: pr.num || p.num, pos: pr.pos || p.pos }); if ((pr.ovr || 0) > p.ovr) { p.a = genAttrs(pr.ovr, p.pos, 777 + (p.n || 1)); p.ovr = pr.ovr; } }
    p.inj = 0; p.sus = 0; try { strCache.key = ''; attrCache.clear(); } catch (e) {} try { saveGame(true); } catch (e) {}
  }
  const isOn = c => typeof COOP !== 'undefined' && COOP.C.role === 'host' && COOP.C.slots.some(s => s.ready && s.prof && s.prof.cid === c);
  const snapP = p => p ? { ap: (p.s && p.s.ap) || 0, g: (p.s && p.s.g) || 0, a: (p.s && p.s.a) || 0 } : null;
  function summary(d, m, up, o0) {
    const c = m.cfg, win = d.sc[0] > d.sc[1], draw = d.sc[0] === d.sc[1], xp = Math.round(((m.xp || 0) / 9) * 100);
    modal(`<div class="ocsum"><div class="ocsum-top"><span class="ocsum-tag ${win ? 'w' : draw ? 'd' : 'l'}">${tr(win ? 'Vitória' : draw ? 'Empate' : 'Derrota')}</span><h2>${esc(d.tn[0])} <b>${d.sc[0]} – ${d.sc[1]}</b> ${esc(d.tn[1])}</h2></div>
      <div class="ocsum-mid"><canvas id="ocsumav" width="120" height="150"></canvas><div class="ocsum-r"><small>${tr('Sua nota')}</small><b class="${d.r >= 7.5 ? 'hi' : d.r < 6 ? 'lo' : ''}">${d.ap ? d.r.toFixed(1) : '–'}</b><span>${esc(c.fn + ' ' + c.ln)} · ${esc(tr(POSN[c.pos]))}</span></div></div>
      <div class="ocstat"><span><b>${d.g}</b>${tr('Gols')}</span><span><b>${d.a}</b>${tr('Assist.')}</span><span><b>${m.st.j}</b>${tr('Jogos')}</span><span><b>${m.ovr}${up ? ' ▲' : ''}</b>OVR</span></div>
      <div class="ocxp"><small>${tr('Evolução')} · OVR ${m.ovr} → ${Math.min(m.pot, m.ovr + 1)}</small><i style="width:${Math.max(3, Math.min(100, xp))}%"></i></div>
      <button class="btn pri" data-act="close-modal" style="width:100%;margin-top:10px">${tr('Continuar')}</button></div>`);
    try { drawAvatar($('#ocsumav'), c.look, kitOf(c), c.num, true); } catch (e) {}
  }
  function addStats(d) {
    const m = load(); if (!m || !d) return; const ap = Math.max(0, d.ap | 0), g = Math.max(0, d.g | 0), a = Math.max(0, d.a | 0); if (!ap && !g && !a) return;
    m.st.j += ap; m.st.g += g; m.st.a += a; m.xp = (m.xp || 0) + ap * 3 + g * 2 + a; let up = 0; while (m.xp >= 9 && m.ovr < m.pot) { m.xp -= 9; m.ovr++; up++; } save(m);
    if (d.sc && typeof COOP !== 'undefined' && COOP.C.role === 'guest') { summary(d, m, up); return; }
    toast(tr('Seu jogador online') + ': ' + (g ? '+' + g + ' ' + tr('gol(s)') + ' · ' : '') + (a ? '+' + a + ' ' + tr('assist.') + ' · ' : '') + 'OVR ' + m.ovr + (up ? ' ▲' : ''));
  }
  setInterval(() => { try {
    if (typeof G === 'undefined' || typeof COOP === 'undefined') return; const cs = typeof curScreen !== 'undefined' ? curScreen : '';
    if (G && G.online && cs === 's-hub' && !COOP.C.role && autoG !== G) { autoG = G; COOP.hostStart(); }
    let pill = document.getElementById('ocpill'); if (!pill) { pill = document.createElement('button'); pill.id = 'ocpill'; pill.dataset.act = 'onl-room'; document.body.appendChild(pill); }
    const showP = G && G.online && cs === 's-hub' && COOP.C.role === 'host' && document.getElementById('modal').hidden; pill.hidden = !showP; document.body.classList.toggle('oconl', !!(G && G.online));
    if (COOP.C.role === 'guest' && cs === 's-hub') show('s-menu');
    if (showP) { const n = COOP.C.slots.filter(s => s.ready).length; pill.innerHTML = `🌐 ${tr('Sala')} <b>${esc(COOP.C.code || '…')}</b> · ${n} ${tr(n === 1 ? 'amigo' : 'amigos')}`; }
    if (G && G.online && COOP.C.role === 'host') {
      const MC = cs === 's-match' && typeof MU !== 'undefined' && MU && MU.post;
      if (MC && mt !== MC) { mt = MC; const us = MC.uSide == null ? 0 : MC.uSide, t = MC.teams[us], gl = MC.goals[us] || [], inXI = id => (t.xi || []).concat(t.subOff || []).some(q => q && q.id === id);
        const gf = MC.score[us], ga = MC.score[1 - us], res = gf > ga ? 0.5 : gf < ga ? -0.4 : 0.1, tn = [t.name || '', (MC.teams[1 - us] || {}).name || ''];
        const sum = id => { const g = gl.filter(x => x.s === id).length, a = gl.filter(x => x.a === id).length, ap = inXI(id) ? 1 : 0; return { ap, g, a, r: ap ? Math.round(Math.max(5, Math.min(10, 6.2 + g * 1.1 + a * 0.6 + res + (ga === 0 ? 0.3 : 0))) * 10) / 10 : 0, sc: [gf, ga], tn }; };
        COOP.C.slots.forEach(s => { const c = s.prof && s.prof.cid; if (!c) return; const p = Object.values(G.players).find(q => q && q.onl === c); if (!p) return; try { s.tr.send(Object.assign({ t: 'ost' }, sum(p.id))); } catch (e) {} });
        try { const d = sum(up().id); if (MC.on != null && MC.on < 0) d.ap = 0; addStats(d); const m = load(); if (m) { m.ovr = up().ovr; save(m); } } catch (e) {} }
      if (cs !== 's-match') mt = null;
    }
  } catch (e) {} }, 1000);
  document.addEventListener('click', e => {
    const g0 = e.target.closest && e.target.closest('[data-act="play"],[data-act="sim"],[data-m="playas"],[data-act="mgr-play"],[data-act="mgr-watch"],[data-act="adv"],[data-act="advance"]');
    if (g0 && typeof COOP !== 'undefined' && COOP.C.role === 'guest' && !(typeof curScreen !== 'undefined' && curScreen === 's-match')) { e.preventDefault(); e.stopPropagation(); toast(tr('Você está na sala de um amigo. Saia da sala para jogar a sua carreira.')); try { COOP.lobby(); } catch (x) {} return; }
    const b = e.target.closest && e.target.closest('[data-act]'); if (!b) return; const a = b.dataset.act;
    if (a === 'to-menu' && mode) { mode = null; next = null; setTimeout(open, 60); return; }
    if (!a.startsWith('onl-')) return; e.preventDefault(); e.stopPropagation();
    if (a === 'onl-open') open();
    else if (a === 'onl-edit') edit();
    else if (a === 'onl-new') newCareer();
    else if (a === 'onl-cont') { closeModal(); autoG = null; loadSlot(+b.dataset.slot); }
    else if (a === 'onl-room') { try { COOP.lobby(); } catch (x) {} }
    else if (a === 'onl-join') { if (typeof G !== 'undefined' && G && G.user && !G.online && curScreen === 's-hub') { try { saveGame(true); } catch (x) {} } if (curScreen !== 's-menu') show('s-menu'); const code = (($('#ocode') || {}).value || '').toUpperCase().trim(); if (!load()) { toast(tr('Crie o seu jogador online antes de entrar.')); edit(); return; } if (code.length !== 4) { toast(tr('Digite o código de 4 letras.')); return; } COOP.guestJoin(code); }
  }, true);
  return { open, me, prof, lookDone, isCareer, begun, friend, isOn, addStats, cid, _test: { setMode(v) { mode = v; } } };
})();
'''

CSS = '''.oc .occard{display:flex;gap:14px;align-items:center;padding:12px;margin:8px 0 12px;background:linear-gradient(135deg,rgba(34,197,94,.16),rgba(0,0,0,.2));border:1px solid rgba(74,222,128,.35);border-radius:14px}.oc .occard.empty{justify-content:center;text-align:center}
.oc .occard canvas{width:104px;height:128px;flex:none}.oc .ocinfo{display:flex;flex-direction:column;gap:4px;min-width:0;flex:1}.oc .ocinfo>small{color:#4ade80;font-weight:800;text-transform:uppercase;letter-spacing:.08em;font-size:10px}.oc .ocinfo>b{font-size:20px;line-height:1.1}
.oc .ocstat{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0}.oc .ocstat span{display:flex;flex-direction:column;align-items:center;min-width:44px;padding:4px 5px;background:rgba(0,0,0,.28);border-radius:8px;font-size:10px;opacity:.9}.oc .ocstat b{font-size:17px}
.oc .ocjoin{gap:6px}.oc .ocjoin input{flex:1;text-transform:uppercase;letter-spacing:.3em;text-align:center;font-weight:800}.oc .ocroom{padding:8px 10px;border-radius:10px;background:rgba(34,197,94,.15);display:flex;gap:8px;align-items:center;justify-content:space-between}.oc .ocsave{text-align:left}
body.oconl #coopmode,body.oconl #coopgo{display:none!important}
.ocsum{text-align:center}.ocsum-top h2{margin:6px 0 10px;font-size:20px}.ocsum-top h2 b{display:inline-block;padding:2px 10px;background:#0b1410;border-radius:6px;margin:0 6px}.ocsum-tag{display:inline-block;padding:3px 10px;font:900 11px var(--body);letter-spacing:.12em;text-transform:uppercase;border-radius:4px}.ocsum-tag.w{background:#16a34a}.ocsum-tag.d{background:#64748b}.ocsum-tag.l{background:#b91c1c}
.ocsum-mid{display:flex;gap:16px;align-items:center;justify-content:center}.ocsum-mid canvas{width:96px;height:120px}.ocsum-r{display:flex;flex-direction:column;align-items:flex-start}.ocsum-r small{opacity:.7;text-transform:uppercase;font-size:10px;letter-spacing:.1em}.ocsum-r b{font:900 52px/1 var(--display);color:#facc15}.ocsum-r b.hi{color:#4ade80}.ocsum-r b.lo{color:#f87171}
.ocsum .ocstat{display:flex;gap:6px;justify-content:center;margin:10px 0}.ocsum .ocstat span{display:flex;flex-direction:column;min-width:60px;padding:6px;background:rgba(0,0,0,.3);border-radius:8px;font-size:10px}.ocsum .ocstat b{font-size:20px}
.ocxp{text-align:left}.ocxp small{font-size:11px;opacity:.8}.ocxp i{display:block;height:6px;margin-top:4px;background:linear-gradient(90deg,#22c55e,#a3e635);border-radius:3px}
.cxp.pc{position:relative}.cxp.pc canvas{width:72px;height:90px}.cxp.pc em{font-style:normal;font-size:10px;font-weight:800;color:#4ade80;margin-top:2px}.cxp.pc.host em{color:#facc15}
#ocpill{position:fixed;left:50%;bottom:calc(10px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:61;background:#14532d;color:#fff;border:1px solid #22c55e;border-radius:999px;padding:7px 14px;font:700 13px var(--body);box-shadow:0 4px 14px rgba(0,0,0,.4)}
'''

def apply(s, rep):
    # módulo COOP: textos, tutorial, perfil online e jogador próprio do amigo nos lances
    i = s.index("const COOP = (function () {"); j = s.index("\n})();", i)
    seg = s[i:j].replace("<h2>Co-op online</h2>", "<h2>🌐 Carreira online</h2>").replace("Co-op online → Entrar com código", "Carreira online → digite o código → Entrar").replace("Co-op online → Entrar", "Carreira online → Entrar")
    a = seg.index("  const TUT = ["); b2 = seg.index("  function tut(i)")
    seg = seg[:a] + TUT + seg[b2:]
    s = s[:i] + seg + s[j:]
    s = rep(s, "function sendProfile() { try {", "function sendProfile() { if (typeof OCX !== 'undefined' && OCX.me()) { send({ t: 'prof', p: OCX.prof() }); return; } try {")
    s = rep(s, "if (m.t === 'prof') { slot.prof = m.p || null;", "if (m.t === 'prof') { slot.prof = m.p || null; try { OCX.friend(slot.prof); } catch (x) {}")
    s = rep(s, "else if (m.t === 'emo') showEmo(m);\n    }", "else if (m.t === 'emo') showEmo(m);\n      else if (m.t === 'ost') { try { OCX.addStats(m); } catch (x) {} }\n    }")
    s = rep(s, "playing.forEach(k => { const p = cand.shift(); if (p) {",
            "playing.forEach(k => { const fc = C.slots[k].prof && C.slots[k].prof.cid, own = fc && typeof G !== 'undefined' && G && E.players.find(q => q.team === 0 && !q.user && q !== E.user && q.pos !== 'GOL' && G.players[q.id] && G.players[q.id].onl === fc); if (own) cand = cand.filter(q => q !== own); const p = own || cand.shift(); if (p) {")
    s = rep(s, "function roomList() { return [{ n: myNm(), h: 1 }].concat(C.slots.filter(s => s.ready).map(s => ({ n: s.prof && s.prof.name ? s.prof.name : 'Convidado', o: s.prof && s.prof.ovr || 0 }))); }",
            "function roomList() { const pf = x => x ? { ps: x.pos, nu: x.num, lk: x.look, na: x.nat, o: x.ovr || 0 } : {}; const hp = typeof OCX !== 'undefined' && OCX.me() ? OCX.prof() : null; return [Object.assign({ n: hp ? hp.name : myNm(), h: 1 }, pf(hp))].concat(C.slots.filter(s => s.ready).map(s => Object.assign({ n: s.prof && s.prof.name ? s.prof.name : 'Convidado' }, pf(s.prof)))); }")
    s = rep(s, "function people(list) { const slots = []; for (let i = 0; i < 3; i++) { const p = list[i]; slots.push(p ? `<div class=\"cxp ${p.h ? 'host' : ''}\">${AV(p.n, p.h ? 'h' : '')}<b>${esc(p.n)}</b><small>${p.h ? '👑 anfitrião' : p.o ? 'OVR ' + p.o : 'convidado'}</small></div>` : `<div class=\"cxp empty\"><span class=\"cxav e\">+</span><b>Vaga livre</b><small>aguardando…</small></div>`); } return `<div class=\"cxpeople\">${slots.join('')}</div>`; }",
            "function people(list) { const slots = []; for (let i = 0; i < 3; i++) { const p = list[i]; slots.push(p ? `<div class=\"cxp pc ${p.h ? 'host' : ''}\">${p.lk ? `<canvas class=\"cxavc\" data-i=\"${i}\" width=\"90\" height=\"112\"></canvas>` : AV(p.n, p.h ? 'h' : '')}<b>${esc(p.n)}</b><small>${p.ps ? esc(p.ps) + ' · #' + (p.nu || '') + ' · ' : ''}${p.o ? 'OVR ' + p.o : ''}</small><em>${p.h ? '👑 Dono' : '✅ Na sala'}</em></div>` : `<div class=\"cxp empty\"><span class=\"cxav e\">+</span><b>Vaga livre</b><small>chame um amigo</small></div>`); } setTimeout(() => { document.querySelectorAll('.cxavc').forEach(cv => { const p = list[+cv.dataset.i]; if (!p || !p.lk) return; const n = typeof NATIONS !== 'undefined' && NATIONS[p.na]; try { drawAvatar(cv, p.lk, n ? { c1: n.c1, c2: n.c2 || '#fff' } : { c1: '#1d6b4f', c2: '#fff' }, p.nu, true); } catch (e) {} }); }, 0); return `<div class=\"cxpeople\">${slots.join('')}</div>`; }")
    s = rep(s, "return { C, hostPre,", "return { C, lobby, sendProfile, hostPre,")
    s = rep(s, "Pode voltar para a sua carreira. Quando o anfitrião começar a partida, aparece o botão <b>Pronto</b> e você entra em campo.",
            "O seu jogador já está no elenco do time do dono da carreira. Quando ele começar a partida, aparece o botão <b>Pronto</b> e você entra em campo.")
    s = rep(s, '<button class="btn primary" data-act="coop-close">Voltar para minha carreira</button>', '<button class="btn primary" data-act="coop-close">Ok, aguardar a partida</button>')
    # tile abre a Carreira online
    s = rep(s, "b.dataset.act = 'coop-open';", "b.dataset.act = 'onl-open';")
    # criação: aparência salva o jogador online / carreira nova marca G.online
    s = rep(s, "done: () => { renderDiff(); show('s-diff'); } }); break; }", "done: () => { if (typeof OCX !== 'undefined' && OCX.lookDone()) return; renderDiff(); show('s-diff'); } }); break; }")
    s = rep(s, "const p = startCareer(cfg, CP.club); G.user.diff = DF;", "const p = startCareer(cfg, CP.club); if (typeof OCX !== 'undefined' && OCX.isCareer()) OCX.begun(p); G.user.diff = DF;")
    k = s.index("const COOP = (function () {")
    s = s[:k] + OCX + s[k:]
    return s
