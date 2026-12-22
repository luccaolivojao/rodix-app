/* ---------- DATAPACKS · Central da Comunidade (Firebase: Auth + Realtime Database por REST) ----------
   A segurança de verdade fica em firebase/database.rules.json; a moderação automática daqui é a primeira barreira. */
const DPC = (() => {
  const KEY = 'AIzaSyBQx2m_Dh6B2AIlPRf4sb0TJVaFTJPjn_w'; /* chave pública do app web */
  const DB = 'https://rodix-football-5790f-default-rtdb.firebaseio.com';
  const AUTH = 'https://identitytoolkit.googleapis.com/v1/accounts:', TOKEN = 'https://securetoken.googleapis.com/v1/token?key=' + KEY;
  const HIDE = 3, MAXZIP = 1100000;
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
    me.rt = j.refresh_token; store.set('rodix-dpc-' + who, me); tok[who] = { id: j.id_token, uid: me.uid, exp: Date.now() + (+j.expires_in || 3600) * 1000 };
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
  const BAD = /(^|[^a-z0-9])(porra|caralho|buceta|boceta|xoxota|piroca|punheta|arrombad[oa]|fdp|puta|putaria|viado|traveco|macac[oa]s? imund[oa]|nazista|nazismo|hitler|estupro|estuprador|pedofil[oa]|pedofilia|porn|porno|pornografia|xvideos|fuck|fucking|shit|bitch|cunt|nigger|nigga|faggot|whore|rape|pedophile|nazi|mierda|pendejo|maricon|puto|chinga|salope|encule|hurensohn|fotze|orospu|amk)($|[^a-z0-9])/;
  const CONTACT = /(https?:|www\.|\.com\b|\.net\b|\.br\b|@[a-z0-9]|\bpix\b|\d[\d ().-]{7,}\d)/i;
  const clean = v => !BAD.test(norm(v).replace(/0/g, 'o').replace(/[1!]/g, 'i').replace(/3/g, 'e').replace(/[4]/g, 'a'));
  const texts = pk => [pk.manifest.name, pk.manifest.description, pk.manifest.author]
    .concat(pk.teams.flatMap(t => [t.name, t.short, t.stadium]), pk.stadiums.map(x => x.name), pk.competitions.map(x => x.name),
      pk.players.edits.flatMap(e => [e.firstName, e.lastName]), Object.values(pk.players.squads).flat().flatMap(e => [e.firstName, e.lastName])).filter(Boolean);
  function review(f, pk) {
    if (!f.authorized) return 'Confirme que você tem autorização para publicar este conteúdo.';
    if (f.nick.length < 2) return 'Escolha um apelido de criador.';
    if (f.name.length < 2) return 'Dê um nome ao pacote.';
    if (![f.nick, f.name, f.desc].every(v => clean(v) && !CONTACT.test(v))) return 'O texto tem palavras ou contatos não permitidos.';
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
  const outdated = pk => !!(pk && pk.comm && latest()[pk.comm.id] > pk.comm.up);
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
  const info = msg => modal(`<p>${E(T(msg))}</p><div class="row">${B('close', 'Entendi', 'pri')}</div>`);
  const AERR = [['EMAIL_EXISTS', 'Este e-mail já tem conta. Toque em Entrar.'], ['INVALID_LOGIN', 'E-mail ou senha incorretos.'], ['INVALID_PASSWORD', 'E-mail ou senha incorretos.'], ['EMAIL_NOT_FOUND', 'E-mail ou senha incorretos.'], ['WEAK_PASSWORD', 'A senha precisa de pelo menos 6 caracteres.'], ['INVALID_EMAIL', 'E-mail inválido.'], ['TOO_MANY', 'Muitas tentativas. Tente mais tarde.'], ['CREDENTIAL_TOO_OLD', 'Entre de novo na conta e repita.'], ['OFFLINE', 'Sem conexão. O que está no aparelho continua funcionando.']];
  const fail = e => { console.warn(e); const x = AERR.find(q => String(e && e.message).includes(q[0])); info(x ? x[1] : 'Não foi possível concluir. Tente de novo.'); if (!x) { const c = String((e && e.message) || e).slice(0, 80); $('#modal-box p').insertAdjacentHTML('beforeend', `<br><small translate="no">(${E(c)})</small>`); } };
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
  const visible = p => (p.rep < HIDE || (user && p.uid === user.uid)) && !blocked().includes(p.uid) && clean(p.name) && clean(p.nick) && clean(p.desc || '');

  async function load() {
    const j = await get('dp/pub') || {};
    items = Object.entries(j).map(([id, p]) => Object.assign({ id }, p)).filter(p => p && p.name && p.uid);
    loadedAt = Date.now(); const ups = {}; for (const id of watched()) ups[id] = null; for (const p of items) ups[p.id] = p.up; remember(ups);
    if (items.length) firstDone();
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
  const card = (p, rank) => `<div class="dpx-w"><button type="button" class="dpx-card" data-dpc="view" data-k="${E(p.id)}"><span class="dpx-cv"><span data-cover="${E(p.id)}">${DPS.art(p.name)}</span><span class="dpx-pill"><i>⬇ ${+p.dl || 0}</i><i>★ ${p.rn ? avg(p).toFixed(1) : '–'}</i></span>${rank ? `<span class="dpx-rank">${rank}</span>` : ''}${seal(p.id)}</span><span class="dpx-tx"><b translate="no">${E(p.name)}</b><small translate="no">${E(p.nick)} · ${E(catName(p.cat))}</small></span></button>${heart(p.id)}</div>`;
  async function cover(id) {
    if (covers[id] === undefined) { try { const d = await get('dp/cover/' + encodeURIComponent(id)); covers[id] = typeof d === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(d) ? d : ''; } catch (e) { return; } }
    if (covers[id]) document.querySelectorAll('#dp-root [data-cover]').forEach(el => { if (el.dataset.cover === id && !el.querySelector('img')) el.innerHTML = `<img src="${covers[id]}" alt="">`; });
  }
  const loadCovers = () => [...new Set([...document.querySelectorAll('#dp-root [data-cover]')].map(el => el.dataset.cover))].forEach(cover);
  const empty = () => `<div class="dpx-empty"><b>${E(T('A comunidade começa com você!'))}</b><span>${E(T('Seja o primeiro a publicar um DataPack no Rodix Football.'))}</span>${X('create', 'Criar agora', 'pri')}</div>`;
  const offline = () => `<div class="dpx-empty"><span>${E(T('Sem conexão. O que está no aparelho continua funcionando.'))}</span>${X('reload', 'Tentar de novo', 'pri')}</div>`;

  /* ---- tela inicial: destaque, atalhos, ranking e novidades ---- */
  function hubBody(state) {
    const all = state === 'ok' ? items.filter(visible) : [];
    const week = all.filter(p => p.up > Date.now() - 7 * 864e5), score = p => p.dl + avg(p) * Math.min(p.rn, 20) * 2;
    const top = (week.length ? week : all).slice().sort((a, b) => score(b) - score(a))[0];
    const hero = top
      ? `<div class="dpx-hero"><span class="dpx-bg"><span data-cover="${E(top.id)}">${DPS.art(top.name)}</span></span><div class="dpx-in"><span class="dpx-tag">${E(T('Destaque'))}</span><h3 translate="no">${E(top.name)}</h3><p><span translate="no">${E(top.nick)}</span> · ⬇ ${+top.dl || 0} · ${E(stars(top))}</p><div class="dpx-btns">${X('view', 'Ver pacote', 'pri', `data-k="${E(top.id)}"`)}${X('explore', 'Explorar')}${heart(top.id)}</div></div></div>`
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
    return upd + hero + acts + community + `<div class="dpx-tools">${tool('editor', 'Editor de equipes')}${tool('export', 'Exportar DataPack')}${tool('restore', 'Restaurar dados originais')}${tool('backups', 'Restaurar backup')}${tool('how', 'Como funciona?')}<button type="button" data-dpc="rules">${E(T('Regras e privacidade'))}</button></div>`;
  }
  function paintHub(state) { DPS.shell('home', 'DataPacks', 'data-dp="menu"', hubBody(state)); loadCovers(); }
  async function hub() {
    shown = null; paintHub(items ? 'ok' : 'loading'); DPS.top();
    let state = 'ok'; try { if (!items || Date.now() - loadedAt > 180000) { await load(); await sync(); } notify(); } catch (e) { state = items ? 'ok' : 'off'; }
    const s = document.querySelector('#s-dp'), y = s.scrollTop;
    if (root().dataset.view === 'home') { paintHub(state); s.scrollTop = y; }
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
    page('Página do pacote', 'list', `<h3 class="dpx-title" translate="no">${E(p.name)}</h3><div class="dpx-page"><div><span class="dpx-cv"><span data-cover="${E(p.id)}">${DPS.art(p.name)}</span></span><p class="mut" style="margin:12px 0 0" translate="no">${E(T('por'))} ${E(p.nick)} · v${E(p.ver)} · ${E(catName(p.cat))}${natName(p.country) ? ' · ' + E(natName(p.country)) : ''}${compName2(p.comp) ? ' · ' + E(compName2(p.comp)) : ''}</p><p style="white-space:pre-wrap" translate="no">${E(p.desc)}</p><p class="fine">${E(T('Compatível com Rodix Football 1.4'))}</p>${old ? `<p><span class="dpx-seal" style="position:static">${E(T('Atualização disponível'))}</span></p>` : ''}<div id="dpc-hist" data-k="${E(p.id)}"></div>${p.rep >= HIDE ? `<p class="fine">${E(T('Oculto por denúncias. Só você vê.'))}</p>` : ''}</div><div><div class="dpx-btns" style="flex-direction:column;align-items:stretch">${main}</div><div class="dpx-stats">${stat(+p.dl || 0, 'downloads')}${stat(p.rn ? avg(p).toFixed(1) + ' ★' : '–', 'avaliações')}${stat(kb(p.size), 'Tamanho')}${stat(date(p), 'Atualizado em')}${stat(+p.clubs || 0, 'clubes')}${stat(+p.players || 0, 'jogadores')}</div>${mine ? `<div class="dpx-btns">${X('update', 'Atualizar publicação', '', pid)}${X('unpub', 'Excluir publicação', 'ghost', pid)}</div>` : `<div class="dpx-btns"><span class="lbl">${E(T('Sua nota'))}</span>${[1, 2, 3, 4, 5].map(n => `<button type="button" class="dpx-star ${n <= mn ? 'on' : ''}" data-dpc="star" data-k="${E(p.id)}" data-n="${n}" aria-label="${n}">★</button>`).join('')}</div><div class="dpx-btns" style="margin-top:8px">${X('report', 'Denunciar', 'ghost', pid)}${X('block', 'Ocultar criador', 'ghost', pid)}</div>`}</div></div>`);
    shown = id; cover(id); history(p);
    if (isFav(id)) { const f = favs(); f[id] = p.up; store.set('rodix-dpc-fav', f); }
  }
  async function fetchPack(p) {
    const b64 = await get('dp/file/' + encodeURIComponent(p.id), user ? await token('user') : null);
    if (typeof b64 !== 'string' || b64.length > 1500000) throw new Error('404');
    const bytes = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
    const pk = await DP.parse(bytes); if (!texts(pk).every(clean)) throw new Error('moderation');
    return { bytes, pk };
  }
  async function countDownload(p) {
    try { const me = await anyone(); await patch({ ['dp/dl/' + p.id + '/' + me.uid]: true, ['dp/pub/' + p.id + '/dl']: inc(1) }, me.id); p.dl++; } catch (e) { /* já contado */ }
  }

  /* ---- conta ---- */
  function account(then) {
    after = then || null;
    if (!user) return page('Entrar', 'list', `<div class="card stack">${fld('dpc-email', 'E-mail', '', 'type="email" autocomplete="email" maxlength="80"')}${fld('dpc-pass', 'Senha', '', 'type="password" autocomplete="current-password" maxlength="64"')}${check('dpc-terms', 'Li e aceito as regras e a privacidade da comunidade (para criar conta).')}<div class="row" style="gap:8px;flex-wrap:wrap">${B('login', 'Entrar', 'pri')}${B('signup', 'Criar conta')}${B('reset', 'Esqueci a senha')}${B('rules', 'Regras e privacidade')}</div></div>`);
    page('Minha conta', 'list', `<div class="card stack"><b translate="no">${E(user.email)}</b><span class="fine">${E(T(user.verified ? 'E-mail confirmado.' : 'Confirme seu e-mail: abra o link que enviamos (veja também o spam) e toque em Já confirmei.'))}</span><div class="row" style="gap:8px;flex-wrap:wrap">${user.verified ? '' : B('verified', 'Já confirmei', 'pri') + B('resend', 'Reenviar e-mail')}${B('logout', 'Sair')}${B('delacc', 'Excluir conta')}</div></div>`);
  }
  async function signedIn(j) {
    user = { uid: j.localId, rt: j.refreshToken, email: j.email, verified: false }; tok.user = { id: j.idToken, uid: j.localId, exp: Date.now() + 3500000 };
    const look = await post('lookup', { idToken: j.idToken }); user.verified = !!(look.users && look.users[0] && look.users[0].emailVerified); store.set('rodix-dpc-user', user); await sync();
    if (user.verified) return goOn();
    account(after);
  }
  const goOn = () => { const f = after; after = null; if (f) return f(); paint(); };
  const logout = () => { user = null; tok = {}; store.set('rodix-dpc-user', null); store.set('rodix-dpc-favpend', null); };
  async function deleteAccount() {
    const id = await token('user', true); await load();
    for (const p of items.filter(x => x.uid === user.uid)) await patch({ ['dp/hist/' + p.id]: null }, id).catch(() => { });
    const body = {}; for (const p of items.filter(x => x.uid === user.uid)) Object.assign(body, { ['dp/pub/' + p.id]: null, ['dp/file/' + p.id]: null, ['dp/cover/' + p.id]: null });
    if (Object.keys(body).length) await patch(body, id);
    await patch({ ['dp/fav/' + user.uid]: null }, id).catch(() => { });
    await post('delete', { idToken: id }); logout(); store.set('rodix-dpc-pubs', null); await load(); paint(); info('Conta e publicações excluídas.');
  }

  /* ---- publicar ---- */
  const links = () => store.get('rodix-dpc-pubs', {});
  let pub = null;
  async function form(key, pubId) {
    await DP.ready; show('s-dp');
    if (!items) { try { await load(); } catch (e) { items = null; return fail(e); } }
    if (!user || !user.verified) return account(() => form(key, pubId));
    const mine = DP.list(); if (!mine.length) return info('Crie um DataPack primeiro.');
    const old = items.find(x => x.id === (pubId || links()[key]) && x.uid === user.uid);
    const pk = DP.find(key) || DP.find(Object.keys(links()).find(k => links()[k] === pubId)) || mine[0];
    pub = { key: pk.key, id: old ? old.id : null, cover: '' };
    const m = pk.manifest, nats = [['', T('(nenhum)')]].concat(Object.keys(NATIONS).map(k => [k, NATIONS[k].n]).sort((a, b) => a[1].localeCompare(b[1])));
    page(old ? 'Atualizar publicação' : 'Publicar na comunidade', 'list', `<div class="card stack">${sel('dpc-pack', 'DataPack', mine.map(x => [x.key, x.manifest.name]), pk.key)}${fld('dpc-name', 'Nome do pacote', old ? old.name : m.name, 'maxlength="40"')}${fld('dpc-nick', 'Apelido do criador', old ? old.nick : store.get('rodix-dpc-nick', m.author), 'maxlength="24"')}${fld('dpc-desc', 'Descrição', old ? old.desc : m.description, 'maxlength="300"')}${old ? fld('dpc-notes', 'Novidades desta versão', '', 'maxlength="300"') : ''}<div class="grid2">${sel('dpc-fcat', 'Categoria', CATS.map(([k, n]) => [k, T(n)]), old ? old.cat : 'full')}${fld('dpc-ver', 'Versão', old ? (/^\d+$/.test(old.ver) ? String(+old.ver + 1) : old.ver) : m.version, 'maxlength="10"')}${sel('dpc-fnat', 'País', nats, old ? old.country : '')}${sel('dpc-fcomp', 'Campeonato', [['', T('(nenhum)')]].concat(DP.comps().map(i => [i, DP.compObj(i).n])), old ? old.comp : '')}</div><label class="stack" style="gap:4px"><span class="lbl">${E(T('Imagem de capa'))}</span><input type="file" id="dpc-img" accept="image/png,image/jpeg,image/webp"><span id="dpc-prev"></span></label>${check('dpc-auth', 'Declaro que criei este conteúdo ou tenho autorização para publicá-lo.')}<div class="row">${B('publish', 'Publicar na comunidade', 'pri')}</div><p class="fine">${E(T('Seu apelido e o pacote ficam públicos. Seu e-mail não aparece.'))}</p></div>`);
    root().onchange = async ev => {
      if (ev.target.id === 'dpc-pack') return form(ev.target.value, null);
      if (ev.target.id !== 'dpc-img') return;
      const f = ev.target.files[0]; if (!f) return;
      try { pub.cover = await shrink(f); $('#dpc-prev').innerHTML = `<img src="${pub.cover}" alt="" style="max-width:200px;border-radius:8px">`; } catch (e) { pub.cover = ''; info('Imagem inválida ou grande demais.'); }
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
    const f = { nick: val('dpc-nick'), name: val('dpc-name'), desc: val('dpc-desc'), ver: val('dpc-ver') || '1', authorized: $('#dpc-auth').checked };
    const notes = $('#dpc-notes') ? val('dpc-notes') : '';
    const bad = review(f, pk) || (clean(notes) && !CONTACT.test(notes) ? null : 'O texto tem palavras ou contatos não permitidos.'); if (bad) return info(bad);
    const out = JSON.parse(JSON.stringify(pk)); Object.assign(out.manifest, { name: f.name, author: f.nick, description: f.desc, version: f.ver });
    const bytes = DP.toZip(out); if (bytes.length > MAXZIP) return info('Pacote grande demais para publicar (máximo 1 MB). Use imagens menores.');
    await DP.parse(bytes); /* mesma validação de quem vai baixar */
    let bin = ''; for (let i = 0; i < bytes.length; i += 32768) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 32768));
    const st = DP.stats(pk), id = pub.id || 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    const data = { uid: user.uid, nick: f.nick, name: f.name, desc: f.desc, cat: $('#dpc-fcat').value, ver: f.ver, country: $('#dpc-fnat').value, comp: $('#dpc-fcomp').value, size: bytes.length, up: NOW, ok: true, clubs: st.clubs, players: st.players, comps: st.comps };
    const body = { ['dp/file/' + id]: btoa(bin), 'dp/meta/first': true };
    if (pub.cover) body['dp/cover/' + id] = pub.cover;
    if (pub.id) { delete data.uid; for (const k in data) body['dp/pub/' + id + '/' + k] = data[k]; }
    else { body['dp/pub/' + id] = Object.assign(data, { dl: 0, rsum: 0, rn: 0, rep: 0 }); body['dp/last/' + user.uid] = NOW; }
    try { await patch(body, await token('user', true)); }
    catch (e) { if (/denied|401/i.test(e.message) && !pub.id) return info('Publicação recusada. Espere 10 minutos entre publicações novas.'); throw e; }
    try { await patch({ ['dp/hist/' + id + '/v' + Date.now().toString(36)]: { ver: f.ver, notes, at: NOW } }, await token('user')); } catch (e) { console.warn('histórico', e); }
    store.set('rodix-dpc-nick', f.nick); const l = links(); l[pub.key] = id; store.set('rodix-dpc-pubs', l); if (pub.cover) covers[id] = pub.cover;
    firstDone(); await load(); view(id); info('Publicado na comunidade!');
  }

  /* ---- banner do menu: some para sempre depois da primeira publicação ---- */
  const isDone = () => !!store.get('rodix-dpc-first', 0);
  function firstDone() { if (!isDone()) { store.set('rodix-dpc-first', 1); banner(); } }
  function banner() {
    const el = document.getElementById('dp-banner'); if (!el) return;
    el.innerHTML = isDone() ? B('open', 'Central da Comunidade', 'dark', 'style="width:100%"')
      : `<div class="card" style="display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap;text-align:center;padding:8px 12px"><div style="flex:1 1 320px;font-size:13px"><b>${E(T('SEJA UM DOS PRIMEIROS CRIADORES!'))}</b><br>${E(T('Crie, personalize e compartilhe seus próprios DataPacks com a comunidade Rodix Football!'))}</div><div class="row" style="gap:6px">${B('create', 'Criar DataPack', 'pri sm')}${B('open', 'Explorar comunidade', 'sm')}</div></div>`;
    const n = pendingList().length;
    if (n) el.insertAdjacentHTML('beforeend', `<button type="button" class="btn pri" data-dpc="updates" style="width:100%;margin-top:6px">${E(T('Atualização disponível'))} (${n})</button>`);
  }
  async function refreshBanner() { banner(); checkNew(1800000); if (isDone()) return; try { if (await get('dp/meta/first') === true) firstDone(); } catch (e) { } }

  const RULES = ['Publique só o que você criou ou tem autorização para usar.', 'Nada de ofensas, conteúdo sexual, ódio, violência, links ou contatos.', 'Três denúncias de pessoas diferentes ocultam o pacote automaticamente.', 'Guardamos seu e-mail para o login, seu apelido, seus favoritos e o que você publicar.', 'Para apagar tudo: Minha conta, Excluir conta.'];

  document.addEventListener('click', async ev => {
    const b = ev.target.closest && ev.target.closest('[data-dpc]'); if (!b) return; ev.preventDefault(); ev.stopPropagation();
    const a = b.dataset.dpc, k = b.dataset.k, p = items && items.find(x => x.id === k);
    const email = () => $('#dpc-email').value.trim(), pass = () => $('#dpc-pass').value;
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
    if (a === 'tab') { if (k === 'mine') return DPUI.mine(); if (k === 'pubs' && !user) return account(() => { tab = 'pubs'; paint(); }); tab = k; return paint(); }
    if (a === 'view') { from = root().dataset.view; return view(k); }
    if (a === 'rules') return modal(`<h2>${E(T('Regras e privacidade'))}</h2>${RULES.map(x => `<p style="margin:0 0 6px">${E(T(x))}</p>`).join('')}<div class="row">${B('close', 'Entendi', 'pri')}</div>`);
    if (a === 'account') return account();
    if (a === 'login') return once(async () => signedIn(await post('signInWithPassword', { email: email(), password: pass(), returnSecureToken: true })));
    if (a === 'signup') return once(async () => {
      if (!$('#dpc-terms').checked) return info('Marque que você aceita as regras para criar a conta.');
      const j = await post('signUp', { email: email(), password: pass(), returnSecureToken: true });
      await post('sendOobCode', { requestType: 'VERIFY_EMAIL', idToken: j.idToken }); await signedIn(j); info('Enviamos um link para o seu e-mail. Confira também a pasta de spam. Confirme para publicar.');
    });
    if (a === 'reset') return once(async () => { await post('sendOobCode', { requestType: 'PASSWORD_RESET', email: email() }); info('Se existir uma conta, o e-mail para trocar a senha foi enviado. Confira também a pasta de spam.'); });
    if (a === 'resend') return once(async () => { await post('sendOobCode', { requestType: 'VERIFY_EMAIL', idToken: await token('user') }); info('E-mail reenviado. Confira também a pasta de spam.'); });
    if (a === 'verified') return once(async () => {
      const id = await token('user', true), look = await post('lookup', { idToken: id });
      if (!(look.users && look.users[0] && look.users[0].emailVerified)) return info('O e-mail ainda não foi confirmado.');
      user.verified = true; store.set('rodix-dpc-user', user); await token('user', true); goOn();
    });
    if (a === 'logout') { logout(); return paint(); }
    if (a === 'delacc') return modal(`<h2>${E(T('Excluir conta'))}</h2><p>${E(T('Sua conta e todas as suas publicações serão apagadas. Não dá para desfazer.'))}</p><div class="row" style="gap:8px">${B('delacc-ok', 'Excluir conta', 'pri')}${B('close', 'Cancelar')}</div>`);
    if (a === 'delacc-ok') { closeModal(); return once(deleteAccount); }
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
    if (a === 'unpub') return modal(`<h2>${E(T('Excluir publicação'))}</h2><p>${E(T('O pacote sai da comunidade. A cópia no seu aparelho continua.'))}</p><div class="row" style="gap:8px">${B('unpub-ok', 'Excluir publicação', 'pri', `data-k="${E(p.id)}"`)}${B('close', 'Cancelar')}</div>`);
    if (a === 'unpub-ok') { closeModal(); return once(async () => { await patch({ ['dp/hist/' + p.id]: null }, await token('user')).catch(() => { }); await patch({ ['dp/pub/' + p.id]: null, ['dp/file/' + p.id]: null, ['dp/cover/' + p.id]: null }, await token('user')); await load(); paint(); }); }
    if (a === 'block') { store.set('rodix-dpc-blocked', blocked().concat(p.uid)); paint(); return info('Você não verá mais os pacotes deste criador.'); }
    if (a === 'star') return once(async () => {
      if (!user || !user.verified) return account(() => view(p.id));
      const n = +b.dataset.n;
      try { await patch({ ['dp/rate/' + p.id + '/' + user.uid]: n, ['dp/pub/' + p.id + '/rsum']: inc(n), ['dp/pub/' + p.id + '/rn']: inc(1) }, await token('user')); }
      catch (e) { if (/denied|401/i.test(e.message)) return info('Você já avaliou este pacote.'); throw e; }
      p.rsum += n; p.rn++; const r = store.get('rodix-dpc-myrate', {}); r[p.id] = n; store.set('rodix-dpc-myrate', r); view(p.id);
    });
    if (a === 'report') {
      if (!user || !user.verified) return account(() => view(p.id));
      return modal(`<h2>${E(T('Denunciar'))}</h2><div class="stack" style="gap:6px">${['Conteúdo ofensivo', 'Usa material sem autorização', 'Arquivo com problema', 'Spam'].map(x => B('report-ok', x, '', `data-k="${E(p.id)}" data-n="${E(x)}"`)).join('')}${B('close', 'Cancelar')}</div>`);
    }
    if (a === 'report-ok') { closeModal(); return once(async () => {
      try { await patch({ ['dp/report/' + p.id + '/' + user.uid]: b.dataset.n, ['dp/pub/' + p.id + '/rep']: inc(1) }, await token('user')); }
      catch (e) { if (/denied|401/i.test(e.message)) return info('Você já denunciou este pacote.'); throw e; }
      p.rep++; info('Denúncia enviada. Obrigado.');
    }); }
  }, true);
  return { open, hub, form, banner, refreshBanner, heart, favId, isFav, outdated, pendingList, favCards, ensure, paintCovers: loadCovers };
})();
