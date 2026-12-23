/* ---------- DATAPACKS · Central da Comunidade (Firebase: Auth + Realtime Database por REST) ----------
   A segurança de verdade fica em firebase/database.rules.json; a moderação automática daqui é a primeira barreira. */
const DPC = (() => {
  const KEY = 'AIzaSyBQx2m_Dh6B2AIlPRf4sb0TJVaFTJPjn_w'; /* chave pública do app web */
  const DB = 'https://rodix-football-5790f-default-rtdb.firebaseio.com';
  const AUTH = 'https://identitytoolkit.googleapis.com/v1/accounts:', TOKEN = 'https://securetoken.googleapis.com/v1/token?key=' + KEY;
  const HIDE = 3, MINAGE = 864e5, MAXZIP = 1100000;
  const store = {
    get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } },
    set: (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  };
  let user = store.get('rodix-dpc-user', null), anon = store.get('rodix-dpc-anon', null), tok = {};
  let items = null, tab = 'all', query = '', filt = { cat: '', country: '', comp: '' }, after = null, shown = null, busy = false, from = '', loadedAt = 0;
  const covers = {};

  /* ---- rede ---- */
  async function req(url, opt) {
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 20000);
    let r, j = null;
    try { r = await fetch(url, Object.assign({ signal: ctl.signal }, opt)); j = await r.json().catch(() => null); }
    catch (e) { throw new Error('OFFLINE'); } finally { clearTimeout(timer); }
    if (!r.ok) throw new Error(String((j && j.error && (j.error.message || j.error)) || r.status));
    return j;
  }
  const post = (op, body) => req(AUTH + op + '?key=' + KEY, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Firebase-Locale': typeof LANG === 'string' ? LANG : 'pt' }, body: JSON.stringify(body) });
  async function token(who, force) {
    const me = who === 'anon' ? anon : user; if (!me) return null;
    if (!force && tok[who] && tok[who].uid === me.uid && tok[who].exp > Date.now() + 60000) return tok[who].id;
    const j = await req(TOKEN, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(me.rt) });
    me.rt = j.refresh_token; if (me.remember !== false) store.set('rodix-dpc-' + who, me); tok[who] = { id: j.id_token, uid: me.uid, exp: Date.now() + (+j.expires_in || 3600) * 1000 };
    return j.id_token;
  }
  /* quem baixa sem conta usa um identificador anônimo, só para o contador */
  async function anyone() {
    if (user) return { id: await token('user'), uid: user.uid };
    if (!anon) { const j = await post('signUp', { returnSecureToken: true }); anon = { uid: j.localId, rt: j.refreshToken }; store.set('rodix-dpc-anon', anon); tok.anon = { id: j.idToken, uid: anon.uid, exp: Date.now() + 3500000 }; }
    return { id: await token('anon'), uid: anon.uid };
  }
  const get = async (path, auth) => req(DB + '/' + path + '.json' + (auth ? '?auth=' + auth : ''));
  const patch = (body, auth) => req(DB + '/.json?auth=' + auth, { method: 'PATCH', body: JSON.stringify(body) });
  const inc = n => ({ '.sv': { increment: n } }), NOW = { '.sv': 'timestamp' };

  /* ---- moderação automática ---- */
  const norm = v => String(v || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  /* mesma lista das regras do banco (firebase/words.py); o texto é conferido como veio e com os números trocados por letras */
  const BAD = new RegExp(DP_FILTER.bad), LINK = new RegExp(DP_FILTER.contact);
  const leet = v => DP_FILTER.leet.reduce((t, [a, b]) => t.split(a).join(b), v);
  const clean = v => { const t = norm(v), l = leet(t); return ![t, l, l.split('!').join('i')].some(x => BAD.test(' ' + x + ' ')); };
  const contact = v => LINK.test(' ' + norm(v) + ' ');
  const texts = pk => [pk.manifest.name, pk.manifest.description, pk.manifest.author]
    .concat(pk.teams.flatMap(t => [t.name, t.short, t.stadium]), pk.stadiums.map(x => x.name), pk.competitions.map(x => x.name),
      pk.players.edits.flatMap(e => [e.firstName, e.lastName]), Object.values(pk.players.squads).flat().flatMap(e => [e.firstName, e.lastName])).filter(Boolean);
  function review(f, pk) {
    if (!f.authorized) return 'Confirme que você tem autorização para publicar este conteúdo.';
    if (!f.nick) return 'Escolha seu nome de jogador.';
    if (f.name.length < 2) return 'Dê um nome ao pacote.';
    if (![f.name, f.desc].every(v => clean(v) && !contact(v))) return 'O texto tem palavras ou contatos não permitidos.';
    if (!texts(pk).every(clean)) return 'Um nome dentro do pacote não é permitido.';
    const st = DP.stats(pk); if (!st.clubs && !st.players && !st.comps) return 'O pacote ainda não muda nada.';
    return null;
  }

  /* ---- favoritos: no aparelho e, com conta, no Firebase ---- */
  const favs = () => store.get('rodix-dpc-fav', {}), pend = () => store.get('rodix-dpc-favpend', {});
  const latest = () => store.get('rodix-dpc-latest', {});
  const isFav = id => Object.prototype.hasOwnProperty.call(favs(), id);
  const favId = pk => (pk.comm && pk.comm.id) || store.get('rodix-dpc-pubs', {})[pk.key] || 'local:' + pk.key;
  function setFav(id, on) {
    const f = favs(); if (on) f[id] = latest()[id] || 0; else delete f[id]; store.set('rodix-dpc-fav', f);
    if (!id.startsWith('local:')) { const q = pend(); q[id] = on ? 1 : 0; store.set('rodix-dpc-favpend', q); }
  }
  let syncing = null;
  function sync() {
    if (!user) return Promise.resolve();
    return syncing || (syncing = (async () => {
      try {
        const uid = user.uid, auth = await token('user'), sent = pend(), remote = await get('dp/fav/' + uid, auth) || {};
        const body = {}; for (const id in sent) body['dp/fav/' + uid + '/' + id] = sent[id] ? true : null;
        if (Object.keys(body).length) await patch(body, auth);
        if (!user || user.uid !== uid) return;
        const q = pend(); for (const id in sent) if (q[id] === sent[id]) delete q[id]; store.set('rodix-dpc-favpend', q);
        const ids = new Set(Object.keys(remote)), old = favs(), out = {};
        for (const set of [sent, q]) for (const id in set) set[id] ? ids.add(id) : ids.delete(id);
        for (const id of ids) out[id] = old[id] || latest()[id] || 0;
        for (const id in old) if (id.startsWith('local:')) out[id] = 0;
        store.set('rodix-dpc-fav', out);
      } catch (e) { console.warn('favoritos', e); /* fica no aparelho e tenta depois */ }
    })().finally(() => { syncing = null; }));
  }
  const heart = id => `<button type="button" class="dpx-fav" data-dpc="fav" data-k="${E(id)}" aria-pressed="${isFav(id)}" aria-label="${E(T('Favoritar'))}"></button>`;

  /* ---- atualizações: nunca instala nada sem o jogador tocar ---- */
  const installed = id => DP.list().find(p => p.comm && p.comm.id === id);
  const outdated = pk => !!(pk && pk.comm && (pk.tourNew || latest()[pk.comm.id] > pk.comm.up));
  const pendingList = () => DP.list().filter(outdated);
  const favUpdated = id => { const seen = favs()[id]; return !!seen && latest()[id] > seen && !installed(id); };
  const seal = id => { const p = installed(id); return p && outdated(p) ? `<span class="dpx-seal">${E(T('Atualização disponível'))}</span>` : favUpdated(id) ? `<span class="dpx-seal">${E(T('Atualizado'))}</span>` : ''; };
  const watched = () => [...new Set(DP.list().filter(p => p.comm).map(p => p.comm.id).concat(Object.keys(favs()).filter(k => !k.startsWith('local:'))))];
  function remember(ups) {
    const l = latest(), f = favs();
    for (const id in ups) { if (ups[id]) l[id] = ups[id]; else delete l[id]; if (f[id] === 0 && ups[id]) f[id] = ups[id]; }
    store.set('rodix-dpc-latest', l); store.set('rodix-dpc-fav', f);
  }
  let told = '';
  function notify() {
    banner();
    const n = pendingList().length, f = Object.keys(favs()).filter(favUpdated).length, sig = n + '/' + f;
    if (sig === told || (!n && !f)) return; told = sig;
    toast(n ? T('Atualizações de DataPacks disponíveis') + ': ' + n : T('Um favorito seu recebeu atualização.'));
  }
  /* consulta leve: só a data de cada pacote instalado ou favorito, no máximo a cada meia hora */
  async function checkNew(minAge) {
    await DP.ready;
    const ids = watched().slice(0, 40), last = store.get('rodix-dpc-checked', {});
    if (ids.length && (Date.now() - (last.at || 0) >= minAge || ids.some(i => !(last.ids || []).includes(i)))) {
      try {
        await sync(); const ups = {};
        for (const id of watched().slice(0, 40)) ups[id] = await get('dp/pub/' + encodeURIComponent(id) + '/up');
        remember(ups); store.set('rodix-dpc-checked', { at: Date.now(), ids: Object.keys(ups) });
      } catch (e) { /* sem internet: usa o que já sabia */ }
    }
    notify();
  }
  window.addEventListener('online', () => checkNew(600000));
  async function install(key) {
    const old = DP.find(key), id = old.comm.id;
    const meta = await get('dp/pub/' + encodeURIComponent(id)); if (!meta) return false;
    const { pk } = await fetchPack({ id }); pk.manifest.id = old.manifest.id; pk.comm = { id, up: meta.up, ver: meta.ver };
    remember({ [id]: meta.up }); return DP.add(pk, !!old.on);
  }
  const ask = (title, msg, ok, key) => modal(`<h2>${E(T(title))}</h2><p>${E(T(msg))}</p><div class="row" style="gap:8px">${B(ok, title, 'pri', `data-k="${E(key)}"`)}${B('close', 'Cancelar')}</div>`);
  function refresh() {
    const v = root().dataset.view;
    if (shown) view(shown); else if (v === 'home') paintHub(items ? 'ok' : 'off'); else if (v === 'explore' && items) paint(); else if (v === 'mine') DPUI.mine();
  }
  /* para "Meus": busca a lista só quando a aba de favoritos precisa dela */
  async function ensure() {
    if (items || !Object.keys(favs()).some(k => !k.startsWith('local:'))) return false;
    try { await load(); return true; } catch (e) { return false; }
  }
  const favCards = () => { const l = (items || []).filter(p => visible(p) && isFav(p.id)); return { html: l.map(p => card(p)).join(''), ids: l.map(p => p.id) }; };

  const hist = {};
  async function history(p) {
    const key = p.id + ':' + p.up;
    if (!hist[key]) { try { hist[key] = Object.values(await get('dp/hist/' + encodeURIComponent(p.id)) || {}).filter(h => h && clean(h.ver) && clean(h.notes || '')).sort((a, b) => b.at - a.at).slice(0, 20); } catch (e) { return; } }
    const el = $('#dpc-hist'); if (!el || el.dataset.k !== p.id || !hist[key].length) return;
    el.innerHTML = `<div class="dpx-h"><b>${E(T('Histórico de versões'))}</b></div>` + hist[key].map(h => `<div class="dpx-ver"><b translate="no">v${E(h.ver)}</b> <small>${E(new Date(h.at).toLocaleDateString())}</small><p translate="no">${E(h.notes || '—')}</p></div>`).join('');
  }

  /* ---- telas ---- */
  const E = v => esc(v), B = (a, label, cls, extra) => `<button type="button" class="btn ${cls || ''}" data-dpc="${a}" ${extra || ''}>${E(T(label))}</button>`;
  const X = (a, label, cls, extra) => `<button type="button" class="dpx-b ${cls || ''}" data-dpc="${a}" ${extra || ''}>${E(T(label))}</button>`;
  const root = () => $('#dp-root');
  const page = (title, back, body) => { shown = null; DPS.shell(null, T(title), `data-dpc="${back}"`, body); DPS.top(); };
  const fld = (id, label, v, extra) => `<label class="stack" style="gap:4px"><span class="lbl">${E(T(label))}</span><input class="inp" style="width:100%;box-sizing:border-box" id="${id}" value="${E(v || '')}" ${extra || ''}></label>`;
  const sel = (id, label, opts, v) => `<label class="field"><span class="lbl">${E(T(label))}</span><select id="${id}">${opts.map(([k, n]) => `<option value="${E(k)}" ${k === v ? 'selected' : ''}>${E(n)}</option>`).join('')}</select></label>`;
  const check = (id, label) => `<label class="row" style="gap:8px;align-items:flex-start"><input type="checkbox" id="${id}" style="width:20px;height:20px;flex:none"><span class="fine">${E(T(label))}</span></label>`;
  const showRules = () => modal(`<h2>${E(T('Regras e privacidade'))}</h2>${RULES.map(x => `<p style="margin:0 0 6px">${E(T(x))}</p>`).join('')}<div class="row" style="gap:8px">${B('close', 'Entendi', 'pri')}<button type="button" class="btn" data-dpa="parents">${E(T('Controle dos pais'))}</button></div>`);
  const info = msg => modal(`<p>${E(T(msg))}</p><div class="row">${B('close', 'Entendi', 'pri')}</div>`);
  const fail = e => { console.warn(e); info(A.friendly(e)); };
  const once = async fn => { if (busy) return; busy = true; try { await fn(); } catch (e) { fail(e); } finally { busy = false; } };

  const CATS = [['full', 'Completo'], ['teams', 'Clubes e escudos'], ['squads', 'Elencos'], ['comps', 'Campeonatos'], ['kits', 'Uniformes']];
  const catName = k => T((CATS.find(c => c[0] === k) || CATS[0])[1]);
  const natName = k => k && NATIONS[k] ? NATIONS[k].n : '';
  const compName2 = k => { const o = k && DP.compObj(k); return o ? o.n : ''; };
  const avg = p => p.rn ? p.rsum / p.rn : 0;
  const stars = p => p.rn ? '★ ' + avg(p).toFixed(1) + ' (' + p.rn + ')' : T('Sem avaliações');
  const date = p => new Date(p.up).toLocaleDateString();
  const kb = n => n > 999999 ? (n / 1e6).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';
  const blocked = () => store.get('rodix-dpc-blocked', []);
  const showBlocked = () => {
    const nicks = store.get('rodix-dpc-blocknick', {}), nick = id => nicks[id] || ((items || []).find(x => x.uid === id) || {}).nick || T('Jogador');
    const list = blocked().filter((id, i, l) => l.indexOf(id) === i);
    modal(`<h2>${E(T('Jogadores bloqueados'))}</h2>${list.length ? list.map(id => `<div class="row" style="gap:8px;justify-content:space-between;align-items:center;margin:0 0 8px"><b translate="no">${E(nick(id))}</b>${B('unblock-one', 'Desbloquear', '', `data-k="${E(id)}"`)}</div>`).join('') : `<p>${E(T('Você não bloqueou ninguém.'))}</p>`}<div class="row">${B('close', 'Fechar', 'pri')}</div>`);
  };
  const visible = p => (!store.get('rodix-dpa-safe', {}).off || (user && p.uid === user.uid)) && (p.rep < HIDE || (user && p.uid === user.uid)) && !blocked().includes(p.uid) && clean(p.name) && clean(p.nick) && clean(p.desc || '');

  async function load() {
    const j = await get('dp/pub') || {}; countCreators(j);
    items = Object.entries(j).map(([id, p]) => Object.assign({ id }, p)).filter(p => p && p.name && p.uid);
    loadedAt = Date.now(); const ups = {}; for (const id of watched()) ups[id] = null; for (const p of items) ups[p.id] = p.up; remember(ups);
  }
  const TABS = [['week', 'Destaques da semana'], ['dl', 'Mais baixados'], ['new', 'Mais recentes'], ['rate', 'Mais bem avaliados'], ['all', 'Todas as criações'], ['mine', 'Meus DataPacks'], ['pubs', 'Minhas publicações']];
  function listFor() {
    let l = items.filter(visible);
    if (tab === 'pubs') l = l.filter(p => user && p.uid === user.uid);
    const q = norm(query).trim(); if (q) l = l.filter(p => norm(p.name + ' ' + p.nick).includes(q) || norm(p.id) === q);
    for (const k in filt) if (filt[k]) l = l.filter(p => p[k] === filt[k]);
    const score = p => p.dl + avg(p) * Math.min(p.rn, 20) * 2;
    if (tab === 'week') l = l.filter(p => p.up > Date.now() - 7 * 864e5).sort((a, b) => score(b) - score(a)).slice(0, 12);
    else if (tab === 'dl') l.sort((a, b) => b.dl - a.dl);
    else if (tab === 'rate') l = l.filter(p => p.rn).sort((a, b) => avg(b) - avg(a) || b.rn - a.rn);
    else if (tab === 'all') l.sort((a, b) => a.name.localeCompare(b.name));
    else l.sort((a, b) => b.up - a.up);
    return l;
  }
  const card = (p, rank) => `<div class="dpx-w"><button type="button" class="dpx-card" data-dpc="view" data-k="${E(p.id)}"><span class="dpx-cv"><span data-cover="${E(p.id)}">${DPS.art(p.name)}</span><span class="dpx-pill"><i>⬇ ${+p.dl || 0}</i><i>★ ${p.rn ? avg(p).toFixed(1) : '–'}</i></span>${rank ? `<span class="dpx-rank">${rank}</span>` : ''}${seal(p.id)}</span><span class="dpx-tx"><b translate="no">${E(p.name)}</b><small>${E(catName(p.cat))}</small></span></button>${A.by(p)}${heart(p.id)}</div>`;
  async function cover(id) {
    if (covers[id] === undefined) { try { const d = await get('dp/cover/' + encodeURIComponent(id)); covers[id] = typeof d === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(d) && await DPIMG.ok(d) ? d : ''; } catch (e) { return; /* sem conferir, fica a arte padrão */ } }
    if (covers[id]) document.querySelectorAll('#dp-root [data-cover]').forEach(el => { if (el.dataset.cover === id && !el.querySelector('img')) el.innerHTML = `<img src="${covers[id]}" alt="">`; });
  }
  const loadCovers = () => A.fill() || [...new Set([...document.querySelectorAll('#dp-root [data-cover]')].map(el => el.dataset.cover))].forEach(cover);
  const empty = () => `<div class="dpx-empty"><b>${E(T('A comunidade começa com você!'))}</b><span>${E(T('Seja o primeiro a publicar um DataPack no Rodix Football.'))}</span>${X('create', 'Criar agora', 'pri')}</div>`;
  const offline = () => `<div class="dpx-empty"><span>${E(T('Sem conexão. O que está no aparelho continua funcionando.'))}</span>${X('reload', 'Tentar de novo', 'pri')}</div>`;

  /* ---- tela inicial: destaque, atalhos, ranking e novidades ---- */
  function hubBody(state) {
    const all = state === 'ok' ? items.filter(visible) : [];
    const week = all.filter(p => p.up > Date.now() - 7 * 864e5), score = p => p.dl + avg(p) * Math.min(p.rn, 20) * 2;
    const top = (week.length ? week : all).slice().sort((a, b) => score(b) - score(a))[0];
    const hero = top
      ? `<div class="dpx-hero"><span class="dpx-bg"><span data-cover="${E(top.id)}">${DPS.art(top.name)}</span></span><div class="dpx-in"><span class="dpx-tag">${E(T('Destaque'))}</span><h3 translate="no">${E(top.name)}</h3><p>⬇ ${+top.dl || 0} · ${E(stars(top))}</p>${A.by(top)}<div class="dpx-btns">${X('view', 'Ver pacote', 'pri', `data-k="${E(top.id)}"`)}${X('explore', 'Explorar')}${heart(top.id)}</div></div></div>`
      : `<div class="dpx-hero"><span class="dpx-bg">${DPS.art('Rodix Football', 145)}</span><div class="dpx-in"><span class="dpx-tag">DataPacks</span><h3>${E(T('Seu futebol, do seu jeito'))}</h3><p>${E(T('Crie clubes, escudos, uniformes e elencos, e compartilhe com a comunidade.'))}</p><div class="dpx-btns"><button type="button" class="dpx-b pri" data-dp="create">${E(T('Criar DataPack'))}</button><button type="button" class="dpx-b" data-dp="demo">${E(T('Testar pacote demo'))}</button></div></div></div>`;
    const act = (attr, icon, label) => `<button type="button" class="dpx-act" ${attr}><i>${ico(icon, 20)}</i><span>${E(T(label))}</span></button>`;
    const acts = `<div class="dpx-acts">${act('data-dp="create"', 'shield', 'Criar DataPack')}${act('data-dp="import"', 'folder', 'Importar .zip')}${act('data-dp="demo"', 'ball', 'Pacote demo')}${act('data-dp="tut"', 'boot', 'Tutorial')}</div>`;
    const row = (title, list, tabKey, ranked) => list.length ? `<div class="dpx-h"><b>${E(T(title))}</b><button type="button" data-dpc="see" data-k="${tabKey}">${E(T('Ver tudo'))} ›</button></div><div class="dpx-row">${list.map((p, i) => card(p, ranked ? i + 1 : 0)).join('')}</div>` : '';
    let community;
    if (state === 'loading') community = `<p class="mut" style="margin-top:20px">${E(T('Carregando…'))}</p>`;
    else if (state === 'off') community = `<div style="margin-top:20px">${offline()}</div>`;
    else if (!all.length) community = `<div style="margin-top:20px">${empty()}</div>`;
    else community = row('Ranking de downloads', all.slice().sort((a, b) => b.dl - a.dl).slice(0, 10), 'dl', true)
      + row('Mais bem avaliados', all.filter(p => p.rn).sort((a, b) => avg(b) - avg(a) || b.rn - a.rn).slice(0, 10), 'rate')
      + row('Recém-publicados', all.slice().sort((a, b) => b.up - a.up).slice(0, 10), 'new')
      + `<div class="dpx-h"><b>${E(T('Categorias'))}</b></div><div class="dpx-chips">${CATS.map(([k, n]) => `<button type="button" data-dpc="seecat" data-k="${k}">${E(T(n))}</button>`).join('')}</div>`;
    const tool = (a, label) => `<button type="button" data-dp="${a}">${E(T(label))}</button>`;
    const n = pendingList().length, upd = n ? `<div class="dpx-upd"><b>${E(T('Atualização disponível'))} (${n})</b><div class="dpx-btns">${X('updates', 'Ver')}${X('upd-all', 'Atualizar todos', 'pri')}</div></div>` : '';
    return upd + hero + acts + community + `<div class="dpx-tools">${tool('editor', 'Editor de equipes')}${tool('export', 'Exportar DataPack')}${tool('restore', 'Restaurar dados originais')}${tool('backups', 'Restaurar backup')}${tool('how', 'Como funciona?')}<button type="button" data-dpc="blocked">${E(T('Jogadores bloqueados'))}</button><button type="button" data-dpc="rules">${E(T('Regras e privacidade'))}</button></div>`;
  }
  function paintHub(state) { DPS.shell('home', 'DataPacks', 'data-dp="menu"', hubBody(state)); loadCovers(); }
  async function hub() {
    shown = null; paintHub(items ? 'ok' : 'loading'); DPS.top();
    let state = 'ok'; try { if (!items || Date.now() - loadedAt > 180000) { await load(); await sync(); } notify(); } catch (e) { state = items ? 'ok' : 'off'; }
    const s = document.querySelector('#s-dp'), y = s.scrollTop;
    if (root().dataset.view === 'home') { paintHub(state); s.scrollTop = y; if (state === 'ok') A.prompt(); }
  }

  /* ---- explorar ---- */
  function results() {
    const box = $('#dpc-list'); if (!box) return;
    const l = listFor();
    if (!items.filter(visible).length) box.innerHTML = empty();
    else if (!l.length) box.innerHTML = `<div class="dpx-empty"><span>${E(T('Nada encontrado aqui.'))}</span></div>`;
    else { box.innerHTML = `<div class="dpx-grid">${l.slice(0, 60).map((p, i) => card(p, tab === 'dl' && i < 10 ? i + 1 : 0)).join('')}</div>`; loadCovers(); }
  }
  function paint() {
    shown = null;
    const chip = (a, k, n, on) => `<button type="button" data-dpc="${a}" data-k="${k}" aria-pressed="${on}">${E(T(n))}</button>`;
    const any = t => [['', T(t)]];
    const nats = any('Todos os países').concat([...new Set(items.map(p => p.country).filter(natName))].map(k => [k, natName(k)]));
    const comps = any('Todos os campeonatos').concat([...new Set(items.map(p => p.comp).filter(compName2))].map(k => [k, compName2(k)]));
    const pick = (id, opts, v) => `<select id="${id}">${opts.map(([k, n]) => `<option value="${E(k)}" ${k === v ? 'selected' : ''}>${E(n)}</option>`).join('')}</select>`;
    if (root().dataset.view !== 'explore') DPS.top();
    DPS.shell('explore', T('Explorar'), 'data-dp="home"', `<div class="dpx-chips" style="margin-top:0">${TABS.map(([k, n]) => chip('tab', k, n, tab === k)).join('')}</div><div class="dpx-three"><input class="inp" id="dpc-q" placeholder="🔎 ${E(T('Pesquisar por nome ou código'))}" value="${E(query)}" maxlength="40">${pick('dpc-country', nats, filt.country)}${pick('dpc-comp', comps, filt.comp)}</div><div class="dpx-chips" style="margin-top:0">${chip('cat', '', 'Todos', !filt.cat)}${CATS.map(([k, n]) => chip('cat', k, n, filt.cat === k)).join('')}</div><div id="dpc-list"></div>`);
    $('#dpc-q').oninput = ev => { query = ev.target.value; results(); };
    root().onchange = ev => { const k = ev.target.id.replace('dpc-', ''); if (k in filt) { filt[k] = ev.target.value; results(); } };
    results();
  }
  async function open() {
    await DP.ready; show('s-dp');
    DPS.shell('explore', T('Explorar'), 'data-dp="home"', `<p class="mut">${E(T('Carregando…'))}</p>`); DPS.top();
    try { await load(); await sync(); paint(); notify(); }
    catch (e) { console.warn(e); DPS.shell('explore', T('Explorar'), 'data-dp="home"', offline()); }
  }

  /* ---- página do pacote ---- */
  function view(id) {
    const p = items.find(x => x.id === id); if (!p) return paint();
    const mine = user && p.uid === user.uid, pid = `data-k="${E(p.id)}"`, mn = store.get('rodix-dpc-myrate', {})[p.id] || 0;
    const stat = (v, l) => `<div><b>${E(v)}</b><small>${E(T(l))}</small></div>`;
    const inst = installed(p.id), old = inst && outdated(inst);
    const main = (old ? X('upd', 'Atualizar', 'pri', `data-k="${E(inst.key)}"`) : X('apply', 'Aplicar', 'pri', pid) + X('get', 'Baixar gratuitamente', '', pid)) + X('share', 'Compartilhar', '', pid) + (inst && inst.prev ? X('rev', 'Voltar à versão anterior', '', `data-k="${E(inst.key)}"`) : '') + `<div class="dpx-favline">${heart(p.id)}<span>${E(T('Favoritar'))}</span></div>`;
    page('Página do pacote', 'list', `<h3 class="dpx-title" translate="no">${E(p.name)}</h3><div class="dpx-page"><div><span class="dpx-cv"><span data-cover="${E(p.id)}">${DPS.art(p.name)}</span></span><div style="margin-top:10px">${A.by(p)}</div><p class="mut" style="margin:4px 0 0" translate="no">v${E(p.ver)} · ${E(catName(p.cat))}${natName(p.country) ? ' · ' + E(natName(p.country)) : ''}${compName2(p.comp) ? ' · ' + E(compName2(p.comp)) : ''}</p><p style="white-space:pre-wrap" translate="no">${E(p.desc)}</p><p class="fine">${E(T('Compatível com Rodix Football 1.4'))}</p>${old ? `<p><span class="dpx-seal" style="position:static">${E(T('Atualização disponível'))}</span></p>` : ''}<div id="dpc-hist" data-k="${E(p.id)}"></div>${p.rep >= HIDE ? `<p class="fine">${E(T('Oculto por denúncias. Só você vê.'))}</p>` : ''}</div><div><div class="dpx-btns" style="flex-direction:column;align-items:stretch">${main}</div><div class="dpx-stats">${stat(+p.dl || 0, 'downloads')}${stat(p.rn ? avg(p).toFixed(1) + ' ★' : '–', 'avaliações')}${stat(kb(p.size), 'Tamanho')}${stat(date(p), 'Atualizado em')}${stat(+p.clubs || 0, 'clubes')}${stat(+p.players || 0, 'jogadores')}</div>${mine ? `<div class="dpx-btns">${X('update', 'Atualizar publicação', '', pid)}${X('unpub', 'Excluir publicação', 'ghost', pid)}</div>` : `<div class="dpx-btns"><span class="lbl">${E(T('Sua nota'))}</span>${[1, 2, 3, 4, 5].map(n => `<button type="button" class="dpx-star ${n <= mn ? 'on' : ''}" data-dpc="star" data-k="${E(p.id)}" data-n="${n}" aria-label="${n}">★</button>`).join('')}</div><div class="dpx-btns" style="margin-top:8px">${X('report', 'Denunciar', 'ghost', pid)}${X('block', 'Bloquear jogador', 'ghost', pid)}</div>`}</div></div>`);
    shown = id; cover(id); history(p);
    if (isFav(id)) { const f = favs(); f[id] = p.up; store.set('rodix-dpc-fav', f); }
  }
  async function fetchPack(p) {
    const b64 = await get('dp/file/' + encodeURIComponent(p.id), user ? await token('user') : null);
    if (typeof b64 !== 'string' || b64.length > 1500000) throw new Error('404');
    const bytes = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
    const pk = await DP.parse(bytes); if (!texts(pk).every(clean)) throw new Error('moderation');
    if (!await DPIMG.all(Object.values(pk.images))) throw new Error('image-bad');
    return { bytes, pk };
  }
  async function countDownload(p) {
    try { const me = await anyone(); await patch({ ['dp/dl/' + p.id + '/' + me.uid]: true, ['dp/pub/' + p.id + '/dl']: inc(1) }, me.id); p.dl++; } catch (e) { /* já contado */ }
  }

  /* ---- conta (telas em account.js) ---- */
  const save = () => { if (user) store.set('rodix-dpc-user', user.remember === false ? null : user); };
  const logout = () => { user = null; tok = {}; store.set('rodix-dpc-user', null); store.set('rodix-dpc-favpend', null); };
  /* publicações antigas passam a mostrar o nome de usuário da conta */
  async function syncNick() {
    if (!user || !user.nick) return;
    try { if (!items) await load(); const body = {}; for (const p of items) if (p.uid === user.uid && p.nick !== user.nick && p.rep < HIDE) body['dp/pub/' + p.id + '/nick'] = user.nick; if (!Object.keys(body).length) return; await patch(body, await token('user')); for (const p of items) if (p.uid === user.uid) p.nick = user.nick; } catch (e) { console.warn('autor', e); }
  }
  async function deleteAccount() {
    const id = await token('user', true), uid = user.uid; await load(); await A.loadMe();
    const own = items.filter(x => x.uid === uid);
    for (const p of own) await patch({ ['dp/hist/' + p.id]: null }, id).catch(() => { });
    const body = {}; for (const p of own) Object.assign(body, { ['dp/pub/' + p.id]: null, ['dp/file/' + p.id]: null, ['dp/cover/' + p.id]: null });
    for (const p of own) if (p.h && p.rep < HIDE) body['dp/hash/' + p.h] = null; /* o de pacote oculto fica, para não voltar */
    if (user.nick) Object.assign(body, { ['dp/users/' + uid]: null, ['dp/names/' + user.nick.toLowerCase()]: null });
    if (Object.keys(body).length) await patch(body, id);
    await patch({ ['dp/fav/' + uid]: null }, id).catch(() => { });
    await post('delete', { idToken: id }); logout(); store.set('rodix-dpc-pubs', null); loadedAt = 0;
  }
  const A = DPA_MAKE({
    store, get, post, patch, sync, load, logout, syncNick,
    user: () => user, save,
    setUser: (u, idToken) => { user = u; tok.user = { id: idToken, uid: u.uid, exp: Date.now() + 3500000 }; save(); },
    token: force => token('user', force),
    page: (title, body) => { shown = null; DPS.shell(null, title, 'data-dpa="back"', body); DPS.top(); },
    info: m => info(m), rules: () => showRules(), blocked: () => showBlocked(), home: () => hub(), covers: () => loadCovers(), card: p => card(p),
    packsOf: uid => (items || []).filter(p => p.uid === uid && visible(p)).sort((a, b) => b.up - a.up), remove: deleteAccount
  });

  /* ---- publicar ---- */
  const links = () => store.get('rodix-dpc-pubs', {});
  const FROZEN = 'Este pacote está oculto por denúncias e não pode ser alterado. Para apagar tudo, exclua sua conta.';
  const sha = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(b => b.toString(16).padStart(2, '0')).join('');
  /* identificador do aparelho (no app: o do sistema, que continua o mesmo se reinstalar o jogo). Só vai embaralhado com o código do pacote */
  async function deviceMark(packId) {
    let id = null;
    try { const P = window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform() && Capacitor.Plugins; if (P && P.Device) id = (await P.Device.getId()).identifier; } catch (e) { console.warn(e); }
    if (!id) { id = store.get('rodix-dpc-device', null); if (!id) { id = [...crypto.getRandomValues(new Uint8Array(16))].join('.'); store.set('rodix-dpc-device', id); } }
    return sha(id + ':' + packId);
  }
  /* impressão digital do conteúdo (não conta nome, descrição nem capa): SHA-256 com as chaves em ordem */
  async function fingerprint(pk) {
    const img = p => (p && pk.images[p]) || undefined;
    const stable = v => Array.isArray(v) ? '[' + v.map(stable).join() + ']' : v && typeof v === 'object' ? '{' + Object.keys(v).filter(k => v[k] !== undefined && v[k] !== '').sort().map(k => JSON.stringify(k) + ':' + stable(v[k])).join() + '}' : JSON.stringify(v === undefined ? null : v);
    const kits = k => k && Object.fromEntries(Object.entries(k).map(([n, x]) => [n, x && Object.assign({}, x, { image: img(x.image) })]));
    const data = [pk.teams.map(t => Object.assign({}, t, { badge: img(t.badge), kits: kits(t.kits) })), pk.players, pk.competitions.map(c => Object.assign({}, c, { logo: img(c.logo) })), pk.stadiums];
    return sha(stable(data));
  }
  let pub = null;
  function paintForm(pk, old, mine, me) {
    const m = pk.manifest, nats = [['', T('(nenhum)')]].concat(Object.keys(NATIONS).map(k => [k, NATIONS[k].n]).sort((a, b) => a[1].localeCompare(b[1])));
    page(old ? 'Atualizar publicação' : 'Publicar na comunidade', 'list', `<div class="card stack">${sel('dpc-pack', 'DataPack', mine.map(x => [x.key, x.manifest.name]), pk.key)}${fld('dpc-name', 'Nome do pacote', old ? old.name : m.name, 'maxlength="40"')}<div class="row" style="gap:8px;align-items:center"><span class="lbl">${E(T('Autor'))}</span>${A.av(me.uid)}<b translate="no">${E(me.nick)}</b></div>${fld('dpc-desc', 'Descrição', old ? old.desc : m.description, 'maxlength="300"')}${old ? fld('dpc-notes', 'Novidades desta versão', '', 'maxlength="300"') : ''}<div class="grid2">${sel('dpc-fcat', 'Categoria', CATS.map(([k, n]) => [k, T(n)]), old ? old.cat : 'full')}${fld('dpc-ver', 'Versão', old ? (/^\d+$/.test(old.ver) ? String(+old.ver + 1) : old.ver) : m.version, 'maxlength="10"')}${sel('dpc-fnat', 'País', nats, old ? old.country : '')}${sel('dpc-fcomp', 'Campeonato', [['', T('(nenhum)')]].concat(DP.comps().map(i => [i, DP.compObj(i).n])), old ? old.comp : '')}</div><label class="stack" style="gap:4px"><span class="lbl">${E(T('Imagem de capa'))}</span><input type="file" id="dpc-img" accept="image/png,image/jpeg,image/webp"><span id="dpc-prev"></span></label>${check('dpc-auth', 'Declaro que criei este conteúdo ou tenho autorização para publicá-lo.')}<div class="row">${B('publish', 'Publicar na comunidade', 'pri')}</div><p class="fine">${E(T('Seu apelido e o pacote ficam públicos. Seu e-mail não aparece.'))}</p></div>`);
  }
  async function form(key, pubId) {
    await DP.ready; show('s-dp');
    if (!items) { try { await load(); } catch (e) { items = null; return fail(e); } }
    if (!user || !user.nick) return A.require(() => form(key, pubId));
    const mine = DP.list(); if (!mine.length) return info('Crie um DataPack primeiro.');
    const old = items.find(x => x.id === (pubId || links()[key]) && x.uid === user.uid);
    const pk = DP.find(key) || DP.find(Object.keys(links()).find(k => links()[k] === pubId)) || mine[0];
    pub = { key: pk.key, id: old ? old.id : null, cover: '' };
    paintForm(pk, old, mine, user);
    A.fill(); root().onchange = async ev => {
      if (ev.target.id === 'dpc-pack') return form(ev.target.value, null);
      if (ev.target.id !== 'dpc-img') return;
      const f = ev.target.files[0]; if (!f) return;
      pub.cover = ''; $('#dpc-prev').innerHTML = '';
      try { const c = await shrink(f); if (!await DPIMG.ok(c)) return info('Esta imagem parece imprópria e não pode ser usada.'); pub.cover = c; $('#dpc-prev').innerHTML = `<img src="${c}" alt="" style="max-width:200px;border-radius:8px">`; }
      catch (e) { info(e.message === 'img-model' ? A.friendly(e) : 'Imagem inválida ou grande demais.'); }
    };
  }
  async function shrink(file) {
    if (file.size > 8e6) throw new Error('img');
    const url = URL.createObjectURL(file);
    try {
      const im = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('img')); i.src = url; });
      const c = document.createElement('canvas'); c.width = 320; c.height = 180; const k = Math.max(320 / im.naturalWidth, 180 / im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k;
      c.getContext('2d').drawImage(im, (320 - w) / 2, (180 - h) / 2, w, h);
      for (const q of [0.82, 0.6, 0.4]) { const out = c.toDataURL('image/jpeg', q); if (out.length <= 60000) return out; }
      throw new Error('img');
    } finally { URL.revokeObjectURL(url); }
  }
  async function publish() {
    const pk = DP.find(pub.key), val = id => $('#' + id).value.trim().replace(/[<>]/g, '');
    const f = { nick: user.nick, name: val('dpc-name'), desc: val('dpc-desc'), ver: val('dpc-ver') || '1', authorized: $('#dpc-auth').checked };
    const notes = $('#dpc-notes') ? val('dpc-notes') : '';
    const bad = review(f, pk) || (clean(notes) && !contact(notes) ? null : 'O texto tem palavras ou contatos não permitidos.'); if (bad) return info(bad);
    const out = JSON.parse(JSON.stringify(pk)); Object.assign(out.manifest, { name: f.name, author: f.nick, description: f.desc, version: f.ver });
    const bytes = DP.toZip(out); if (bytes.length > MAXZIP) return info('Pacote grande demais para publicar (máximo 1 MB). Use imagens menores.');
    const sent = await DP.parse(bytes); /* mesma validação de quem vai baixar */
    if (!await DPIMG.all((pub.cover ? [pub.cover] : []).concat(Object.values(sent.images)))) return info('Uma imagem do pacote parece imprópria e não pode ser publicada.');
    const prev = pub.id && items.find(x => x.id === pub.id);
    if (prev && prev.rep >= HIDE) return info(FROZEN);
    /* conteúdo idêntico: confere o que vai subir e o que está no aparelho (cópia baixada de outra pessoa) */
    const h = await fingerprint(sent);
    for (const x of new Set([h, await fingerprint(pk)])) { const owner = await get('dp/hash/' + x); if (owner && owner !== pub.id) return info('Este conteúdo já foi publicado.'); }
    let bin = ''; for (let i = 0; i < bytes.length; i += 32768) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 32768));
    const st = DP.stats(pk), id = pub.id || 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    const data = { uid: user.uid, nick: f.nick, name: f.name, desc: f.desc, cat: $('#dpc-fcat').value, ver: f.ver, country: $('#dpc-fnat').value, comp: $('#dpc-fcomp').value, size: bytes.length, up: NOW, ok: true, clubs: st.clubs, players: st.players, comps: st.comps };
    const body = { ['dp/file/' + id]: btoa(bin), 'dp/meta/first': true };
    if (pub.cover) body['dp/cover/' + id] = pub.cover;
    if (!prev || prev.h !== h) { data.h = h; body['dp/hash/' + h] = id; if (prev && prev.h) body['dp/hash/' + prev.h] = null; }
    if (pub.id) { delete data.uid; for (const k in data) body['dp/pub/' + id + '/' + k] = data[k]; }
    else { body['dp/pub/' + id] = Object.assign(data, { dl: 0, rsum: 0, rn: 0, rep: 0 }); body['dp/last/' + user.uid] = { id, at: NOW }; }
    try { await patch(body, await token('user', true)); }
    catch (e) { if (/denied|401/i.test(e.message) && !pub.id) return info('Publicação recusada. Espere 10 minutos entre publicações novas.'); throw e; }
    try { await patch({ ['dp/hist/' + id + '/v' + Date.now().toString(36)]: { ver: f.ver, notes, at: NOW } }, await token('user')); } catch (e) { console.warn('histórico', e); }
    const l = links(); l[pub.key] = id; store.set('rodix-dpc-pubs', l); if (pub.cover) covers[id] = pub.cover;
    await load(); view(id); info('Publicado na comunidade!');
  }

  /* ---- menu: só um selo no botão DataPacks quando há atualização ---- */
  function banner() {
    const t = document.querySelector('#s-menu .tilegrid3 [data-dp="open"]'); if (!t) return;
    let el = t.querySelector('.dp-badge'); const n = pendingList().length;
    if (!n) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement('em'); el.className = 'dp-badge'; el.setAttribute('translate', 'no'); t.appendChild(el); }
    el.textContent = n; el.title = T('Atualização disponível');
  }
  /* aviso do menu: fica até 3 jogadores diferentes publicarem; depois some para sempre */
  const creatorsDone = () => !!store.get('rodix-dpc-3creators', 0);
  function firstNotice() {
    const grid = document.querySelector('#s-menu .tilegrid3'); if (!grid) return;
    let el = document.getElementById('dp-banner');
    if (creatorsDone()) { if (el) el.remove(); DPEV.close(); return; }
    if (!el) { grid.insertAdjacentHTML('beforebegin', '<div id="dp-banner" translate="no"></div>'); el = document.getElementById('dp-banner'); }
    DPEV.banner(el);
  }
  function countCreators(packs) {
    if (!creatorsDone() && new Set(Object.values(packs || {}).map(p => p && p.uid).filter(Boolean)).size >= 3) { store.set('rodix-dpc-3creators', 1); firstNotice(); }
  }
  async function refreshBanner() {
    banner(); firstNotice(); checkNew(1800000);
    if (!creatorsDone()) try { countCreators(await req(DB + '/dp/pub.json?orderBy=%22%24key%22&limitToFirst=60')); } catch (e) { }
  }

  /* contato público para denúncias e pedidos (exigência das lojas para conteúdo de usuários) */
  const CONTACT_LINE = 'Suporte: rodix.com.br/legal-rodix-k7q2/suporte.html';
  const RULES = ['Publique só o que você criou ou tem autorização para usar.', 'Nada de ofensas, conteúdo sexual, ódio, violência, links ou contatos.', 'Três denúncias, de contas e aparelhos diferentes, ocultam o pacote. Contas novas podem denunciar depois de 24 horas.', 'Guardamos seu nome de usuário, seus favoritos e o que você publicar. Não pedimos e-mail.', 'Para apagar tudo: Minha conta, Excluir conta.', 'Crie pacotes sem dados pessoais. Menores de 13 anos precisam de um adulto para ter conta.', CONTACT_LINE];

  const WAIT = 'Contas novas podem denunciar depois de 24 horas.';
  const young = () => !user.at || Date.now() - user.at < MINAGE;

  document.addEventListener('click', async ev => {
    const b = ev.target.closest && ev.target.closest('[data-dpc]'); if (!b) return; ev.preventDefault(); ev.stopPropagation();
    const a = b.dataset.dpc, k = b.dataset.k, p = items && items.find(x => x.id === k);
    A.leave();
    if (a === 'close') return closeModal();
    if (a === 'open') return open();
    if (a === 'reload') return open();
    if (a === 'back') { show('s-menu'); return; }
    if (a === 'list') return from === 'home' ? hub() : items ? paint() : open();
    if (a === 'local') return DPUI.mine();
    if (a === 'create') { show('s-dp'); return DPUI.edit(null); }
    if (a === 'explore') return items ? paint() : open();
    if (a === 'see') { tab = k; query = ''; filt = { cat: '', country: '', comp: '' }; return paint(); }
    if (a === 'seecat') { tab = 'all'; query = ''; filt = { cat: k, country: '', comp: '' }; return paint(); }
    if (a === 'cat') { filt.cat = k; return paint(); }
    if (a === 'tab') { if (k === 'mine') return DPUI.mine(); if (k === 'pubs' && !user) return A.require(() => { tab = 'pubs'; paint(); }); tab = k; return paint(); }
    if (a === 'view') { from = root().dataset.view; return view(k); }
    if (a === 'rules') return showRules();
    if (a === 'blocked') return showBlocked();
    if (a === 'unblock-one') { store.set('rodix-dpc-blocked', blocked().filter(x => x !== k)); paint(); return showBlocked(); }
    if (a === 'account') { A.leave(); return A.open(); }
    if (a === 'form') return once(() => form(k));
    if (a === 'publish') return once(publish);
    if (a === 'fav') {
      const on = !isFav(k); setFav(k, on); document.querySelectorAll('[data-dpc="fav"]').forEach(x => { if (x.dataset.k === k) x.setAttribute('aria-pressed', on); });
      toast(T(on ? 'Adicionado aos favoritos.' : 'Removido dos favoritos.')); if (root().dataset.view === 'mine') DPUI.mine(); sync(); return;
    }
    if (a === 'updates') { show('s-dp'); return DPUI.mine('inst'); }
    if (a === 'upd') return ask('Atualizar', 'A versão atual fica guardada e você pode voltar a ela. Mudanças que você fez neste pacote serão substituídas. Suas carreiras não são apagadas.', 'upd-ok', k);
    if (a === 'upd-all') return ask('Atualizar todos', 'A versão atual de cada pacote fica guardada. Mudanças que você fez neles serão substituídas. Suas carreiras não são apagadas.', 'upd-ok', '*');
    if (a === 'upd-ok') { closeModal(); return once(async () => {
      const keys = k === '*' ? pendingList().map(x => x.key) : [k]; let done = 0;
      modal(`<p>${E(T('Atualizando…'))}</p>`);
      for (const key of keys) { try { if (await install(key)) done++; } catch (e) { console.warn(e); } }
      refresh(); banner(); info(done === keys.length ? 'Atualização concluída.' : 'Alguns pacotes não puderam ser atualizados. Eles continuam como estavam.');
    }); }
    if (a === 'rev') return ask('Voltar à versão anterior', 'O pacote volta a como era antes da última atualização. Suas carreiras não são apagadas.', 'rev-ok', k);
    if (a === 'rev-ok') { closeModal(); return once(async () => { const ok = await DP.revert(k); refresh(); banner(); info(ok ? 'Versão anterior restaurada.' : 'Não foi possível concluir. Tente de novo.'); }); }
    if (!p) return;
    if (a === 'get') return once(async () => { const { pk } = await fetchPack(p); pk.comm = { id: p.id, up: p.up, ver: p.ver }; remember({ [p.id]: p.up }); if (await DP.add(pk, false)) { await countDownload(p); view(p.id); info('Baixado. Está em Meus DataPacks.'); } else info('Não foi possível concluir. Tente de novo.'); });
    if (a === 'apply') return once(async () => { const { bytes } = await fetchPack(p); await countDownload(p); remember({ [p.id]: p.up }); await DPUI.importBuf(bytes, { id: p.id, up: p.up, ver: p.ver }); });
    if (a === 'share') return once(async () => { const { pk } = await fetchPack(p); toast(T('Código do pacote') + ': ' + p.id); await DPUI.sharePack(pk, 'Rodix Football · ' + p.name + ' · ' + T('Código do pacote') + ': ' + p.id); });
    if (a === 'update') return once(() => form(null, p.id));
    if ((a === 'unpub' || a === 'unpub-ok' || a === 'update') && p.rep >= HIDE) { closeModal(); return info(FROZEN); }
    if (a === 'unpub') return modal(`<h2>${E(T('Excluir publicação'))}</h2><p>${E(T('O pacote sai da comunidade. A cópia no seu aparelho continua.'))}</p><div class="row" style="gap:8px">${B('unpub-ok', 'Excluir publicação', 'pri', `data-k="${E(p.id)}"`)}${B('close', 'Cancelar')}</div>`);
    if (a === 'unpub-ok') { closeModal(); return once(async () => { await patch({ ['dp/hist/' + p.id]: null }, await token('user')).catch(() => { }); await patch({ ['dp/pub/' + p.id]: null, ['dp/file/' + p.id]: null, ['dp/cover/' + p.id]: null, ...(p.h ? { ['dp/hash/' + p.h]: null } : {}) }, await token('user')); await load(); paint(); }); }
    if (a === 'block') { store.set('rodix-dpc-blocked', blocked().concat(p.uid)); store.set('rodix-dpc-blocknick', Object.assign(store.get('rodix-dpc-blocknick', {}), { [p.uid]: p.nick })); paint(); return info('Você não verá mais os pacotes deste criador.'); }
    if (a === 'star') return once(async () => {
      if (!user || !user.nick) return A.require(() => view(p.id));
      const n = +b.dataset.n;
      try { await patch({ ['dp/rate/' + p.id + '/' + user.uid]: n, ['dp/pub/' + p.id + '/rsum']: inc(n), ['dp/pub/' + p.id + '/rn']: inc(1) }, await token('user')); }
      catch (e) { if (/denied|401/i.test(e.message)) return info('Você já avaliou este pacote.'); throw e; }
      p.rsum += n; p.rn++; const r = store.get('rodix-dpc-myrate', {}); r[p.id] = n; store.set('rodix-dpc-myrate', r); view(p.id);
    });
    if (a === 'report') {
      if (!user || !user.nick) return A.require(() => view(p.id));
      return once(async () => {
        if (!user.at) await A.loadMe();
        if (young()) return info(WAIT);
        modal(`<h2>${E(T('Denunciar'))}</h2><div class="stack" style="gap:6px">${['Conteúdo ofensivo', 'Usa material sem autorização', 'Arquivo com problema', 'Spam'].map(x => B('report-ok', x, '', `data-k="${E(p.id)}" data-n="${E(x)}"`)).join('')}${B('close', 'Cancelar')}</div>`);
      });
    }
    if (a === 'report-ok') { closeModal(); return once(async () => {
      const dev = await deviceMark(p.id);
      try { await patch({ ['dp/report/' + p.id + '/' + user.uid]: { why: b.dataset.n, dev }, ['dp/reportdev/' + p.id + '/' + dev]: user.uid, ['dp/pub/' + p.id + '/rep']: inc(1) }, await token('user')); }
      catch (e) { if (/denied|401/i.test(e.message)) return info(young() ? WAIT : 'Este pacote já recebeu uma denúncia sua ou deste aparelho.'); throw e; }
      p.rep++; info('Denúncia enviada. Obrigado.');
    }); }
  }, true);
  /* ---- telas de exemplo do tutorial (nada é enviado) ---- */
  let touring = null;
  function tourEnd() { if (!touring) return; items = touring.items; loadedAt = touring.at; touring = null; shown = null; }
  function tourList(extra) { tourEnd(); touring = { items, at: loadedAt }; items = (items || []).concat(extra || []); }
  function tourPage(mine, pk) {
    show('s-dp'); from = 'home';
    tourList([{ id: 'tour-ex', uid: mine && user ? user.uid : 'tour', nick: 'Rodix_Fan', name: pk.manifest.name, desc: '', cat: 'full', ver: '1', size: 20480, up: Date.now(), ok: true, clubs: 1, players: 0, comps: 0, dl: 0, rsum: 0, rn: 0, rep: 0 }]);
    if (mine && !user) { user = { uid: 'tour', nick: 'Rodix_Fan' }; items[items.length - 1].uid = 'tour'; try { view('tour-ex'); } finally { user = null; } } else view('tour-ex');
    shown = null;
  }
  function tourForm(pk) { show('s-dp'); paintForm(pk, null, [pk], user && user.nick ? user : { uid: 'tour', nick: 'Rodix_Fan' }); }
  function tourHub() { show('s-dp'); shown = null; paintHub(items ? 'ok' : 'loading'); DPS.top(); }
  function tourAccount(which) { show('s-dp'); A.tour(which); }

  return { tourEnd, tourPage, tourForm, tourHub, tourAccount, accountIcon: () => user && user.nick ? A.av(user.uid, 'big') : '', open, hub, form, banner, firstNotice, refreshBanner, heart, favId, isFav, outdated, pendingList, favCards, ensure, paintCovers: loadCovers };
})();
