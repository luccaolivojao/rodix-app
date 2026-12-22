/* ---------- EVENTO DE LANÇAMENTO da comunidade: banner no menu e tela cheia ---------- */
const DPEV = (() => {
  const css = `
#dp-banner{margin:4px 0}
.dpe-ban{position:relative;overflow:hidden;width:100%;display:flex;align-items:center;gap:12px;text-align:left;cursor:pointer;color:#fff;border:1.5px solid #ffd23f;border-radius:14px;padding:6px 12px;min-height:54px;background:linear-gradient(100deg,#0b3d24,#14703f 45%,#0a2a3d);box-shadow:0 0 18px rgba(255,210,63,.28);animation:dpe-up .5s ease-out,dpe-glow 2.6s ease-in-out .5s infinite}
.dpe-ban::before,.dpe-ban::after{content:'';position:absolute;top:-30%;width:90px;height:170%;background:linear-gradient(180deg,rgba(255,255,255,.3),transparent);clip-path:polygon(40% 0,60% 0,100% 100%,0 100%);pointer-events:none}
.dpe-ban::before{left:8%;transform:rotate(22deg);transform-origin:top;animation:dpe-sway 4s ease-in-out infinite}
.dpe-ban::after{right:12%;transform:rotate(-22deg);transform-origin:top;animation:dpe-sway 4s ease-in-out -2s infinite reverse}
.dpe-ban>*{position:relative;z-index:1}
.dpe-ban .cup{flex:none;width:38px;height:38px;border-radius:50%;background:#ffd23f;color:#1b1503;display:grid;place-items:center}
.dpe-ban .tx{flex:1;min-width:0;display:block}
.dpe-ban b{display:block;font:900 clamp(17px,2.6vw,23px)/1 'Big Shoulders Display',sans-serif;text-transform:uppercase;letter-spacing:.02em}
.dpe-ban small{display:block;font:700 12px 'Hanken Grotesk',sans-serif;color:#ffe58a;margin-top:2px}
.dpe-ban .go{flex:none;font:900 15px 'Big Shoulders Display',sans-serif;text-transform:uppercase;background:#ffd23f;color:#1b1503;border-radius:9px;padding:7px 12px}
#dpe{position:fixed;inset:0;z-index:8800;background:#06111c;color:#fff;overflow:hidden;animation:dpe-fade .35s ease-out}
#dpe>svg.bg{position:absolute;inset:0;width:100%;height:100%}
#dpe .beam{transform-box:fill-box;transform-origin:50% 0;animation:dpe-sway 6s ease-in-out infinite}
#dpe .beam.b{animation-delay:-3s;animation-direction:reverse}
#dpe .lamp{animation:dpe-blink 2.4s ease-in-out infinite}
#dpe .conf{position:absolute;top:-4%;width:7px;height:12px;border-radius:2px;opacity:.85;animation:dpe-fall linear infinite}
#dpe .wrap2{position:relative;height:100%;overflow:auto;display:flex;box-sizing:border-box;padding:max(14px,env(safe-area-inset-top)) max(22px,env(safe-area-inset-right)) max(14px,env(safe-area-inset-bottom)) max(22px,env(safe-area-inset-left))}
#dpe .grid{margin:auto;width:100%;max-width:1040px;display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,.85fr);gap:20px;align-items:center}
#dpe .col>*{animation:dpe-up .55s cubic-bezier(.2,.8,.2,1) backwards}
#dpe .col>:nth-child(2){animation-delay:.08s}#dpe .col>:nth-child(3){animation-delay:.18s}#dpe .col>:nth-child(4){animation-delay:.26s}#dpe .col>:nth-child(5){animation-delay:.34s}
#dpe .tag{display:inline-block;font:900 13px 'Big Shoulders Display',sans-serif;letter-spacing:.18em;text-transform:uppercase;color:#1b1503;background:#ffd23f;padding:4px 12px;transform:skewX(-10deg)}
#dpe h1{margin:8px 0 6px;font:900 clamp(34px,min(6.4vw,12.5vh),74px)/.93 'Big Shoulders Display',sans-serif;text-transform:uppercase;text-shadow:0 4px 0 rgba(0,0,0,.45);text-wrap:balance}
#dpe h1 em{display:block;font-style:normal;background:linear-gradient(100deg,#ffd23f 35%,#fff7c9 50%,#ffd23f 65%);background-size:250% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;text-shadow:none;filter:drop-shadow(0 4px 0 rgba(0,0,0,.45));animation:dpe-shine 3.4s linear infinite}
#dpe p{margin:0 0 6px;max-width:560px;font:500 clamp(13px,3.6vh,16px)/1.4 'Hanken Grotesk',sans-serif;color:#dcecf0}
#dpe .first{font:900 clamp(16px,4.6vh,21px) 'Big Shoulders Display',sans-serif;text-transform:uppercase;color:#7dffb0;margin-bottom:10px}
#dpe .acts{display:flex;gap:10px;flex-wrap:wrap}
#dpe .acts button{display:flex;align-items:center;justify-content:center;gap:10px;cursor:pointer;border-radius:12px;min-height:52px;padding:0 20px;font:900 19px 'Big Shoulders Display',sans-serif;text-transform:uppercase;letter-spacing:.03em;transition:transform .12s}
#dpe .acts button:active{transform:scale(.96)}
#dpe .main{border:0;color:#1b1503;background:linear-gradient(180deg,#ffe36b,#ffbf1f);box-shadow:0 5px 0 #a86f00,0 0 28px rgba(255,205,60,.55);animation:dpe-pulse 1.8s ease-in-out infinite}
#dpe .alt{border:2px solid rgba(255,255,255,.55);background:rgba(4,14,24,.55);color:#fff}
#dpe .x{position:absolute;z-index:2;top:max(10px,env(safe-area-inset-top));right:max(14px,env(safe-area-inset-right));width:42px;height:42px;border-radius:50%;border:1.5px solid rgba(255,255,255,.4);background:rgba(0,0,0,.45);color:#fff;font-size:22px;line-height:1;cursor:pointer}
#dpe .art{width:100%;max-height:78vh;animation:dpe-up .7s ease-out .2s backwards}
#dpe .fl{animation:dpe-float 4s ease-in-out infinite}
#dpe .fl.b{animation-delay:-1.4s}#dpe .fl.c{animation-delay:-2.7s}
@keyframes dpe-fade{from{opacity:0}}
@keyframes dpe-up{from{opacity:0;transform:translateY(18px)}}
@keyframes dpe-glow{50%{box-shadow:0 0 30px rgba(255,210,63,.6)}}
@keyframes dpe-sway{50%{rotate:9deg}}
@keyframes dpe-blink{50%{opacity:.55}}
@keyframes dpe-float{50%{transform:translateY(-9px)}}
@keyframes dpe-shine{to{background-position:-250% 0}}
@keyframes dpe-pulse{50%{box-shadow:0 5px 0 #a86f00,0 0 46px rgba(255,205,60,.9)}}
@keyframes dpe-fall{to{transform:translate(30px,110vh) rotate(540deg)}}
@media (max-width:420px){.dpe-ban .go{display:none}}
@media (orientation:landscape) and (max-height:380px){#dp-banner{margin:0}.dpe-ban{min-height:30px;padding:2px 8px;gap:8px;border-radius:10px}.dpe-ban .cup,.dpe-ban small{display:none}.dpe-ban b{font-size:16px}.dpe-ban .go{padding:3px 9px;font-size:13px}#s-menu .menu-body{gap:4px!important}#s-menu .menu-body .tile{min-height:32px!important}#s-menu .menu-body .tilegrid3{gap:4px 8px!important}#s-menu .logo{font-size:26px!important}}
@media (orientation:landscape) and (max-height:380px){#dpe h1{font-size:32px;margin:5px 0 3px}#dpe p{font-size:12px;line-height:1.3}#dpe .first{font-size:15px;margin-bottom:7px}#dpe .acts{flex-wrap:nowrap;gap:8px}#dpe .acts button{min-height:44px;font-size:15px;padding:0 12px;gap:6px}#dpe .grid{grid-template-columns:minmax(0,1.9fr) minmax(0,.8fr);gap:10px}}
@media (orientation:portrait){#dpe .grid{grid-template-columns:1fr;text-align:center;gap:10px}#dpe .art{max-height:30vh;order:-1}#dpe .acts{flex-direction:column}#dpe p{margin-left:auto;margin-right:auto}}
body.lite #dpe .conf,body.lite #dpe .beam,body.lite .dpe-ban::before,body.lite .dpe-ban::after{animation:none}
body.lite #dpe .conf{display:none}
@media (prefers-reduced-motion:reduce){.dpe-ban,.dpe-ban::before,.dpe-ban::after,#dpe,#dpe *{animation:none!important}#dpe .conf{display:none}}
`;
  document.head.insertAdjacentHTML('beforeend', '<style id="dpe-css">' + css + '</style>');
  const E = v => esc(v);
  const I = (d, s) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  const CUP = 'M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 21h8M9.5 17h5', PLUS = 'M12 5v14M5 12h14', BOOK = 'M12 6c-2-1.5-5-2-8-1.5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-13c-3-.5-6 0-8 1.5zM12 6v13';

  /* estádio à noite: desenho próprio */
  function stadium() {
    const tower = x => `<g transform="translate(${x} 0)"><path d="M-6 330L-3 70H3L6 330" fill="#16283a"/><rect x="-42" y="34" width="84" height="40" rx="5" fill="#16283a"/>${[0, 1, 2, 3, 4].map(i => [0, 1].map(j => `<circle class="lamp" style="animation-delay:${-(i + j) * .3}s" cx="${-32 + i * 16}" cy="${45 + j * 18}" r="6" fill="#fff6c8"/>`).join('')).join('')}<circle cx="0" cy="54" r="70" fill="url(#dpe-halo)"/></g>`;
    let crowd = '', c = ['#ffd23f', '#ffffff', '#35c46f', '#4aa8ff', '#e8556a'];
    for (let i = 0; i < 420; i++) crowd += `<circle cx="${(i * 97) % 1000}" cy="${262 + (i * 53) % 74}" r="2.6" fill="${c[i % 5]}" opacity="${.18 + (i % 4) * .09}"/>`;
    return `<svg class="bg" viewBox="0 0 1000 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="dpe-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050b18"/><stop offset=".55" stop-color="#0d2b45"/><stop offset="1" stop-color="#06121c"/></linearGradient><linearGradient id="dpe-beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff8d0" stop-opacity=".42"/><stop offset="1" stop-color="#fff8d0" stop-opacity="0"/></linearGradient><radialGradient id="dpe-halo"><stop offset="0" stop-color="#fff3b0" stop-opacity=".55"/><stop offset="1" stop-color="#fff3b0" stop-opacity="0"/></radialGradient><linearGradient id="dpe-grass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f8a4a"/><stop offset="1" stop-color="#083a22"/></linearGradient></defs>
<rect width="1000" height="500" fill="url(#dpe-sky)"/><path d="M0 250Q500 205 1000 250V345H0Z" fill="#0b1a29"/>${crowd}<path d="M0 340H1000V500H0Z" fill="url(#dpe-grass)"/>
${[0, 1, 2, 3, 4, 5, 6].map(i => `<path d="M${350 + i * 43} 340L${-250 + i * 215} 500H${-143 + i * 215}L${371 + i * 43} 340Z" fill="#fff" opacity=".055"/>`).join('')}<g fill="none" stroke="#fff" stroke-width="2.5" opacity=".45"><path d="M0 352H1000M500 352V500"/><ellipse cx="500" cy="420" rx="150" ry="44"/></g>
<polygon class="beam" points="70,60 100,60 520,500 190,500" fill="url(#dpe-beam)"/><polygon class="beam b" points="900,60 930,60 810,500 480,500" fill="url(#dpe-beam)"/>${tower(85)}${tower(915)}</svg>`;
  }
  /* escudo, camisa e prancheta flutuando: o que dá para criar */
  const art = () => `<svg class="art" viewBox="0 0 320 300" aria-hidden="true"><circle cx="160" cy="150" r="132" fill="none" stroke="#ffd23f" stroke-width="2" stroke-dasharray="5 11" opacity=".55"/>
<g class="fl b"><g transform="rotate(-12 72 190)"><rect x="24" y="140" width="96" height="112" rx="10" fill="#14532f" stroke="#fff" stroke-width="3"/><path d="M36 196H108M72 152v88" stroke="#fff" opacity=".35" stroke-width="1.5"/><g fill="#fff"><circle cx="72" cy="232" r="6"/><circle cx="48" cy="208" r="6"/><circle cx="96" cy="208" r="6"/><circle cx="72" cy="184" r="6"/></g><g fill="#ffd23f"><circle cx="52" cy="166" r="6"/><circle cx="92" cy="166" r="6"/></g></g></g>
<g class="fl c"><g transform="rotate(11 246 180)"><path d="M218 128l-34 20 14 30 15-7v70h66v-70l15 7 14-30-34-20c-8 14-48 14-56 0z" fill="#e8324a" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><path d="M232 143v98M260 143v98" stroke="#fff" stroke-width="9" opacity=".85"/></g></g>
<g class="fl"><path d="M160 34l78 28v62c0 52-36 84-78 104-42-20-78-52-78-104V62z" fill="#ffd23f" stroke="#fff" stroke-width="5" stroke-linejoin="round"/><path d="M160 50l62 22v52c0 42-28 68-62 86-34-18-62-44-62-86V72z" fill="#0c3b26"/><path d="M160 78l13 28 31 3-23 21 7 30-28-16-28 16 7-30-23-21 31-3z" fill="#ffd23f"/></g>
<g class="fl c" transform="translate(0 0)"><circle cx="160" cy="254" r="26" fill="#fff"/><path d="M160 242l12 9-5 14h-14l-5-14z" fill="#111"/></g></svg>`;

  let box = null;
  const close = () => { if (box) { box.remove(); box = null; } };
  function open() {
    close(); box = document.createElement('div'); box.id = 'dpe'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('translate', 'no');
    const conf = Array.from({ length: 22 }, (x, i) => `<i class="conf" style="left:${(i * 41) % 100}%;background:${['#ffd23f', '#fff', '#35c46f', '#e8324a'][i % 4]};animation-duration:${5 + i % 5}s;animation-delay:${-(i * .7).toFixed(1)}s"></i>`).join('');
    box.innerHTML = `${stadium()}${conf}<button type="button" class="x" data-dpe="close" aria-label="${E(T('Fechar'))}">✕</button><div class="wrap2"><div class="grid"><div class="col"><div><span class="tag">${E(T('Evento de lançamento'))}</span></div><h1>${E(T('Faça história'))} <em>${E(T('no Rodix Football!'))}</em></h1><p>${E(T('A comunidade começa com você. Crie seus próprios clubes, personalize uniformes, monte elencos e compartilhe suas criações com jogadores de todo o mundo!'))}</p><div class="first">${E(T('Seja um dos primeiros criadores da comunidade.'))}</div><div class="acts"><button type="button" class="main" data-dpe="create">${I(PLUS, 22)}${E(T('Criar meu primeiro DataPack'))}</button><button type="button" class="alt" data-dpe="learn">${I(BOOK, 22)}${E(T('Aprender a criar'))}</button></div></div>${art()}</div></div>`;
    document.body.appendChild(box);
  }
  /* banner do menu (quem decide se ele existe é a Central: some depois do terceiro criador) */
  function banner(el) {
    el.innerHTML = `<button type="button" class="dpe-ban" data-dpe="open"><span class="cup">${I(CUP, 22)}</span><span class="tx"><b>${E(T('Faça história'))} ${E(T('no Rodix Football!'))}</b><small>${E(T('Seja um dos primeiros criadores da comunidade.'))}</small></span><span class="go">${E(T('Participar'))} ›</span></button>`;
  }
  document.addEventListener('click', ev => {
    const b = ev.target.closest && ev.target.closest('[data-dpe]'); if (!b) return; ev.preventDefault(); ev.stopPropagation();
    const a = b.dataset.dpe; if (a === 'open') return open();
    close(); if (a === 'create') { show('s-dp'); return DPUI.edit(null); }
    if (a === 'learn') { show('s-dp'); DPC.hub(); return DPTUT.play('start'); }
  }, true);
  document.addEventListener('keydown', e => { if (box && e.code === 'Escape') close(); });
  return { open, close, banner };
})();
