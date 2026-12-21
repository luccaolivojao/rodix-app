/* ---------- DATAPACKS · ligação com o jogo ---------- */
(() => {
  ICONS.folder = '<path d="M3 6.5A1.5 1.5 0 0 1 4.500 5H9l2 2.500h8.500A1.5 1.5 0 0 1 21 9v9a1.5 1.5 0 0 1-1.500 1.500h-15A1.5 1.5 0 0 1 3 18z"/><path d="M3 10.500h18"/>';
  paintIcons(document.getElementById('s-menu'));
  /* aviso no menu principal */
  const grid = document.querySelector('#s-menu .tilegrid3');
  grid.insertAdjacentHTML('beforebegin', '<button type="button" id="dp-banner" class="btn dark" data-dp="open" translate="no" style="width:100%;margin:6px 0;white-space:normal;font-size:13px"></button>');
  const banner = () => { document.getElementById('dp-banner').textContent = T('📢 Crie seu próprio DataPack! Personalize seus times e compartilhe com os amigos.'); };
  const sl = setLang; setLang = function (...a) { sl.apply(this, a); banner(); }; banner();
  /* o save e o texto exportado levam sempre os dados originais */
  const put = Store.put.bind(Store);
  Store.put = function (o) {
    const w = DP.current(); if (!w || o.data !== w) return put(o);
    DP.strip(); let r; try { if (!Store.db) o = JSON.parse(JSON.stringify(o)); r = put(o); } finally { DP.apply(w); } return r;
  };
  const exp = openExport;
  openExport = function () { const w = DP.current(); if (!w) return exp(); DP.strip(); try { exp(); } finally { DP.apply(w); } };
  const nw = newWorld;
  newWorld = function () { DP.strip(); nw(); DP.structural(G); DP.apply(G); };
  const mg = migrateWorld;
  migrateWorld = function () { DP.strip(); mg(); DP.apply(G); };
  const ic = initComps;
  initComps = function (...a) { const w = DP.current() === G ? G : null; if (!w) return ic.apply(this, a); DP.strip(); try { return ic.apply(this, a); } finally { DP.apply(w); } };
  const ls = loadSlot;
  loadSlot = async function (slot) { await DP.ready; return ls(slot); };
  /* clássicos e histórias usam o nome interno */
  const gn = g2n;
  g2n = n => gn(DP.orig(n));
  /* logotipos dos campeonatos */
  const tro = trophySvg;
  trophySvg = function (c1, c2, size, id) { const u = DP.logo(id) || DP.logo(Object.keys(DP.logos()).find(k => compName(k) === id)); return u ? `<img src="${u}" alt="" style="height:${size || 130}px;width:auto;max-width:100%;display:block;margin:0 auto">` : tro(c1, c2, size, id); };
  const intro = introShell;
  introShell = function (id, ...a) { intro(id, ...a); const u = DP.logo(id), n = u && document.querySelector('#cintro .ci-name'); if (n) n.insertAdjacentHTML('beforebegin', `<img src="${u}" alt="" style="height:64px;width:auto;align-self:flex-start">`); };
  const cp = clubProfile;
  clubProfile = function (cid, tab) {
    cp(cid, tab); const c = club(cid), h = document.querySelector('#modal-box .cp h2'); if (!c || !h) return;
    /* rivais aparecem com o nome exibido */
    document.querySelectorAll('#modal-box .cp dt').forEach(dt => { const dd = dt.nextElementSibling; if (dd && dt.textContent === tr('Rivais')) dd.textContent = dd.textContent.split(', ').map(n => { const x = Object.values(G.clubs).find(q => q.dpid && DP.orig(q.name) === n); return x ? x.name : DPN[n] ? DPN[n][0] : n; }).join(', '); });
    if (c.stadium) h.parentElement.insertAdjacentHTML('beforeend', `<div class="fine">${esc(c.stadium)}</div>`);
    const u = DP.logo(c.lg); if (u) h.parentElement.insertAdjacentHTML('beforeend', `<img src="${u}" alt="" height="22">`);
  };
  /* estádio do mandante na abertura da partida */
  const ki = document.getElementById('kickintro');
  if (ki) new MutationObserver(() => {
    try { if (ki.hidden || ki.querySelector('.dp-std') || !MU || !MU.MC) return; const c = G && G.clubs[MU.MC.teams[0].key]; if (c && c.stadium) ki.insertAdjacentHTML('beforeend', `<div class="dp-std fine" style="position:absolute;left:0;right:0;bottom:8px;text-align:center">${esc(c.stadium)}</div>`); } catch (e) { }
  }).observe(ki, { childList: true, attributes: true });
})();
