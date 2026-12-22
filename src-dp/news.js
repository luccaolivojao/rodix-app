/* ---------- comunicado da 1.4: até 28/12/2026 (Brasília); depois sai do menu para sempre ---------- */
const DPNEWS = (() => {
  const END = Date.UTC(2026, 11, 29, 3); /* 29/12/2026 00:00 em Brasília (UTC-3) */
  const CLOCK = 'https://rodix-football-5790f-default-rtdb.firebaseio.com/clock/';
  const L = {
    pt: ['VOCÊS PEDIRAM, NÓS OUVIMOS!', 'O Rodix Football está de volta com uma das novidades mais pedidas pela comunidade!', 'Agora você pode personalizar equipes, escudos, uniformes, jogadores e campeonatos através dos novos DataPacks.', 'Tudo isso gratuitamente!', 'Obrigado por continuarem fazendo parte dessa história.', 'Refaça sua avaliação adicionando mais estrelas para nos ajudar!', 'Avaliar novamente', 'Equipe Rodix Football ❤️', 'Fechar'],
    en: ['YOU ASKED, WE LISTENED!', 'Rodix Football is back with one of the features the community asked for most!', 'You can now customise teams, badges, kits, players and competitions with the new DataPacks.', 'All of it for free!', 'Thank you for still being part of this story.', 'Update your review and add more stars to help us!', 'Rate again', 'The Rodix Football Team ❤️', 'Close'],
    es: ['¡LO PIDIERON Y LOS ESCUCHAMOS!', '¡Rodix Football vuelve con una de las novedades más pedidas por la comunidad!', 'Ahora puedes personalizar equipos, escudos, uniformes, jugadores y campeonatos con los nuevos DataPacks.', '¡Todo gratis!', 'Gracias por seguir siendo parte de esta historia.', '¡Actualiza tu reseña y añade más estrellas para ayudarnos!', 'Calificar de nuevo', 'El equipo de Rodix Football ❤️', 'Cerrar'],
    fr: ['VOUS L\'AVEZ DEMANDÉ, NOUS VOUS AVONS ÉCOUTÉS !', 'Rodix Football revient avec l\'une des nouveautés les plus demandées par la communauté !', 'Personnalisez désormais équipes, écussons, maillots, joueurs et compétitions grâce aux nouveaux DataPacks.', 'Le tout gratuitement !', 'Merci de faire toujours partie de cette histoire.', 'Refaites votre évaluation en ajoutant des étoiles pour nous aider !', 'Évaluer à nouveau', 'L\'équipe Rodix Football ❤️', 'Fermer'],
    de: ['IHR HABT GEFRAGT, WIR HABEN ZUGEHÖRT!', 'Rodix Football ist zurück mit einer der meistgewünschten Neuerungen der Community!', 'Mit den neuen DataPacks passt du jetzt Teams, Wappen, Trikots, Spieler und Wettbewerbe an.', 'Und alles kostenlos!', 'Danke, dass ihr weiterhin Teil dieser Geschichte seid.', 'Erneuere deine Bewertung mit mehr Sternen, um uns zu helfen!', 'Erneut bewerten', 'Dein Rodix-Football-Team ❤️', 'Schließen'],
    tr: ['SİZ İSTEDİNİZ, BİZ DİNLEDİK!', 'Rodix Football, topluluğun en çok istediği yeniliklerden biriyle geri döndü!', 'Artık yeni DataPack\'lerle takımları, armaları, formaları, oyuncuları ve turnuvaları kişiselleştirebilirsiniz.', 'Hepsi ücretsiz!', 'Bu hikâyenin parçası olmaya devam ettiğiniz için teşekkürler.', 'Bize yardım etmek için değerlendirmenizi daha fazla yıldızla yenileyin!', 'Tekrar değerlendir', 'Rodix Football Ekibi ❤️', 'Kapat'],
    id: ['KALIAN MEMINTA, KAMI MENDENGAR!', 'Rodix Football kembali dengan salah satu fitur yang paling banyak diminta komunitas!', 'Kini kamu bisa menyesuaikan tim, lambang, seragam, pemain, dan kompetisi lewat DataPack baru.', 'Semuanya gratis!', 'Terima kasih sudah tetap menjadi bagian dari cerita ini.', 'Perbarui ulasanmu dan tambahkan lebih banyak bintang untuk membantu kami!', 'Beri nilai lagi', 'Tim Rodix Football ❤️', 'Tutup'],
  };
  const K = 'rodix-news14';
  const read = () => { try { return JSON.parse(localStorage.getItem(K) || '{}'); } catch (e) { return {}; } };
  let mem = read(), box = null;
  const write = () => { try { localStorage.setItem(K, JSON.stringify(mem)); } catch (e) { } CFG.news14 = mem; try { saveCfg(); } catch (e) { } };
  /* hora do servidor: as regras só liberam clock/over depois de END. true = já passou, false = ainda não, null = sem como saber */
  async function server() {
    const hit = async k => (await fetch(CLOCK + k + '.json', { cache: 'no-store', signal: AbortSignal.timeout ? AbortSignal.timeout(6000) : undefined })).status;
    try { const over = await hit('over'); if (over === 200) return true; return over === 401 && await hit('ok') === 200 ? false : null; } catch (e) { return null; }
  }
  function gone() { const b = document.getElementById('dp-newsbtn'); if (b) b.remove(); close(); }
  function expire() { mem.dead = 1; write(); gone(); }
  /* com internet vale o servidor; sem ela, a maior data já vista no aparelho e nos saves. Expirou uma vez, não volta */
  async function alive() {
    const old = CFG.news14 || {}; mem.max = Math.max(mem.max || 0, old.max || 0, Date.now()); mem.dead = mem.dead || old.dead || 0; mem.seen = mem.seen || old.seen || 0;
    if (!mem.dead) {
      try { for (const s of await Store.all()) if (s.meta && s.meta.saved > mem.max) mem.max = s.meta.saved; } catch (e) { }
      const over = await server();
      if (over === true || (over === null && mem.max >= END)) mem.dead = 1;
      if (over === false) mem.max = Math.min(mem.max, END - 1); /* relógio adiantado por engano não antecipa o fim */
    }
    write(); if (mem.dead) gone(); else { const b = document.getElementById('dp-newsbtn'); if (b) b.hidden = false; } return !mem.dead;
  }
  const rateUrl = () => /iPhone|iPad|Macintosh/i.test(navigator.userAgent) ? 'https://apps.apple.com/app/id6826431094?action=write-review' : 'https://play.google.com/store/apps/details?id=com.rodix.football';
  const close = () => { if (box) { box.remove(); box = null; } };
  function view(lang) {
    close(); const t = L[lang] || L.en;
    box = document.createElement('div'); box.className = 'modal'; box.id = 'dp-news'; box.style.zIndex = 9000; box.setAttribute('translate', 'no');
    box.innerHTML = `<div class="box" role="dialog" aria-modal="true" style="max-height:92vh;overflow:auto;text-align:center"><div style="display:flex;gap:4px;justify-content:center;flex-wrap:wrap">${Object.keys(L).map(k => `<button type="button" class="btn sm ${k === lang ? 'pri' : ''}" data-l="${k}">${k.toUpperCase()}</button>`).join('')}</div><h2></h2><p></p><p></p><p><b></b></p><p></p><p style="font-size:1.18em;font-weight:700"></p><div class="row" style="justify-content:center;gap:8px"><button type="button" class="btn pri" data-rate></button><button type="button" class="btn" data-x></button></div><p class="mut"></p></div>`;
    const q = s => box.querySelectorAll( s); box.querySelector('h2').textContent = t[0]; const p = q('.box > p'); [t[1], t[2], t[3], t[4], t[5], t[7]].forEach((x, i) => { (p[i].firstElementChild || p[i]).textContent = x; });
    box.querySelector('[data-rate]').textContent = '⭐ ' + t[6]; box.querySelector('[data-x]').textContent = t[8];
    box.onclick = e => { e.stopPropagation(); const b = e.target.closest('button'); if (!b) return; if (b.dataset.l) return view(b.dataset.l); if (b.hasAttribute('data-rate')) window.open(rateUrl(), '_blank'); close(); };
    document.body.appendChild(box);
  }
  /* o comunicado segue o idioma do celular (mesmo que o jogo esteja em outro); sem tradução para ele, usa o do jogo */
  const lang = () => { const n = String(navigator.language || '').toLowerCase().split('-')[0], k = n === 'in' ? 'id' : n; return Object.prototype.hasOwnProperty.call(L, k) ? k : LANG; };
  async function open(force) { if (!await alive()) return; if (!force && mem.seen) return; mem.seen = 1; write(); view(lang()); }
  /* só aparece no menu, sem cobrir outra janela */
  let tries = 0; const first = () => { if (curScreen === 's-menu' && document.getElementById('modal').hidden && !document.getElementById('rdxlogo')) open(false); else if (++tries < 120) setTimeout(first, 1000); };
  setTimeout(first, 2000);
  setTimeout(alive, 800); /* a data é conferida mesmo com outra janela aberta no menu */
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#dp-newsbtn')) open(true); });
  /* jogo aberto na virada do dia, ou voltando do segundo plano */
  const recheck = () => { if (!mem.dead && !document.hidden) alive(); };
  document.addEventListener('visibilitychange', recheck); window.addEventListener('online', recheck);
  setInterval(() => { if (!mem.dead && Date.now() >= END) recheck(); }, 30000);
  if (mem.dead || (CFG.news14 || {}).dead) gone();
  return { open, alive };
})();
