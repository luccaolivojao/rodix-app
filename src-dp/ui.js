/* ---------- DATAPACKS · telas e editor ---------- */
const DPUI = (() => {
  const E = v => esc(v), B = (a, label, cls, extra) => `<button type="button" class="btn ${cls || ''}" data-dp="${a}" ${extra || ''}>${E(T(label))}</button>`;
  const NOTICE = 'Os DataPacks permitem personalizar sua experiência no Rodix Football. Utilize apenas conteúdos próprios ou que você tenha autorização para utilizar. Os pacotes importados são conteúdos independentes criados pelos usuários.';
  const ERR = { 'zip-corrupt': 'Arquivo corrompido ou não é um DataPack.', 'zip-big': 'Arquivo grande demais.', 'zip-path': 'O pacote contém um caminho inválido.', 'zip-type': 'O pacote contém um arquivo não permitido.', img: 'Imagem inválida ou grande demais.', manifest: 'manifest.json ausente ou inválido.', version: 'Pacote incompatível com esta versão do jogo.' };
  const errText = e => T(ERR[String(e && e.message).split(':')[0]] || 'Arquivo corrompido ou não é um DataPack.');
  const FAIL = 'Não foi possível concluir. Os dados anteriores foram mantidos.';
  const say = (ok, msg) => toast(T(ok ? msg : FAIL));
  let draft = null, undo = [], ed = null, world = null, pending = null;
  const root = () => $('#dp-root');
  const page = (title, back, body) => { DPS.shell(null, title, `data-dp="${back}"`, body); DPS.top(); };
  function home() { DPC.hub(); }
  async function open() { await DP.ready; show('s-dp'); home(); }
  const coverOf = p => { const c = p.manifest.cover && p.images[p.manifest.cover]; return c ? DPS.art(' ') + `<img class="dpx-badge" src="${c}" alt="">` : DPS.art(p.manifest.name); };
  const pb = (a, label, k, cls) => `<button type="button" class="dpx-b ${cls || ''}" data-dp="${a}" data-k="${E(k)}">${E(T(label))}</button>`;
  let msub = 'inst';
  function mine(mode) {
    if (mode !== 'export' && mode) msub = mode;
    const exp = mode === 'export', fav = !exp && msub === 'fav', all = DP.list(), cf = fav ? DPC.favCards() : { html: '', ids: [] };
    const list = fav ? all.filter(p => DPC.isFav(DPC.favId(p)) && !cf.ids.includes(DPC.favId(p))) : all;
    const cards = list.map(p => { const s = DP.stats(p), m = p.manifest, old = !exp && DPC.outdated(p);
      return `<div class="dpx-w"><div class="dpx-card" style="cursor:default"><span class="dpx-cv">${coverOf(p)}${p.on ? `<span class="dpx-pill"><i style="background:var(--good)">${E(T('ativo'))}</i></span>` : ''}${old ? `<span class="dpx-seal">${E(T('Atualização disponível'))}</span>` : ''}</span><span class="dpx-tx"><span style="display:flex;gap:10px;align-items:center"><span style="flex:1;min-width:0"><b translate="no">${E(m.name)}</b><small>v${E(m.version)}${m.author ? ' · ' + E(T('por')) + ' ' + E(m.author) : ''}</small></span>${mode === 'export' ? '' : `<button type="button" class="dpx-sw" role="switch" aria-checked="${!!p.on}" aria-label="${E(T(p.on ? 'Desativar' : 'Ativar'))}" data-dp="${p.on ? 'off' : 'on'}" data-k="${E(p.key)}"></button>`}</span><small>${s.clubs} ${E(T('clubes'))} · ${s.players} ${E(T('jogadores'))} · ${s.comps} ${E(T('campeonatos'))}</small><span class="dpx-btns" style="margin-top:10px">${exp ? pb('dl', 'Exportar DataPack', p.key, 'pri') : (old ? `<button type="button" class="dpx-b pri" data-dpc="upd" data-k="${E(p.key)}">${E(T('Atualizar'))}</button>` : '') + pb('edit', 'Editar', p.key) + `<button type="button" class="dpx-b pri" data-dpc="form" data-k="${E(p.key)}">${E(T('Publicar'))}</button>` + pb('share', 'Compartilhar', p.key) + pb('dl', 'Exportar', p.key, 'ghost') + pb('del', 'Excluir', p.key, 'ghost') + (p.prev ? `<button type="button" class="dpx-b ghost" data-dpc="rev" data-k="${E(p.key)}">${E(T('Voltar à versão anterior'))}</button>` : '')}</span></span></div>${exp ? '' : DPC.heart(DPC.favId(p))}</div>`; }).join('');
    const chip = (k, l) => `<button type="button" data-dp="msub" data-k="${k}" aria-pressed="${msub === k}">${E(T(l))}</button>`;
    const n = DPC.pendingList().length;
    const head = exp ? '' : `<div class="dpx-chips" style="margin-top:0">${chip('inst', 'Instalados')}${chip('fav', 'Favoritos')}</div>${n && !fav ? `<div class="dpx-upd"><b>${E(T('Atualização disponível'))} (${n})</b><button type="button" class="dpx-b pri" data-dpc="upd-all">${E(T('Atualizar todos'))}</button></div>` : ''}`;
    const none = fav ? `<div class="dpx-empty"><b>${E(T('Nenhum favorito ainda.'))}</b><span>${E(T('Toque no coração de um DataPack para guardar aqui.'))}</span><button type="button" class="dpx-b pri" data-dpc="explore">${E(T('Explorar'))}</button></div>`
      : `<div class="dpx-empty"><b>${E(T('Nenhum DataPack instalado.'))}</b><div class="dpx-btns">${pb('create', 'Criar DataPack', '', 'pri')}${pb('import', 'Importar DataPack', '')}${pb('demo', 'Instalar pacote de demonstração', '')}</div></div>`;
    const scroll = document.querySelector('#s-dp'), same = $('#dp-root').dataset.view === 'mine' && !mode, y = scroll.scrollTop;
    DPS.shell('mine', T(exp ? 'Exportar DataPack' : 'Meus DataPacks'), 'data-dp="home"', head + (cf.html || cards ? `<div class="dpx-grid">${cf.html}${cards}</div>` : none));
    if (same) scroll.scrollTop = y; else DPS.top();
    if (fav) { DPC.paintCovers(); DPC.ensure().then(ch => { if (ch && $('#dp-root').dataset.view === 'mine') mine(); }); }
  }
  const conflictHtml = list => list.length ? `<div class="card stack"><b>${E(T('Conflitos com pacotes ativos'))} (${list.length})</b>${list.slice(0, 8).map(c => `<div class="fine">${E(c.with)}: ${E(c.field)}</div>`).join('')}<div class="fine">${E(T('O pacote ativado por último terá prioridade.'))}</div></div>` : '';
  function preview(pk) {
    pending = pk; const s = DP.stats(pk), m = pk.manifest, cover = m.cover && pk.images[m.cover], c = DP.conflicts(pk);
    const names = pk.teams.filter(t => t.name || t.badge).slice(0, 6).map(t => `<div class="row" style="gap:8px;align-items:center">${t.badge ? `<img src="${pk.images[t.badge]}" width="30" alt="">` : ''}<span translate="no">${E(t.name || t.id)}</span></div>`).join('');
    modal(`<h2>${E(T('Prévia das alterações'))}</h2>${cover ? `<img src="${cover}" alt="" style="display:block;margin:0 auto;width:auto;height:110px;max-width:100%;object-fit:contain">` : ''}<p style="margin:0"><b translate="no">${E(m.name)}</b> v${E(m.version)} ${m.author ? E(T('por')) + ' ' + E(m.author) : ''}</p><p style="margin:0">${s.clubs} ${E(T('clubes'))} · ${s.players} ${E(T('jogadores'))} · ${s.comps} ${E(T('campeonatos'))}${s.unknown ? ` · ${s.unknown} ${E(T('IDs desconhecidos (ignorados)'))}` : ''}</p>${names}${conflictHtml(c)}<p class="fine">${E(T('Elencos e transferências valem para novas carreiras. Nomes, escudos, cores e uniformes também valem para as já iniciadas.'))}</p><div class="row" style="flex-wrap:wrap;gap:8px">${B('install-on', c.length ? 'Aplicar mesmo assim' : 'Instalar e ativar', 'pri')}${B('install', 'Instalar')}${B('close', 'Cancelar')}</div>`);
  }
  const bar = () => { modal(`<h2>${E(T('Lendo o arquivo…'))}</h2><div style="height:12px;background:var(--line);border-radius:6px;overflow:hidden"><i id="dp-bar" style="display:block;height:100%;width:4%;background:var(--acc)"></i></div>`); return f => { const b = $('#dp-bar'); if (b) b.style.width = Math.round(4 + f * 96) + '%'; }; };
  async function importBuf(buf, comm) {
    const p = bar(); await new Promise(r => setTimeout(r, 30));
    try { const pk = await DP.parse(buf, p); if (comm) pk.comm = comm; preview(pk); } catch (e) { console.warn(e); modal(`<h2>DataPacks</h2><p>${E(errText(e))}</p><div class="row">${B('close', 'Entendi', 'pri')}</div>`); }
  }
  async function exportPack(pk, text) {
    const bytes = DP.toZip(pk), name = (pk.manifest.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'datapack') + '.zip';
    const P = window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform() && Capacitor.Plugins;
    try {
      if (P && P.Filesystem && P.Share) { /* grava no cache do app e abre "compartilhar/salvar" do sistema: sem permissão de armazenamento */
        let bin = ''; for (let i = 0; i < bytes.length; i += 32768) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 32768));
        const w = await P.Filesystem.writeFile({ path: name, data: btoa(bin), directory: 'CACHE' }); await P.Share.share({ title: name, text: typeof text === 'string' ? text : undefined, files: [w.uri] });
      } else { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([bytes], { type: 'application/zip' })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); }
    } catch (e) { if (!/cancel/i.test(String(e && e.message))) say(false); }
  }
  async function sharePack(pk, text) {
    const native = window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform();
    if (!native && navigator.canShare) { const f = new File([DP.toZip(pk)], 'datapack.zip', { type: 'application/zip' }); if (navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], text: typeof text === 'string' ? text : undefined }); } catch (e) { } return; } }
    return exportPack(pk, text); /* no app, exportar já abre a folha de compartilhamento do sistema */
  }
  const TUT = ['Toque em Criar DataPack e escolha a liga e o clube.', 'Mude nome, sigla, cores, uniformes e estádio. Para o escudo, escolha uma imagem da galeria.', 'Nas abas Jogadores e Campeonatos, edite nomes, transferências e logotipos.', 'Toque em Salvar. O pacote fica ativo e aparece em Meus DataPacks.', 'Toque em Compartilhar para enviar o arquivo por um app de mensagens.', 'Quem receber usa Importar DataPack, confere a prévia e ativa.', 'Para publicar: toque em Publicar, entre na sua conta, preencha os dados e confirme a autorização.'];
  const tutorial = i => modal(`<span class="lbl">${E(T('Tutorial'))} · ${i + 1}/${TUT.length}</span><p style="font-size:1.1em">${E(T(TUT[i]))}</p><div class="row" style="gap:8px">${i ? B('tstep', 'Voltar', '', `data-k="${i - 1}"`) : ''}${i < TUT.length - 1 ? B('tstep', 'Próximo', 'pri', `data-k="${i + 1}"`) : B('close', 'Entendi', 'pri')}</div>`);
  /* ---- editor ---- */
  function templateWorld() {
    const cur = DP.current() || (typeof G !== 'undefined' ? G : null); if (cur && cur.clubs && Object.keys(cur.clubs).length) return cur;
    if (!world) { const keep = G; newWorld(); world = G; G = keep; }
    return world;
  }
  /* valores originais (sem pacotes), com os nomes oficiais */
  const clubsOf = lid => Object.values(templateWorld().clubs).filter(c => c.lg === lid && c.dpid && !c.custom).sort((a, b) => a.name.localeCompare(b.name));
  const allClubs = () => Object.values(templateWorld().clubs).filter(c => c.dpid && !c.custom);
  const team = id => draft.teams.find(t => t.id === id);
  async function edit(pk) {
    draft = JSON.parse(JSON.stringify(pk || DP.blank('Meu DataPack'))); undo = [];
    ed = { tab: 'clubs', lg: null, id: null }; const w = templateWorld(); DP.apply(w); ed.lg = (Object.values(w.clubs)[0] || {}).lg; ed.id = (clubsOf(ed.lg)[0] || {}).dpid; editor();
  }
  const fld = (id, label, v, extra) => `<label class="stack" style="gap:4px"><span class="lbl">${E(T(label))}</span><input class="inp" id="${id}" value="${E(v || '')}" ${extra || ''}></label>`;
  const colr = (id, label, v) => `<label class="stack" style="gap:4px"><span class="lbl">${E(T(label))}</span><input type="color" id="${id}" value="${/^#[0-9a-f]{6}$/i.test(v) ? v : '#888888'}"></label>`;
  const sel = (id, label, opts, v) => `<label class="field"><span class="lbl">${E(T(label))}</span><select id="${id}">${opts.map(([k, n]) => `<option value="${E(k)}" ${k === v ? 'selected' : ''}>${E(n)}</option>`).join('')}</select></label>`;
  function editor() {
    const w = templateWorld(), m = draft.manifest;
    const tabs = [['clubs', 'Clube'], ['players', 'Jogadores'], ['comps', 'Campeonatos'], ['info', 'Nome do pacote']].map(([k, n]) => `<button type="button" data-dp="tab" data-k="${k}" aria-pressed="${ed.tab === k}">${E(T(n))}</button>`).join('');
    const leagues = Object.keys(w.leagues).filter(l => clubsOf(l).length).map(l => [l, LDEF[l] ? LDEF[l].n : l]);
    const pick = ed.tab === 'clubs' || ed.tab === 'players' ? `<div class="grid2">${sel('ed-lg', 'Liga', leagues, ed.lg)}${sel('ed-club', 'Clube', clubsOf(ed.lg).map(c => [c.dpid, c.name]), ed.id)}</div>` : '';
    let body = '';
    const c = clubsOf(ed.lg).find(x => x.dpid === ed.id) || clubsOf(ed.lg)[0];
    if (ed.tab === 'clubs' && c) {
      const t = team(c.dpid) || {}, col = t.colors || [c.c1, c.c2], kit = (k, label) => { const q = (t.kits || {})[k] || {}; return `<div class="card stack"><span class="lbl">${E(T(label))}</span><div class="row" style="gap:14px;flex-wrap:wrap">${colr(k + '-shirt', 'Camisa', q.shirt || (k === 'home' ? col[0] : col[1]))}${colr(k + '-detail', 'Detalhe', q.detail || (k === 'home' ? col[1] : col[0]))}${colr(k + '-shorts', 'Calção', q.shorts || col[1])}${colr(k + '-socks', 'Meias', q.socks || col[0])}</div></div>`; };
      body = `<div class="card stack"><div class="row" style="gap:12px;align-items:center">${t.badge ? `<img src="${draft.images[t.badge]}" width="56" alt="">` : badge0(c, 56)}${B('pick-badge', 'Escudo da galeria')}</div><div class="grid2">${fld('ed-name', 'Nome', t.name || c.name, 'maxlength="40"')}${fld('ed-sh', 'Abreviação', t.short || c.sh, 'maxlength="4"')}${fld('ed-std', 'Estádio', t.stadium || c.stadium, 'maxlength="40"')}<div class="row" style="gap:14px">${colr('ed-c1', 'Cor principal', col[0])}${colr('ed-c2', 'Cor secundária', col[1])}</div></div></div><div class="grid2">${kit('home', 'Uniforme titular')}${kit('away', 'Uniforme reserva')}</div>`;
    } else if (ed.tab === 'players' && c) {
      const sq = c.sq.map(i => w.players[i]).filter(p => p && p.dpid && !p.u);
      const p = sq.find(x => x.dpid === ed.pid) || sq[0]; if (p) ed.pid = p.dpid;
      if (p) { const e = draft.players.edits.find(x => x.id === p.dpid) || {}, tf = draft.players.transfers.find(x => x.id === p.dpid);
        body = `<div class="card stack">${sel('ed-pl', 'Jogadores', sq.map(x => [x.dpid, x.pos + ' · ' + fullName(x) + ' (' + x.ovr + ')']), p.dpid)}<div class="grid2">${fld('ed-fn', 'Primeiro nome', e.firstName != null ? e.firstName : p.fn, 'maxlength="24"')}${fld('ed-ln', 'Sobrenome', e.lastName || p.ln, 'maxlength="24"')}${sel('ed-nat', 'Nacionalidade', Object.keys(NATIONS).map(k => [k, NATIONS[k].n]), e.nat || p.nat)}${sel('ed-pos', 'Posição', POS.map(x => [x, x]), e.pos || p.pos)}${fld('ed-ovr', 'Overall', e.ovr || p.ovr, 'type="number" min="35" max="97"')}${fld('ed-age', 'Idade', e.age || p.age, 'type="number" min="16" max="42"')}${sel('ed-to', 'Transferir para', [['', T('(sem transferência)')]].concat(allClubs().filter(x => x.dpid !== c.dpid).map(x => [x.dpid, x.name]).sort((a, b) => a[1].localeCompare(b[1]))), tf ? tf.to : '')}</div><p class="fine">${E(T('Posição, overall, idade e transferência valem só para novas carreiras.'))}</p></div>`;
      }
    } else if (ed.tab === 'comps') {
      const ids = DP.comps(); if (!ids.includes(ed.comp)) ed.comp = ids[0]; const x = draft.competitions.find(q => q.id === ed.comp) || {}, o = DP.compObj(ed.comp);
      const logo = x.logo ? draft.images[x.logo] : DP.logo(ed.comp);
      body = `<div class="card stack">${sel('ed-comp', 'Campeonatos', ids.map(i => [i, DP.compObj(i).n]), ed.comp)}${fld('ed-cname', 'Nome', x.name || o.n, 'maxlength="40"')}<div class="row" style="gap:12px;align-items:center">${logo ? `<img src="${logo}" width="56" alt="">` : ''}${B('pick-logo', 'Logotipo')}</div></div>`;
    } else if (ed.tab === 'info') body = `<div class="card stack">${fld('ed-pname', 'Nome do pacote', m.name, 'maxlength="40"')}${fld('ed-author', 'Autor', m.author, 'maxlength="40"')}${fld('ed-desc', 'Descrição', m.description, 'maxlength="300"')}</div>`;
    page(T('Editor de equipes'), 'leave', `<div class="seg">${tabs}</div>${pick}${body}<div class="row" style="margin-top:12px;gap:8px;flex-wrap:wrap">${B('ed-save', 'Salvar', 'pri')}${B('ed-draft', 'Salvar rascunho')}${B('ed-publish', 'Publicar')}${B('ed-undo', 'Desfazer', '', undo.length ? '' : 'disabled')}${B('ed-export', 'Exportar DataPack')}${B('ed-share', 'Compartilhar')}</div><input type="file" id="dp-img" accept="image/png,image/jpeg,image/webp" hidden>`);
    root().onchange = change;
  }
  const snap = () => { undo.push(JSON.stringify(draft)); if (undo.length > 40) undo.shift(); const u = root().querySelector('[data-dp="ed-undo"]'); if (u) u.disabled = false; };
  const up2 = (list, key, val, id) => { let x = list.find(q => q[key] === id); if (!x) { x = { [key]: id }; list.push(x); } Object.assign(x, val); return x; };
  function change(ev) {
    const el = ev.target, id = el.id, v = el.value.trim();
    if (id === 'ed-lg') { ed.lg = v; ed.id = (clubsOf(v)[0] || {}).dpid; return editor(); }
    if (id === 'ed-club') { ed.id = v; return editor(); }
    if (id === 'ed-pl') { ed.pid = v; return editor(); }
    if (id === 'ed-comp') { ed.comp = v; return editor(); }
    if (id === 'dp-img') return pickImage(el);
    snap(); const tm = o => up2(draft.teams, 'id', o, ed.id), pe = o => up2(draft.players.edits, 'id', o, ed.pid);
    const clean = v.replace(/[<>]/g, '');
    if (id === 'ed-name' && clean) tm({ name: clean }); else if (id === 'ed-sh' && clean) tm({ short: clean.toUpperCase().slice(0, 4) }); else if (id === 'ed-std') tm({ stadium: clean });
    else if (id === 'ed-c1' || id === 'ed-c2') tm({ colors: [$('#ed-c1').value, $('#ed-c2').value] });
    else if (/^(home|away)-/.test(id)) { const k = id.split('-')[0], t = tm({}); t.kits = t.kits || {}; t.kits[k] = Object.assign({}, t.kits[k], { shirt: $('#' + k + '-shirt').value, detail: $('#' + k + '-detail').value, shorts: $('#' + k + '-shorts').value, socks: $('#' + k + '-socks').value }); }
    else if (id === 'ed-fn') pe({ firstName: clean }); else if (id === 'ed-ln' && clean) pe({ lastName: clean }); else if (id === 'ed-nat') pe({ nat: v }); else if (id === 'ed-pos') pe({ pos: v }); else if (id === 'ed-ovr' && +v) pe({ ovr: Math.min(97, Math.max(35, Math.round(+v))) }); else if (id === 'ed-age' && +v) pe({ age: Math.min(42, Math.max(16, Math.round(+v))) });
    else if (id === 'ed-to') { draft.players.transfers = draft.players.transfers.filter(q => q.id !== ed.pid); if (v) draft.players.transfers.push({ id: ed.pid, to: v }); }
    else if (id === 'ed-cname' && clean) up2(draft.competitions, 'id', { name: clean }, ed.comp);
    else if (id === 'ed-pname' && clean) draft.manifest.name = clean.slice(0, 40); else if (id === 'ed-author') draft.manifest.author = clean; else if (id === 'ed-desc') draft.manifest.description = clean;
  }
  let imgFor = null;
  async function pickImage(el) {
    const f = el.files[0]; if (!f) return; el.value = '';
    try {
      if (f.size > 8e6) throw new Error('img');
      /* foto da galeria pode ser grande: reduz antes de validar */
      const url = URL.createObjectURL(f), im = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('img')); i.src = url; });
      const k = Math.min(1, 160 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k)); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      const data = c.toDataURL('image/png'); snap();
      const id = imgFor === 'logo' ? ed.comp : ed.id, path = (imgFor === 'logo' ? 'competition_logos/' : 'badges/') + id.replace(/[^A-Za-z0-9_.\-]/g, '_').slice(0, 56) + '.png'; draft.images[path] = data;
      if (imgFor === 'logo') up2(draft.competitions, 'id', { logo: path }, id); else up2(draft.teams, 'id', { badge: path }, id);
      editor();
    } catch (e) { toast(errText(e)); }
  }
  async function saveDraft() {
    const pk = JSON.parse(JSON.stringify(draft)), was = DP.find(pk.key);
    const ok = await DP.add(pk, was ? !!was.on : true); say(ok, 'Alterações salvas.'); if (ok && ed) { draft = JSON.parse(JSON.stringify(DP.find(pk.key))); editor(); }
  }
  const askThen = (msg, a, k) => modal(`<h2>${E(T(msg))}</h2><div class="row" style="gap:8px">${B(a, 'Entendi', 'pri', `data-k="${E(k)}"`)}${B('close', 'Cancelar')}</div>`);
  const HOW = ['1. Um DataPack é um arquivo .zip com nomes, escudos, uniformes e elencos.', '2. Importe pelo botão, confira a prévia e ative.', '3. Desative ou restaure quando quiser. Seus resultados não mudam.', '4. Funciona sem internet e é gratuito.'];
  document.addEventListener('click', async e => {
    const b = e.target.closest && e.target.closest('[data-dp]'); if (!b) return; e.preventDefault(); e.stopPropagation();
    const a = b.dataset.dp, k = b.dataset.k;
    if (a === 'open') return open();
    if (a === 'msub') { msub = k; return mine(); }
    if (a === 'menu') return show('s-menu');
    if (a === 'home') return home();
    if (a === 'close') { pending = null; return closeModal(); }
    if (a === 'import') return $('#dp-file').click();
    if (a === 'demo') { try { importBuf(Uint8Array.from(atob(DP_DEMO), c => c.charCodeAt(0))); } catch (x) { toast(errText(x)); } return; }
    if (a === 'install' || a === 'install-on') { const pk = pending; pending = null; if (!pk) return; closeModal(); const ok = await DP.add(pk, a === 'install-on'); say(ok, 'DataPack instalado.'); return mine(); }
    if (a === 'mine') return mine();
    if (a === 'export') return mine('export');
    if (a === 'on' || a === 'off') { const pk = DP.find(k); if (a === 'on') { const c = DP.conflicts(pk); if (c.length) return modal(`${conflictHtml(c)}<div class="row" style="gap:8px">${B('on-force', 'Aplicar mesmo assim', 'pri', `data-k="${k}"`)}${B('close', 'Cancelar')}</div>`); } const ok = await DP.toggle(k, a === 'on'); if (!ok) say(false); return mine(); }
    if (a === 'on-force') { closeModal(); if (!await DP.toggle(k, true)) say(false); return mine(); }
    if (a === 'del') return askThen('Excluir este DataPack?', 'del-ok', k);
    if (a === 'del-ok') { closeModal(); if (!await DP.remove(k)) say(false); return mine(); }
    if (a === 'dl') return exportPack(DP.find(k));
    if (a === 'restore') { const ok = await DP.restoreOriginal(); say(ok, 'Dados originais restaurados.'); return home(); }
    if (a === 'backups') { const l = await DP.backups(); return modal(`<h2>${E(T('Restaurar backup'))}</h2>${l.length ? l.map(x => B('bk', 'Restaurar backup', '', `data-k="${x.key}"`) + `<span class="fine">${E(new Date(x.key).toLocaleString())}</span>`).join('<br>') : `<p>${E(T('Nenhum backup ainda.'))}</p>`}<div class="row">${B('close', 'Cancelar')}</div>`); }
    if (a === 'bk') return askThen('Restaurar este backup? As carreiras voltam ao estado dessa data.', 'bk-ok', k);
    if (a === 'bk-ok') { closeModal(); try { await DP.restoreBackup(+k); if (typeof G !== 'undefined') { DP.strip(); G = null; } await refreshSaves(); toast(T('Backup restaurado.')); } catch (x) { say(false); } return; }
    if (a === 'share') return sharePack(DP.find(k));
    if (a === 'ed-share') return sharePack(draft);
    if (a === 'tut') return tutorial(0);
    if (a === 'tstep') return tutorial(+k);
    if (a === 'how') return modal(`<h2>${E(T('Como funciona?'))}</h2>${HOW.map(x => `<p style="margin:0 0 6px">${E(T(x))}</p>`).join('')}<p class="fine">${E(T(NOTICE))}</p><div class="row" style="gap:8px">${B('demo', 'Instalar pacote de demonstração', 'pri')}${B('close', 'Entendi')}</div>`);
    if (a === 'create') return edit(null);
    if (a === 'editor') { const own = DP.list().find(p => p.manifest.id.startsWith('pack.user-')); return edit(own || null); }
    if (a === 'edit') return edit(DP.find(k));
    if (a === 'tab') { ed.tab = b.dataset.k; return editor(); }
    if (a === 'pick-badge' || a === 'pick-logo') { imgFor = a === 'pick-logo' ? 'logo' : 'badge'; return $('#dp-img').click(); }
    if (a === 'ed-undo') { if (undo.length) { draft = JSON.parse(undo.pop()); editor(); } return; }
    if (a === 'ed-save') return saveDraft();
    if (a === 'ed-draft' || a === 'ed-publish') { const pk = JSON.parse(JSON.stringify(draft)), was = DP.find(pk.key); if (!await DP.add(pk, was ? !!was.on : false)) return say(false); draft = JSON.parse(JSON.stringify(DP.find(pk.key))); if (a === 'ed-publish') return DPC.form(pk.key); toast(T('Rascunho salvo. Continue depois em Meus DataPacks.')); return editor(); }
    if (a === 'ed-export') return exportPack(draft);
    if (a === 'leave') { root().onchange = null; return home(); }
  }, true);
  document.addEventListener('change', async e => { const f = e.target; if (f.id !== 'dp-file') return; const x = f.files[0]; f.value = ''; if (!x) return; if (x.size > DPZ.LIM.zip) return toast(T('Arquivo grande demais.')); importBuf(await x.arrayBuffer()); });
  return { open, importBuf, exportPack, sharePack, tut: () => tutorial(0), edit: async pk => { await DP.ready; show('s-dp'); await edit(pk); }, mine: async () => { await DP.ready; show('s-dp'); mine(); } };
})();
