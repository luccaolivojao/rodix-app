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
  /* ---------- LOBBY em tela cheia ---------- */
  let tab = 'match', saves = [], sig = '', hubOK = false, lob = null, prevCs = '';
  const sanitize = h => String(h || '').replace(/<button[\s\S]*?<\/button>/g, '').replace(/\sdata-(act|tab|kind|m|v)="[^"]*"/g, '').replace(/\sid="[^"]*"/g, '');
  function scr() { let el = document.getElementById('s-onl'); if (!el) { el = document.createElement('div'); el.id = 's-onl'; el.className = 'screen gamebg'; el.hidden = true; document.body.appendChild(el); } return el; }
  const inLobby = () => typeof curScreen !== 'undefined' && curScreen === 's-onl';
  function members() {
    const r = role(), mine = load() ? prof() : null, pf = x => x ? { n: x.name || 'Jogador', ps: x.pos, nu: x.num, lk: x.look, na: x.nat, o: x.ovr || 0 } : null;
    if (r === 'guest') return (COOP.C.room && COOP.C.room.length ? COOP.C.room : [{ n: tr('Dono da carreira'), h: 1 }]).map(x => Object.assign({}, x, { me: !!(mine && x.n === mine.name && !x.h) }));
    const L = [Object.assign(pf(mine) || { n: tr('Você') }, { h: r === 'host' ? 1 : 0, me: 1 })];
    if (r === 'host') COOP.C.slots.filter(s => s.ready).forEach(s => L.push(Object.assign(pf(s.prof) || { n: 'Convidado' }, { rd: 1 })));
    return L;
  }
  function card(x, i) {
    if (!x) return `<div class="olc empty" data-act="${role() === 'host' ? 'coop-share' : 'onl-noop'}"><div class="olc-av"><span>+</span></div><b>${tr('Vaga livre')}</b><small>${role() === 'host' ? tr('Toque para convidar') : tr('aguardando…')}</small></div>`;
    return `<div class="olc ${x.h ? 'host' : ''} ${x.me ? 'me' : ''}"><div class="olc-ovr">${x.o || '–'}<small>${esc(x.ps || '')}</small></div><div class="olc-av">${x.lk ? `<canvas class="olcv" data-i="${i}" width="150" height="190"></canvas>` : `<span>${esc(String(x.n || '?').charAt(0))}</span>`}</div><b>${esc(x.n)}</b><small>${x.nu ? '#' + x.nu : ''}</small><em>${x.h ? '👑 ' + tr('Dono') : x.rd || role() === 'guest' ? '✅ ' + tr('Na sala') : tr('Você')}</em></div>`;
  }
  function tableHtml(rows, meName) { return `<div class="oltbl"><div class="hd"><span>#</span><b>${tr('Clube')}</b><span>J</span><span>Pts</span></div>${rows.map((r, k) => `<div class="${r[0] === meName ? 'me' : ''}"><span>${k + 1}</span><b>${esc(r[0])}</b><span>${r[1]}</span><span>${r[2]}</span></div>`).join('')}</div>`; }
  function clubInfo() {
    if (typeof G === 'undefined' || !G || !G.online || !G.user) return null; const c = userClub(); if (!c) return null; let pos = 0, rows = [];
    try { const t = table(c.lg); pos = t.findIndex(r => r.c === c.id) + 1; rows = t.map(r => [club(r.c).name, r.p, r.pts]); } catch (e) {}
    return { n: c.name, b: badge(c, 54), lg: tr(LDEF[c.lg].n), pos, rows, s: genSeasonLabel(), w: G.week + 1 };
  }
  function panel() {
    const r = role(), m = load(), ci = r === 'guest' ? (lob && lob.ci) : clubInfo();
    if (tab === 'player') { if (!m) return `<div class="olp"><p class="mut">${tr('Nome, posição, número e visual. É ele que você controla nas partidas com os amigos, e ele evolui a cada jogo.')}</p><button class="btn pri" data-act="onl-edit">🧑 ${tr('Criar meu jogador')}</button></div>`;
      const c = m.cfg, xp = Math.round(((m.xp || 0) / 9) * 100); return `<div class="olp"><h3>${esc(c.fn + ' ' + c.ln)}</h3><p class="mut">${esc(tr(POSN[c.pos]))} · #${c.num} · ${c.age} ${tr('anos')} · ${esc(c.foot || '')}</p><div class="ocstat"><span><b>${m.ovr}</b>OVR</span><span><b>${m.pot}</b>POT</span><span><b>${m.st.j}</b>${tr('Jogos')}</span><span><b>${m.st.g}</b>${tr('Gols')}</span><span><b>${m.st.a}</b>${tr('Assist.')}</span></div><div class="ocxp"><small>${tr('Evolução')} · OVR ${m.ovr} → ${Math.min(m.pot, m.ovr + 1)}</small><i style="width:${Math.max(3, Math.min(100, xp))}%"></i></div><button class="btn" data-act="onl-edit" style="margin-top:10px">✏️ ${tr('Personalizar jogador')}</button></div>`; }
    if (tab === 'club') { if (!ci) return `<div class="olp"><p class="mut">${tr('Crie ou entre numa carreira online para ver o clube e a tabela.')}</p></div>`;
      return `<div class="olp"><div class="row" style="gap:10px;align-items:center">${ci.b}<div><h3 style="margin:0">${esc(ci.n)}</h3><span class="mut">${esc(ci.lg)} · ${ci.pos}º · ${esc(ci.s)} · ${tr('sem.')} ${ci.w}</span></div></div>${tableHtml(ci.rows || [], ci.n)}</div>`; }
    /* aba Partida */
    if (r === 'host' && typeof G !== 'undefined' && G && G.online && G.user) { let nx = ''; try { nx = nextCard(); } catch (e) {} return `<div class="olp olnext">${nx}<div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap"><button class="btn" data-act="onl-hub">🏟️ ${tr('Gerenciar carreira')}</button><button class="btn ghost" data-act="coop-leave">${tr('Encerrar sala')}</button></div></div>`; }
    if (r === 'guest') { const ask = COOP.C.ask; return `<div class="olp">${lob && lob.next ? `<div class="olnext">${lob.next}</div>` : `<p class="mut">${tr('Conectado. Aguardando informações da partida…')}</p>`}<button class="btn" data-act="onl-view" style="width:100%;margin-top:8px">📋 ${tr('Ver a carreira (menu completo)')}</button><p class="olstat ${ask ? 'go' : ''}">${ask ? '⚽ ' + tr(ask.kind === 'sim' ? 'O dono quer simular a partida.' : 'O dono vai começar a partida!') : '⏳ ' + tr('Aguardando o dono da carreira começar a partida…')}</p><button class="btn ghost" data-act="coop-leave">${tr('Sair da sala')}</button></div>`; }
    const sv = saves.map(x => `<button class="btn olsave" data-act="onl-cont" data-slot="${x.slot}">▶ <b>${esc(x.meta.club)}</b> · ${esc(x.meta.season)} · ${tr('sem.')} ${x.meta.week}</button>`).join('');
    return `<div class="olp"><span class="lbl">${tr('Carreira do grupo')} · ${tr('você é o dono')}</span><div class="stack">${sv}<button class="btn ${saves.length ? '' : 'pri'}" data-act="onl-new">➕ ${tr('Nova carreira online')}</button></div>
      <span class="lbl" style="margin-top:12px">${tr('Jogar na carreira de um amigo')}</span><div class="row ocjoin"><input id="ocode" maxlength="4" autocapitalize="characters" placeholder="ABCD" class="cxin"><button class="btn pri" data-act="onl-join">${tr('Entrar')}</button></div><p id="coopmsg" class="mut" style="margin:6px 0 0"></p></div>`;
  }
  function teamBar() {
    const ci = role() === 'guest' ? (lob && lob.ci) : clubInfo();
    if (!ci) return `<div class="olteam empty"><b>${tr('Monte o seu time online')}</b><span>${tr('Crie o seu jogador, comece uma carreira online e chame até 2 amigos.')}</span></div>`;
    return `<div class="olteam">${ci.b}<div><small>${esc(ci.lg)} · ${esc(ci.s)}</small><b>${esc(ci.n)}</b><span>${ci.pos}º ${tr('lugar')} · ${tr('Semana')} ${ci.w}</span></div></div>`;
  }
  function cta() {
    const r = role();
    if (r === 'host' && typeof G !== 'undefined' && G && G.online) return `<button class="olsec" data-act="onl-sim">${tr('Simular')}</button><button class="olcta" data-act="onl-play">▶ ${tr('JOGAR PARTIDA')}</button>`;
    if (r === 'guest') return COOP.C.ask ? `<button class="olcta go" data-act="coop-yes">✅ ${tr('PRONTO')}</button><button class="olsec" data-act="coop-no">${tr('Agora não')}</button>` : `<div class="olcta wait">⏳ ${tr('Aguardando o dono…')}</div>`;
    return load() ? `<button class="olcta" data-act="onl-new">➕ ${tr('NOVA CARREIRA ONLINE')}</button>` : `<button class="olcta" data-act="onl-edit">🧑 ${tr('CRIAR MEU JOGADOR')}</button>`;
  }
  function render() {
    const el = scr(), r = role(), M = members(), code = COOP.C.code;
    const st = r === 'host' ? `<span class="oldot on"></span>${tr('Sala')} <b>${esc(code || '…')}</b><button class="olib" data-act="coop-copy" title="Copiar">📋</button><button class="olib" data-act="coop-share" title="Convidar">📤</button>` : r === 'guest' ? `<span class="oldot ${COOP.C.ready ? 'on' : ''}"></span>${tr('Sala')} <b>${esc(code)}</b> · ${COOP.C.ready ? Math.round(COOP.C.rtt || 0) + ' ms' : tr('reconectando…')}` : `<span class="oldot"></span>${tr('Sem sala')}`;
    const T = [['match', '⚽ ' + tr('Partida')], ['player', '🧑 ' + tr('Meu jogador')], ['club', '🏟️ ' + tr('Clube')]];
    el.innerHTML = `<div class="ol"><header class="ol-top"><button class="olback" data-act="onl-back">‹ ${tr('Menu')}</button><div class="ol-title"><small>RODIX FOOTBALL</small>${tr('CARREIRA ONLINE')}</div><div class="ol-room">${st}</div></header>
      <div class="ol-body"><section class="ol-squad">${teamBar()}<div class="ol-cards">${[0, 1, 2].map(i => card(M[i], i)).join('')}</div></section>
      <aside class="ol-side"><nav class="ol-tabs">${T.map(t => `<button data-act="onl-tab" data-v="${t[0]}" aria-pressed="${tab === t[0]}">${t[1]}</button>`).join('')}</nav><div class="ol-panel">${panel()}</div></aside></div>
      <footer class="ol-bot"><button class="olsec" data-act="coop-tut">❓</button>${r === 'host' && typeof G !== 'undefined' && G && G.online ? `<button class="olsec olcar" data-act="onl-hub">📋 ${tr('Carreira')}</button>` : r === 'guest' && COOP.C.ready ? `<button class="olsec olcar" data-act="onl-view">📋 ${tr('Carreira')}</button>` : ''}<div class="ol-ctas">${cta()}</div></footer></div>`;
    el.querySelectorAll('canvas.olcv').forEach(cv => { const x = M[+cv.dataset.i]; if (!x || !x.lk) return; const n = typeof NATIONS !== 'undefined' && NATIONS[x.na]; try { drawAvatar(cv, x.lk, n ? { c1: n.c1, c2: n.c2 || '#fff' } : { c1: '#1d6b4f', c2: '#fff' }, x.nu, true); } catch (e) {} });
    sig = stateSig();
  }
  function stateSig() { const r = role(); return JSON.stringify([r, COOP.C.ready, COOP.C.code, r === 'host' ? COOP.C.slots.filter(s => s.ready).map(s => s.prof && s.prof.cid) : COOP.C.room, COOP.C.ask && COOP.C.ask.kind, lob && lob.k, tab, saves.length, typeof G !== 'undefined' && G && G.online ? G.week + ':' + (G.user ? G.user.pid : '') : 0, !!load()]); }
  async function lobby() { closeViewer(); try { saves = (await Store.all()).filter(x => x.meta && x.meta.onl).sort((a, b) => (b.meta.saved || 0) - (a.meta.saved || 0)); } catch (e) {} hubOK = false; if (!document.querySelector('#modal-box .ocsum')) closeModal(); scr(); render(); if (!inLobby()) show('s-onl');
    try { if (!localStorage.getItem('rodix_onl_tut')) { localStorage.setItem('rodix_onl_tut', '1'); localStorage.setItem('rodix_coop_tut', '1'); setTimeout(() => { const b = document.querySelector('#s-onl [data-act="coop-tut"]'); b && b.click(); }, 80); } } catch (e) {} }
  const open = lobby;
  /* ---------- carreira do dono vista pelo amigo (mesmo menu, só leitura) ---------- */
  let viewer = false, vtab = 'home';
  const VIEW_OK = ['home', 'me', 'club', 'comp', 'cal', 'stats', 'nat', 'hist', 'news'];
  function hostView(m, slot) {
    if (typeof G === 'undefined' || !G || !G.online || !G.user || !slot) return;
    const t = VIEW_OK.includes(m.tab) ? m.tab : null; let html = '';
    if (!t) html = head(tr('Carreira')) + `<div class="card"><p style="margin:0">${tr('Esta área é só do dono da carreira.')}</p></div>`;
    else { const sv = hubTab; hubTab = t; try { html = ({ home: vHome, me: vMe, club: vClub, comp: vComp, cal: vCal, stats: vStats, nat: vNat, hist: vHist, news: vNews })[t](); } catch (e) { html = head(tr('Carreira')) + '<div class="card"><p>…</p></div>'; } hubTab = sv; }
    html = html.replace(/<canvas[^>]*><\/canvas>/g, '').replace(/\sdata-act="(?!home")[^"]*"/g, '').replace(/\s{2,}/g, ' '); if (html.length > 60000) html = html.slice(0, 60000);
    const p = up(), c = userClub(); const hd = { n: fullName(p), sub: `<span>${esc(tr(POSN[p.pos]))}</span> · <b>${p.ovr}</b> OVR · ${c ? esc(c.name) : ''}`, se: tr('Temporada') + ' ' + genSeasonLabel() + ' · ' + tr('Semana') + ' ' + Math.min(G.week + 1, totalWeeks()) + '/' + totalWeeks() };
    try { slot.tr.send({ t: 'hvr', tab: m.tab, html, hd }); } catch (e) {}
  }
  function viewReq(tab) { vtab = tab || 'home'; try { COOP.C.tr && COOP.C.tr.send({ t: 'hv', tab: vtab }); } catch (e) {} const v = document.getElementById('view'); if (v && !v.innerHTML.trim()) v.innerHTML = `<div class="card"><p class="mut" style="margin:0">${tr('Carregando a carreira do dono…')}</p></div>`; }
  function openViewer() { if (role() !== 'guest' || !COOP.C.ready) { toast(tr('Entre na sala de um amigo para ver a carreira dele.')); return; } viewer = true; document.body.classList.add('ocview'); const v = document.getElementById('view'); if (v) v.innerHTML = ''; show('s-hub'); viewReq('home'); }
  function viewRes(m) { if (!viewer || typeof curScreen === 'undefined' || curScreen !== 's-hub') return; const v = document.getElementById('view'); if (!v) return; v.innerHTML = m.html || ''; try { $('#hub-name').textContent = m.hd.n; $('#hub-sub').innerHTML = m.hd.sub; $('#hub-season').textContent = m.hd.se; const cv = $('#hub-av'); cv.getContext('2d').clearRect(0, 0, cv.width, cv.height); } catch (e) {} try { window.scrollTo(0, 0); v.scrollTop = 0; } catch (e) {} }
  function closeViewer() { viewer = false; document.body.classList.remove('ocview'); }
  function setLob(m) { const ch = !lob || lob.k !== m.k; lob = m; if (inLobby() && stateSig() !== sig) render(); if (viewer && ch) viewReq(vtab); }
  function hostLob() { const ci = clubInfo(); if (!ci) return null; let nx = ''; try { nx = sanitize(nextCard()); } catch (e) {} const o = { t: 'lob', ci, next: nx }; o.k = (JSON.stringify(ci).length + nx.length) + ':' + ci.w + ':' + ci.pos; return o; }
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
    toast(tr('Jogador online salvo!')); lobby(); return true;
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
  function postFull(d, m, up) {
    const c = m.cfg, xp = d.ap ? Math.round(Math.max(0, d.r - 5.5) * 20 + 10) : 0;
    try { const ov = document.getElementById('coopov'); if (ov) ov.hidden = true; } catch (e) {}
    modal(`<div class="ocsum ocpost">${d.hd}
      ${d.ap ? `<div class="row" style="gap:18px;align-items:center"><canvas id="ocsumav" width="90" height="112" style="width:72px;height:90px"></canvas><div><span class="lbl">${tr('Sua nota')}</span><div class="bignum ${d.r >= 7 ? 'good' : d.r < 6 ? 'bad' : ''}">${d.r.toFixed(1)}</div></div><div class="mut">${tr('Experiência')} +${xp}<br>Overall ${m.ovr}${up ? ` <b class="good">(+${up})</b>` : ''}<br><span style="font-size:12px">${esc(c.fn + ' ' + c.ln)} · ${esc(tr(POSN[c.pos]))}</span></div></div>
      <div class="statgrid"><div>${tr('Minutos')}<b>${d.mins || 90}</b></div><div>${tr('Gols')}<b>${d.g}</b></div><div>${tr('Assist.')}<b>${d.a}</b></div><div>${tr('Jogos')}<b>${m.st.j}</b></div><div>${tr('Gols na carreira')}<b>${m.st.g}</b></div><div>OVR<b>${m.ovr}</b></div></div>` : `<p class="mut" style="margin:0">${tr('Você não entrou em campo nesta partida.')}</p>`}
      ${d.ms || ''}
      <button class="btn pri" data-act="onl-postok">${tr('Continuar')}</button></div>`);
    try { drawAvatar($('#ocsumav'), c.look, kitOf(c), c.num, true); } catch (e) {}
  }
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
    if (d.sc && typeof COOP !== 'undefined' && COOP.C.role === 'guest') { const sd = [d, JSON.parse(JSON.stringify(m)), up]; setTimeout(() => { if (d.hd) postFull(sd[0], sd[1], sd[2]); else { try { COOP.back(true); } catch (x) {} lobby().then(() => summary(sd[0], sd[1], sd[2])); } }, 2600); return; }
    toast(tr('Seu jogador online') + ': ' + (g ? '+' + g + ' ' + tr('gol(s)') + ' · ' : '') + (a ? '+' + a + ' ' + tr('assist.') + ' · ' : '') + 'OVR ' + m.ovr + (up ? ' ▲' : ''));
  }
  setInterval(() => { try {
    if (typeof G === 'undefined' || typeof COOP === 'undefined') return; const cs = typeof curScreen !== 'undefined' ? curScreen : '';
    if (G && G.online && (cs === 's-hub' || cs === 's-onl') && !COOP.C.role && autoG !== G) { autoG = G; COOP.hostStart(); }
    if (G && G.online && cs === 's-hub' && !hubOK && document.getElementById('modal').hidden) lobby();
    if (inLobby() && stateSig() !== sig) render();
    if (COOP.C.role === 'host' && G && G.online) { const L = hostLob(); if (L && (L.k !== OCX._lk || Date.now() - (OCX._lt || 0) > 5000)) { OCX._lk = L.k; OCX._lt = Date.now(); COOP.C.slots.forEach(s => { try { s.ready && s.tr.send(L); } catch (e) {} }); } }
    prevCs = cs;
    let pill = document.getElementById('ocpill'); if (!pill) { pill = document.createElement('button'); pill.id = 'ocpill'; pill.dataset.act = 'onl-lobby'; document.body.appendChild(pill); }
    const showP = ((G && G.online && COOP.C.role === 'host') || viewer) && cs === 's-hub' && document.getElementById('modal').hidden; pill.hidden = !showP; document.body.classList.toggle('oconl', !!(G && G.online));
    if (COOP.C.role === 'guest' && cs === 's-hub' && !viewer) show('s-menu'); if (viewer && cs !== 's-hub') closeViewer();
    if (showP && viewer) pill.innerHTML = `‹ 🌐 ${tr('Voltar ao lobby')} · <b>${esc(COOP.C.code || '')}</b>`; else if (showP) { const n = COOP.C.slots.filter(s => s.ready).length; pill.innerHTML = `‹ 🌐 ${tr('Voltar ao lobby')} · <b>${esc(COOP.C.code || '…')}</b> · ${n} ${tr(n === 1 ? 'amigo' : 'amigos')}`; }
    if (G && G.online && COOP.C.role === 'host') {
      if (cs === 's-match') { hubOK = false; if (!OCX._r0) { OCX._r0 = {}; Object.values(G.players).forEach(p => { if (p && p.onl) OCX._r0[p.onl] = { r: (p.s && p.s.r) || 0, ap: (p.s && p.s.ap) || 0 }; }); } } else OCX._r0 = null;
      const MC = cs === 's-match' && typeof MU !== 'undefined' && MU && MU.post;
      if (MC && mt !== MC) { mt = MC; const us = MC.uSide == null ? 0 : MC.uSide, t = MC.teams[us], gl = MC.goals[us] || [], inXI = id => (t.xi || []).concat(t.subOff || []).some(q => q && q.id === id);
        const gf = MC.score[us], ga = MC.score[1 - us], res = gf > ga ? 0.5 : gf < ga ? -0.4 : 0.1, tn = [t.name || '', (MC.teams[1 - us] || {}).name || ''];
        let hd = '', ms = ''; try { const T = MC.teams, gls = sd => MC.goals[sd].map(g => `${esc(g.sn)} ${g.m}'${g.note ? ' (' + g.note + ')' : ''}`).join(', ') || '—', rr = gf > ga ? ['Vitória', 'good'] : gf < ga ? ['Derrota', 'bad'] : ['Empate', 'mut'];
          hd = `<div class="row" style="justify-content:space-between"><span class="lbl">${esc(MC.title || '')}</span><span class="chip ${rr[1]}">${tr(rr[0])}</span></div><div class="fixture"><div class="tm">${badge(T[0], 46)}<b>${esc(T[0].name)}</b><span class="mut" style="font-size:12.5px">${gls(0)}</span></div><div class="vs num">${MC.score[0]}–${MC.score[1]}</div><div class="tm">${badge(T[1], 46)}<b>${esc(T[1].name)}</b><span class="mut" style="font-size:12.5px">${gls(1)}</span></div></div>`;
          ms = mcStatsHtml(MC) + (MC.cards && MC.cards.length ? `<p class="mut" style="margin:0;font-size:13px">${MC.cards.slice().sort((a, b) => a.m - b.m).map(c => `<span class="cd ${c.t}"></span>${esc(c.name)} ${c.m}'`).join(' · ')}</p>` : ''); } catch (e) {}
        const sum = id => { const g = gl.filter(x => x.s === id).length, a = gl.filter(x => x.a === id).length, ap = inXI(id) ? 1 : 0, P = G.players[id], r0 = P && P.onl && OCX._r0 && OCX._r0[P.onl];
          let r = ap ? Math.round(Math.max(5, Math.min(10, 6.2 + g * 1.1 + a * 0.6 + res + (ga === 0 ? 0.3 : 0))) * 10) / 10 : 0; if (r0 && P.s && P.s.ap > r0.ap) r = Math.round((P.s.r - r0.r) * 10) / 10;
          return { ap, g, a, r, mins: ap ? 90 : 0, sc: [gf, ga], tn, hd, ms }; };
        COOP.C.slots.forEach(s => { const c = s.prof && s.prof.cid; if (!c) return; const p = Object.values(G.players).find(q => q && q.onl === c); if (!p) return; try { s.tr.send(Object.assign({ t: 'ost' }, sum(p.id))); } catch (e) {} });
        try { const d = sum(up().id); if (MC.on != null && MC.on < 0) d.ap = 0; addStats(d); const m = load(); if (m) { m.ovr = up().ovr; save(m); } } catch (e) {} }
      if (cs !== 's-match') mt = null;
    }
  } catch (e) {} }, 1000);
  document.addEventListener('click', e => {
    if (viewer && typeof curScreen !== 'undefined' && curScreen === 's-hub') { const t = e.target.closest && e.target.closest('[data-tab],[data-act]'); if (t && !(t.dataset.act || '').startsWith('onl-')) { e.preventDefault(); e.stopPropagation(); if (t.dataset.tab) viewReq(t.dataset.tab); else if (t.dataset.act === 'home') viewReq('home'); return; } }
    const g0 = e.target.closest && e.target.closest('[data-act="play"],[data-act="sim"],[data-m="playas"],[data-act="mgr-play"],[data-act="mgr-watch"],[data-act="adv"],[data-act="advance"]');
    if (g0 && typeof COOP !== 'undefined' && COOP.C.role === 'guest' && !(typeof curScreen !== 'undefined' && curScreen === 's-match')) { e.preventDefault(); e.stopPropagation(); toast(tr('Você está na sala de um amigo. Saia da sala para jogar a sua carreira.')); try { COOP.lobby(); } catch (x) {} return; }
    const b = e.target.closest && e.target.closest('[data-act]'); if (!b) return; const a = b.dataset.act;
    if (a === 'to-menu' && mode) { mode = null; next = null; setTimeout(lobby, 60); return; }
    if (!a.startsWith('onl-')) return; e.preventDefault(); e.stopPropagation();
    if (a === 'onl-open' || a === 'onl-lobby') lobby();
    else if (a === 'onl-back') { show('s-menu'); }
    else if (a === 'onl-tab') { tab = b.dataset.v; render(); }
    else if (a === 'onl-hub') { hubOK = true; openHub(); }
    else if (a === 'onl-noop') {}
    else if (a === 'onl-view') openViewer();
    else if (a === 'onl-postok') { closeModal(); try { if (COOP.C.role === 'guest' && curScreen === 's-match') COOP.back(true); } catch (x) {} lobby(); }
    else if (a === 'onl-sim') { const sb = document.querySelector('#s-onl .olnext [data-act="sim"]') || document.querySelector('#s-onl .olnext [data-act="mgr-watch"]'); if (sb) sb.click(); else toast(tr('Sem partida para simular agora.')); }
    else if (a === 'onl-play') { const pb = document.querySelector('#s-onl .olnext [data-act="play"]') || document.querySelector('#s-onl .olnext [data-act="mgr-play"]') || document.querySelector('#s-onl .olnext .btn.pri'); if (pb) pb.click(); else toast(tr('Sem partida para jogar agora. Use Gerenciar carreira.')); }
    else if (a === 'onl-edit') edit();
    else if (a === 'onl-new') newCareer();
    else if (a === 'onl-cont') { closeModal(); autoG = null; loadSlot(+b.dataset.slot); }
    else if (a === 'onl-room') lobby();
    else if (a === 'onl-join') { if (typeof G !== 'undefined' && G && G.user && !G.online && curScreen === 's-hub') { try { saveGame(true); } catch (x) {} } if (curScreen !== 's-menu') show('s-menu'); const code = (($('#ocode') || {}).value || '').toUpperCase().trim(); if (!load()) { toast(tr('Crie o seu jogador online antes de entrar.')); edit(); return; } if (code.length !== 4) { toast(tr('Digite o código de 4 letras.')); return; } COOP.guestJoin(code); }
  }, true);
  return { open, lobby, hostView, viewRes, render, inLobby, setLob, me, prof, lookDone, isCareer, begun, friend, isOn, addStats, cid, _test: { setMode(v) { mode = v; } } };
})();
'''

CSS = '''#s-onl{overflow:hidden}#s-onl .ol{position:absolute;inset:0;display:flex;flex-direction:column;padding:calc(8px + env(safe-area-inset-top)) calc(12px + env(safe-area-inset-right)) calc(8px + env(safe-area-inset-bottom)) calc(12px + env(safe-area-inset-left));gap:8px;background:radial-gradient(ellipse at 30% 60%,rgba(34,197,94,.22),transparent 60%),linear-gradient(160deg,#07140d,#0b1f16 55%,#05100a);color:#eafff1}
.ol-top{display:flex;align-items:center;gap:10px}.olback{background:rgba(255,255,255,.08);color:#fff;border:1px solid rgba(255,255,255,.18);padding:7px 12px;font:800 13px var(--body);clip-path:polygon(8px 0,100% 0,calc(100% - 8px) 100%,0 100%)}
.ol-title{flex:1;font:900 22px/1 var(--display);letter-spacing:.06em}.ol-title small{display:block;font:800 9px var(--body);letter-spacing:.3em;color:#4ade80;opacity:.85}
.ol-room{display:flex;align-items:center;gap:6px;padding:6px 10px;background:rgba(0,0,0,.35);border:1px solid rgba(74,222,128,.35);border-radius:999px;font:700 13px var(--body);white-space:nowrap}.ol-room b{letter-spacing:.2em;color:#facc15}.olib{background:none;border:0;font-size:16px;padding:0 2px;cursor:pointer}
.oldot{width:9px;height:9px;border-radius:50%;background:#64748b}.oldot.on{background:#22c55e;box-shadow:0 0 8px #22c55e;animation:coopPing 1.6s infinite}
.ol-body{flex:1;min-height:0;display:grid;grid-template-columns:minmax(0,1.25fr) minmax(280px,1fr);gap:12px}
.ol-squad{display:flex;flex-direction:column;justify-content:center;gap:12px;min-height:0;background:radial-gradient(ellipse at 50% 92%,rgba(74,222,128,.25),transparent 55%)}.ol-cards{display:flex;align-items:flex-end;justify-content:center;gap:10px;min-height:0}.olteam{display:flex;align-items:center;gap:12px;padding:10px 14px;background:linear-gradient(90deg,rgba(34,197,94,.2),rgba(0,0,0,.2));border-left:4px solid #22c55e;border-radius:10px}.olteam img,.olteam svg{width:46px;height:auto;flex:none}.olteam small{display:block;font:800 10px var(--body);letter-spacing:.08em;text-transform:uppercase;color:#86efac}.olteam b{display:block;font:900 22px/1.1 var(--display)}.olteam span{font-size:12px;opacity:.8}.olteam.empty{flex-direction:column;align-items:flex-start;gap:2px}
.olc{position:relative;flex:1;max-width:min(230px,28vh);display:flex;flex-direction:column;align-items:center;padding:10px 8px 8px;background:linear-gradient(180deg,rgba(255,255,255,.07),rgba(0,0,0,.35));border:1px solid rgba(255,255,255,.14);border-radius:14px;text-align:center}
.olc.me{border-color:#4ade80;box-shadow:0 0 0 1px #4ade80,0 8px 24px rgba(34,197,94,.25)}.olc.host .olc-ovr{background:#facc15;color:#1a1300}
.olc-ovr{position:absolute;left:8px;top:8px;background:#22c55e;color:#04210f;font:900 18px/1 var(--display);padding:4px 6px;border-radius:6px;text-align:center}.olc-ovr small{display:block;font:800 9px var(--body)}
.olc-av{width:100%;aspect-ratio:150/190;display:grid;place-items:center}.olc-av canvas{width:100%;height:100%}.olc-av span{width:64px;height:64px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.08);font:900 28px var(--display);border:2px dashed rgba(255,255,255,.25)}
.olc b{font:800 14px/1.15 var(--body);margin-top:4px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.olc small{opacity:.7;font-size:11px}.olc em{font-style:normal;font:800 10px var(--body);color:#4ade80;margin-top:3px;letter-spacing:.05em}.olc.host em{color:#facc15}
.olc.empty{opacity:.75;cursor:pointer;border-style:dashed}.olc.empty .olc-av{aspect-ratio:auto;height:120px}
.ol-side{display:flex;flex-direction:column;min-height:0;background:rgba(0,0,0,.35);border:1px solid rgba(255,255,255,.12);border-radius:14px;overflow:hidden}
.ol-tabs{display:flex}.ol-tabs button{flex:1;padding:9px 4px;background:none;border:0;border-bottom:2px solid transparent;color:#cfe9d8;font:800 12px var(--body);cursor:pointer}.ol-tabs button[aria-pressed=true]{color:#fff;border-bottom-color:#22c55e;background:rgba(34,197,94,.12)}
.ol-panel{flex:1;overflow:auto;padding:10px}#s-onl .ocstat{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0}#s-onl .ocstat span{display:flex;flex-direction:column;align-items:center;min-width:56px;padding:6px 8px;background:rgba(0,0,0,.3);border:1px solid rgba(255,255,255,.08);border-radius:8px;font-size:10px;opacity:.95;text-transform:uppercase}#s-onl .ocstat b{font:900 20px/1.1 var(--display)}.olp h3{margin:0 0 4px}.olp .lbl{display:block;margin-bottom:6px}.olnext .card{margin:0;background:rgba(255,255,255,.04)}.olnext .fixture .tm b{font-size:15px}
.olstat{margin:10px 0;padding:10px;border-radius:10px;background:rgba(255,255,255,.06);font-weight:700;text-align:center}.olstat.go{background:#14532d;border:1px solid #22c55e;animation:coopPing 1.4s infinite}
.olsave{text-align:left}.oltbl{margin-top:10px;font-size:12px}.oltbl div{display:grid;grid-template-columns:24px 1fr 30px 34px;gap:4px;padding:4px 6px;border-bottom:1px solid rgba(255,255,255,.06)}.oltbl div.hd{opacity:.6;font-size:10px;text-transform:uppercase;border-bottom:1px solid rgba(255,255,255,.2)}#s-onl .olnext .card .row:has(> .btn){position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}.oltbl div.me{background:rgba(34,197,94,.2);font-weight:800}.oltbl b{font-weight:600;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.ol-bot{display:flex;align-items:center;gap:10px}.ol-ctas{flex:1;display:flex;justify-content:flex-end;gap:8px}
.olcta{min-width:min(340px,60vw);padding:13px 22px;background:linear-gradient(90deg,#facc15,#fde047);color:#1a1300;border:0;font:900 18px var(--display);letter-spacing:.06em;clip-path:polygon(14px 0,100% 0,calc(100% - 14px) 100%,0 100%);cursor:pointer;text-align:center}.olcta.go{background:linear-gradient(90deg,#22c55e,#4ade80);color:#032112;animation:coopPing 1.2s infinite}.olcta.wait{background:rgba(255,255,255,.1);color:#cfe9d8}
.olsec{background:rgba(255,255,255,.08);color:#eafff1;border:1px solid rgba(255,255,255,.18);padding:10px 14px;font:800 13px var(--body);border-radius:10px;cursor:pointer}
@media (orientation:portrait){.ol-body{grid-template-columns:1fr;grid-template-rows:auto minmax(0,1fr)}.olc{max-width:120px}.olc b{font-size:12px}.ol-title{font-size:17px}.ol-room{font-size:11px}.olcta{min-width:0;flex:1;font-size:16px}}
@media (max-height:440px){.ol-title{font-size:18px}.olc{padding:6px}.olc.empty .olc-av{height:80px}.olcta{padding:10px 18px;font-size:16px}}
.oc .occard{display:flex;gap:14px;align-items:center;padding:12px;margin:8px 0 12px;background:linear-gradient(135deg,rgba(34,197,94,.16),rgba(0,0,0,.2));border:1px solid rgba(74,222,128,.35);border-radius:14px}.oc .occard.empty{justify-content:center;text-align:center}
.oc .occard canvas{width:104px;height:128px;flex:none}.oc .ocinfo{display:flex;flex-direction:column;gap:4px;min-width:0;flex:1}.oc .ocinfo>small{color:#4ade80;font-weight:800;text-transform:uppercase;letter-spacing:.08em;font-size:10px}.oc .ocinfo>b{font-size:20px;line-height:1.1}
.oc .ocstat{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0}.oc .ocstat span{display:flex;flex-direction:column;align-items:center;min-width:44px;padding:4px 5px;background:rgba(0,0,0,.28);border-radius:8px;font-size:10px;opacity:.9}.oc .ocstat b{font-size:17px}
.oc .ocjoin{gap:6px}.oc .ocjoin input{flex:1;text-transform:uppercase;letter-spacing:.3em;text-align:center;font-weight:800}.oc .ocroom{padding:8px 10px;border-radius:10px;background:rgba(34,197,94,.15);display:flex;gap:8px;align-items:center;justify-content:space-between}.oc .ocsave{text-align:left}
body.oconl #coopmode,body.oconl #coopgo{display:none!important}
.ocsum{text-align:center}.ocsum.ocpost{text-align:left;display:flex;flex-direction:column;gap:10px}.ocsum-top h2{margin:6px 0 10px;font-size:20px}.ocsum-top h2 b{display:inline-block;padding:2px 10px;background:#0b1410;border-radius:6px;margin:0 6px}.ocsum-tag{display:inline-block;padding:3px 10px;font:900 11px var(--body);letter-spacing:.12em;text-transform:uppercase;border-radius:4px}.ocsum-tag.w{background:#16a34a}.ocsum-tag.d{background:#64748b}.ocsum-tag.l{background:#b91c1c}
.ocsum-mid{display:flex;gap:16px;align-items:center;justify-content:center}.ocsum-mid canvas{width:96px;height:120px}.ocsum-r{display:flex;flex-direction:column;align-items:flex-start}.ocsum-r small{opacity:.7;text-transform:uppercase;font-size:10px;letter-spacing:.1em}.ocsum-r b{font:900 52px/1 var(--display);color:#facc15}.ocsum-r b.hi{color:#4ade80}.ocsum-r b.lo{color:#f87171}
.ocsum .ocstat{display:flex;gap:6px;justify-content:center;margin:10px 0}.ocsum .ocstat span{display:flex;flex-direction:column;min-width:60px;padding:6px;background:rgba(0,0,0,.3);border-radius:8px;font-size:10px}.ocsum .ocstat b{font-size:20px}
.ocxp{text-align:left}.ocxp small{font-size:11px;opacity:.8}.ocxp i{display:block;height:6px;margin-top:4px;background:linear-gradient(90deg,#22c55e,#a3e635);border-radius:3px}
.cxp.pc{position:relative}.cxp.pc canvas{width:72px;height:90px}.cxp.pc em{font-style:normal;font-size:10px;font-weight:800;color:#4ade80;margin-top:2px}.cxp.pc.host em{color:#facc15}
body.ocview #s-hub .bandbtns .btn,body.ocview #view .card.next .row>.btn,body.ocview #view .ft .btn{display:none!important}.olsec.olcar{background:#14532d;border-color:#22c55e}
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
    s = rep(s, "  function lobby() {\n", "  function lobby() {\n    if (typeof OCX !== 'undefined') { OCX.lobby(); return; }\n")
    s = rep(s, "function lobbyIsOpen() {", "function lobbyIsOpen() { if (typeof OCX !== 'undefined') return OCX.inLobby();")
    s = rep(s, "function guestAsk(m) {", "function guestAsk(m) { C.ask = m; if (typeof OCX !== 'undefined' && OCX.inLobby()) { OCX.render(); try { sfx('ok'); navigator.vibrate && navigator.vibrate(80); } catch (e) {} return; }")
    s = rep(s, "a === 'coop-yes') { closeModal();", "a === 'coop-yes') { C.ask = null; closeModal();")
    s = rep(s, "a === 'coop-no') { closeModal();", "a === 'coop-no') { C.ask = null; closeModal();")
    s = rep(s, "function guestGo(m) { closeModal();", "function guestGo(m) { C.ask = null; closeModal();")
    s = rep(s, "else if (m.t === 'vote-cancel') { closeModal();", "else if (m.t === 'vote-cancel') { C.ask = null; try { OCX.render(); } catch (x) {} closeModal();")
    s = rep(s, "const hasG = typeof G !== 'undefined' && G && G.user; if (hasG) { show('s-hub'); try { renderHub(); } catch (e) {} } else show('s-menu');", "if (typeof OCX !== 'undefined') OCX.lobby(); else show('s-menu');")
    s = rep(s, "function guestLeave() { reset(); coopUi(false); try { E = null; MU = null; show('s-menu'); } catch (e) {}", "function guestLeave() { reset(); coopUi(false); try { E = null; MU = null; if (typeof OCX !== 'undefined') OCX.lobby(); else show('s-menu'); } catch (e) {}")
    s = rep(s, "a === 'coop-leave') { C.leaving = true; C.role === 'guest' ? guestLeave() : reset(); }", "a === 'coop-leave') { C.leaving = true; C.role === 'guest' ? guestLeave() : reset(); try { if (OCX.inLobby()) OCX.render(); } catch (x) {} }")
    s = rep(s, "else if (m.t === 'ost') {", "else if (m.t === 'lob') { try { OCX.setLob(m); } catch (x) {} }\n      else if (m.t === 'ost') {")
    s = rep(s, "toast('Partida terminada. De volta à sua carreira.');", "if (!document.querySelector('#modal-box .ocsum')) toast(typeof OCX !== 'undefined' ? 'Partida terminada.' : 'Partida terminada. De volta à sua carreira.');")
    s = rep(s, "else if (m.t === 'in') {", "else if (m.t === 'hv') { try { OCX.hostView(m, slot); } catch (x) {} }\n      else if (m.t === 'in') {")
    s = rep(s, "else if (m.t === 'lob') {", "else if (m.t === 'hvr') { try { OCX.viewRes(m); } catch (x) {} }\n      else if (m.t === 'lob') {")
    s = rep(s, "return { C, hostPre,", "return { C, lobby, sendProfile, back: guestBack, hostPre,")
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
