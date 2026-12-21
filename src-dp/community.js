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
  let items = null, tab = 'all', query = '', filt = { cat: '', country: '', comp: '' }, after = null, shown = null, busy = false;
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

  /* ---- telas ---- */
  const E = v => esc(v), B = (a, label, cls, extra) => `<button type="button" class="btn ${cls || ''}" data-dpc="${a}" ${extra || ''}>${E(T(label))}</button>`;
  const root = () => $('#dp-root');
  const page = (title, back, body) => { shown = null; root().onchange = null; root().style.padding = 'max(10px, env(safe-area-inset-top)) max(16px, env(safe-area-inset-right)) 24px max(16px, env(safe-area-inset-left))'; root().innerHTML = `<div class="pagehead"><div class="row" style="gap:14px"><button type="button" class="back" data-dpc="${back}" aria-label="${E(T('Voltar'))}">${ico('back', 22)}</button><h2>${E(T(title))}</h2></div></div>${body}`; document.querySelector('#s-dp').scrollTop = 0; };
  const fld = (id, label, v, extra) => `<label class="stack" style="gap:4px"><span class="lbl">${E(T(label))}</span><input class="inp" style="width:100%;box-sizing:border-box" id="${id}" value="${E(v || '')}" ${extra || ''}></label>`;
  const sel = (id, label, opts, v) => `<label class="field"><span class="lbl">${E(T(label))}</span><select id="${id}">${opts.map(([k, n]) => `<option value="${E(k)}" ${k === v ? 'selected' : ''}>${E(n)}</option>`).join('')}</select></label>`;
  const check = (id, label) => `<label class="row" style="gap:8px;align-items:flex-start"><input type="checkbox" id="${id}" style="width:20px;height:20px;flex:none"><span class="fine">${E(T(label))}</span></label>`;
  const info = msg => modal(`<p>${E(T(msg))}</p><div class="row">${B('close', 'Entendi', 'pri')}</div>`);
  const AERR = [['EMAIL_EXISTS', 'Este e-mail já tem conta. Toque em Entrar.'], ['INVALID_LOGIN', 'E-mail ou senha incorretos.'], ['INVALID_PASSWORD', 'E-mail ou senha incorretos.'], ['EMAIL_NOT_FOUND', 'E-mail ou senha incorretos.'], ['WEAK_PASSWORD', 'A senha precisa de pelo menos 6 caracteres.'], ['INVALID_EMAIL', 'E-mail inválido.'], ['TOO_MANY', 'Muitas tentativas. Tente mais tarde.'], ['CREDENTIAL_TOO_OLD', 'Entre de novo na conta e repita.'], ['OFFLINE', 'Sem conexão. O que está no aparelho continua funcionando.']];
  const fail = e => { console.warn(e); const x = AERR.find(q => String(e && e.message).includes(q[0])); info(x ? x[1] : 'Não foi possível concluir. Tente de novo.'); };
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
  const card = p => `<button type="button" class="card" data-dpc="view" data-k="${E(p.id)}" style="display:flex;gap:10px;align-items:center;text-align:left;width:100%;margin-bottom:8px;cursor:pointer"><span data-cover="${E(p.id)}" style="flex:none;width:96px;height:54px;border-radius:8px;background:var(--line);overflow:hidden;display:block"></span><span style="flex:1;min-width:0;display:block"><b translate="no">${E(p.name)}</b><span class="mut" style="display:block;font-size:13px" translate="no">${E(p.nick)} · ${E(catName(p.cat))}</span><span class="fine" style="display:block">⬇ ${+p.dl || 0} · ${E(stars(p))} · ${E(date(p))}</span></span></button>`;
  async function cover(id) {
    if (covers[id] === undefined) { try { const d = await get('dp/cover/' + encodeURIComponent(id)); covers[id] = typeof d === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(d) ? d : ''; } catch (e) { return; } }
    if (covers[id]) document.querySelectorAll('#dp-root [data-cover]').forEach(el => { if (el.dataset.cover === id) el.innerHTML = `<img src="${covers[id]}" alt="" style="width:100%;height:100%;object-fit:cover">`; });
  }
  function results() {
    const box = $('#dpc-list'); if (!box) return;
    const l = listFor();
    if (!items.filter(visible).length) box.innerHTML = `<div class="card stack" style="text-align:center"><b>${E(T('A comunidade começa com você!'))}</b><span>${E(T('Seja o primeiro a publicar um DataPack no Rodix Football.'))}</span><div class="row" style="justify-content:center">${B('create', 'Criar agora', 'pri')}</div></div>`;
    else if (!l.length) box.innerHTML = `<p class="mut">${E(T('Nada encontrado aqui.'))}</p>`;
    else { box.innerHTML = l.slice(0, 60).map(card).join(''); l.slice(0, 60).forEach(p => cover(p.id)); }
  }
  function paint() {
    const seg = TABS.map(([k, n]) => `<button type="button" class="btn sm ${tab === k ? 'pri' : ''}" data-dpc="tab" data-k="${k}">${E(T(n))}</button>`).join('');
    const any = [['', T('Todos')]];
    const nats = any.concat([...new Set(items.map(p => p.country).filter(natName))].map(k => [k, natName(k)]));
    const comps = any.concat([...new Set(items.map(p => p.comp).filter(compName2))].map(k => [k, compName2(k)]));
    page('Central da Comunidade', 'back', `<div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:8px">${B('create', 'Criar DataPack', 'pri')}${B('account', user ? 'Minha conta' : 'Entrar')}${B('rules', 'Regras e privacidade')}${B('reload', 'Atualizar')}</div><div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:8px">${seg}</div><input class="inp" style="width:100%;box-sizing:border-box" id="dpc-q" placeholder="${E(T('Pesquisar por nome ou código'))}" value="${E(query)}" maxlength="40"><div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:8px 0">${sel('dpc-cat', 'Categoria', any.concat(CATS.map(([k, n]) => [k, T(n)])), filt.cat)}${sel('dpc-country', 'País', nats, filt.country)}${sel('dpc-comp', 'Campeonato', comps, filt.comp)}</div><div id="dpc-list"></div>`);
    $('#dpc-q').oninput = ev => { query = ev.target.value; results(); };
    root().onchange = ev => { const k = ev.target.id.replace('dpc-', ''); if (k in filt) { filt[k] = ev.target.value; results(); } };
    results();
  }
  async function open() {
    await DP.ready; show('s-dp');
    page('Central da Comunidade', 'back', `<p class="mut">${E(T('Carregando…'))}</p>`);
    try { await load(); paint(); }
    catch (e) { console.warn(e); page('Central da Comunidade', 'back', `<div class="card stack"><span>${E(T('Sem conexão. O que está no aparelho continua funcionando.'))}</span><div class="row" style="gap:8px">${B('reload', 'Tentar de novo', 'pri')}${B('local', 'Meus DataPacks')}</div></div>`); }
  }

  /* ---- página do pacote ---- */
  function view(id) {
    const p = items.find(x => x.id === id); if (!p) return paint();
    const mine = user && p.uid === user.uid, pid = `data-k="${E(p.id)}"`;
    page('Página do pacote', 'list', `<div class="card stack"><span data-cover="${E(p.id)}" style="display:block;width:100%;max-width:320px;aspect-ratio:16/9;margin:0 auto;border-radius:10px;background:var(--line);overflow:hidden"></span><h2 style="margin:0" translate="no">${E(p.name)}</h2><span class="mut" translate="no">${E(T('por'))} ${E(p.nick)} · v${E(p.ver)} · ${E(catName(p.cat))}${natName(p.country) ? ' · ' + E(natName(p.country)) : ''}${compName2(p.comp) ? ' · ' + E(compName2(p.comp)) : ''}</span><p style="margin:0;white-space:pre-wrap" translate="no">${E(p.desc)}</p><div class="fine">⬇ ${+p.dl || 0} ${E(T('downloads'))} · ${E(stars(p))} · ${E(T('Atualizado em'))} ${E(date(p))} · ${E(kb(p.size))}</div><div class="fine">${+p.clubs || 0} ${E(T('clubes'))} · ${+p.players || 0} ${E(T('jogadores'))} · ${+p.comps || 0} ${E(T('campeonatos'))} · ${E(T('Compatível com Rodix Football 1.4'))}</div>${p.rep >= HIDE ? `<div class="fine">${E(T('Oculto por denúncias. Só você vê.'))}</div>` : ''}<div class="row" style="gap:8px;flex-wrap:wrap">${B('get', 'Baixar gratuitamente', 'pri', pid)}${B('apply', 'Aplicar', '', pid)}${B('share', 'Compartilhar', '', pid)}${mine ? B('update', 'Atualizar publicação', '', pid) + B('unpub', 'Excluir publicação', '', pid) : B('report', 'Denunciar', '', pid) + B('block', 'Ocultar criador', '', pid)}</div>${mine ? '' : `<div class="row" style="gap:4px;align-items:center"><span class="lbl">${E(T('Sua nota'))}</span>${[1, 2, 3, 4, 5].map(n => `<button type="button" class="btn sm" data-dpc="star" data-k="${E(p.id)}" data-n="${n}">${n}★</button>`).join('')}</div>`}</div>`);
    shown = id; cover(id);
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
    page('Minha conta', 'list', `<div class="card stack"><b translate="no">${E(user.email)}</b><span class="fine">${E(T(user.verified ? 'E-mail confirmado.' : 'Confirme seu e-mail: abra o link que enviamos e toque em Já confirmei.'))}</span><div class="row" style="gap:8px;flex-wrap:wrap">${user.verified ? '' : B('verified', 'Já confirmei', 'pri') + B('resend', 'Reenviar e-mail')}${B('logout', 'Sair')}${B('delacc', 'Excluir conta')}</div></div>`);
  }
  async function signedIn(j) {
    user = { uid: j.localId, rt: j.refreshToken, email: j.email, verified: false }; tok.user = { id: j.idToken, uid: j.localId, exp: Date.now() + 3500000 };
    const look = await post('lookup', { idToken: j.idToken }); user.verified = !!(look.users && look.users[0] && look.users[0].emailVerified); store.set('rodix-dpc-user', user);
    if (user.verified) return goOn();
    account(after);
  }
  const goOn = () => { const f = after; after = null; if (f) return f(); paint(); };
  const logout = () => { user = null; tok = {}; store.set('rodix-dpc-user', null); };
  async function deleteAccount() {
    const id = await token('user', true); await load();
    const body = {}; for (const p of items.filter(x => x.uid === user.uid)) Object.assign(body, { ['dp/pub/' + p.id]: null, ['dp/file/' + p.id]: null, ['dp/cover/' + p.id]: null });
    if (Object.keys(body).length) await patch(body, id);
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
    page(old ? 'Atualizar publicação' : 'Publicar na comunidade', 'list', `<div class="card stack">${sel('dpc-pack', 'DataPack', mine.map(x => [x.key, x.manifest.name]), pk.key)}${fld('dpc-name', 'Nome do pacote', old ? old.name : m.name, 'maxlength="40"')}${fld('dpc-nick', 'Apelido do criador', old ? old.nick : store.get('rodix-dpc-nick', m.author), 'maxlength="24"')}${fld('dpc-desc', 'Descrição', old ? old.desc : m.description, 'maxlength="300"')}<div class="grid2">${sel('dpc-fcat', 'Categoria', CATS.map(([k, n]) => [k, T(n)]), old ? old.cat : 'full')}${fld('dpc-ver', 'Versão', old ? old.ver : m.version, 'maxlength="10"')}${sel('dpc-fnat', 'País', nats, old ? old.country : '')}${sel('dpc-fcomp', 'Campeonato', [['', T('(nenhum)')]].concat(DP.comps().map(i => [i, DP.compObj(i).n])), old ? old.comp : '')}</div><label class="stack" style="gap:4px"><span class="lbl">${E(T('Imagem de capa'))}</span><input type="file" id="dpc-img" accept="image/png,image/jpeg,image/webp"><span id="dpc-prev"></span></label>${check('dpc-auth', 'Declaro que criei este conteúdo ou tenho autorização para publicá-lo.')}<div class="row">${B('publish', 'Publicar na comunidade', 'pri')}</div><p class="fine">${E(T('Seu apelido e o pacote ficam públicos. Seu e-mail não aparece.'))}</p></div>`);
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
    const bad = review(f, pk); if (bad) return info(bad);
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
  }
  async function refreshBanner() { banner(); if (isDone()) return; try { if (await get('dp/meta/first') === true) firstDone(); } catch (e) { } }

  const RULES = ['Publique só o que você criou ou tem autorização para usar.', 'Nada de ofensas, conteúdo sexual, ódio, violência, links ou contatos.', 'Três denúncias de pessoas diferentes ocultam o pacote automaticamente.', 'Guardamos seu e-mail para o login, seu apelido e o que você publicar.', 'Para apagar tudo: Minha conta, Excluir conta.'];

  document.addEventListener('click', async ev => {
    const b = ev.target.closest && ev.target.closest('[data-dpc]'); if (!b) return; ev.preventDefault(); ev.stopPropagation();
    const a = b.dataset.dpc, k = b.dataset.k, p = items && items.find(x => x.id === k);
    const email = () => $('#dpc-email').value.trim(), pass = () => $('#dpc-pass').value;
    if (a === 'close') return closeModal();
    if (a === 'open') return open();
    if (a === 'reload') return open();
    if (a === 'back') { show('s-menu'); return; }
    if (a === 'list') return items ? paint() : open();
    if (a === 'local') return DPUI.mine();
    if (a === 'create') { show('s-dp'); return DPUI.edit(null); }
    if (a === 'tab') { if (k === 'mine') return DPUI.mine(); if (k === 'pubs' && !user) return account(() => { tab = 'pubs'; paint(); }); tab = k; return paint(); }
    if (a === 'view') return view(k);
    if (a === 'rules') return modal(`<h2>${E(T('Regras e privacidade'))}</h2>${RULES.map(x => `<p style="margin:0 0 6px">${E(T(x))}</p>`).join('')}<div class="row">${B('close', 'Entendi', 'pri')}</div>`);
    if (a === 'account') return account();
    if (a === 'login') return once(async () => signedIn(await post('signInWithPassword', { email: email(), password: pass(), returnSecureToken: true })));
    if (a === 'signup') return once(async () => {
      if (!$('#dpc-terms').checked) return info('Marque que você aceita as regras para criar a conta.');
      const j = await post('signUp', { email: email(), password: pass(), returnSecureToken: true });
      await post('sendOobCode', { requestType: 'VERIFY_EMAIL', idToken: j.idToken }); await signedIn(j); info('Enviamos um link para o seu e-mail. Confirme para publicar.');
    });
    if (a === 'reset') return once(async () => { await post('sendOobCode', { requestType: 'PASSWORD_RESET', email: email() }); info('Se existir uma conta, o e-mail para trocar a senha foi enviado.'); });
    if (a === 'resend') return once(async () => { await post('sendOobCode', { requestType: 'VERIFY_EMAIL', idToken: await token('user') }); info('E-mail reenviado.'); });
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
    if (!p) return;
    if (a === 'get') return once(async () => { const { pk } = await fetchPack(p); if (await DP.add(pk, false)) { await countDownload(p); view(p.id); info('Baixado. Está em Meus DataPacks.'); } else info('Não foi possível concluir. Tente de novo.'); });
    if (a === 'apply') return once(async () => { const { bytes } = await fetchPack(p); await countDownload(p); await DPUI.importBuf(bytes); });
    if (a === 'share') return once(async () => { const { pk } = await fetchPack(p); toast(T('Código do pacote') + ': ' + p.id); await DPUI.sharePack(pk, 'Rodix Football · ' + p.name + ' · ' + T('Código do pacote') + ': ' + p.id); });
    if (a === 'update') return once(() => form(null, p.id));
    if (a === 'unpub') return modal(`<h2>${E(T('Excluir publicação'))}</h2><p>${E(T('O pacote sai da comunidade. A cópia no seu aparelho continua.'))}</p><div class="row" style="gap:8px">${B('unpub-ok', 'Excluir publicação', 'pri', `data-k="${E(p.id)}"`)}${B('close', 'Cancelar')}</div>`);
    if (a === 'unpub-ok') { closeModal(); return once(async () => { await patch({ ['dp/pub/' + p.id]: null, ['dp/file/' + p.id]: null, ['dp/cover/' + p.id]: null }, await token('user')); await load(); paint(); }); }
    if (a === 'block') { store.set('rodix-dpc-blocked', blocked().concat(p.uid)); paint(); return info('Você não verá mais os pacotes deste criador.'); }
    if (a === 'star') return once(async () => {
      if (!user || !user.verified) return account(() => view(p.id));
      const n = +b.dataset.n;
      try { await patch({ ['dp/rate/' + p.id + '/' + user.uid]: n, ['dp/pub/' + p.id + '/rsum']: inc(n), ['dp/pub/' + p.id + '/rn']: inc(1) }, await token('user')); }
      catch (e) { if (/denied|401/i.test(e.message)) return info('Você já avaliou este pacote.'); throw e; }
      p.rsum += n; p.rn++; view(p.id);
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
  return { open, form, banner, refreshBanner };
})();
