/* ---------- DATAPACKS · visual: estilos, cabeçalho com abas e capas ---------- */
const DPS = (() => {
  const css = `
#dp-root{max-width:1100px;margin:0 auto;box-sizing:border-box}
#dp-root *{box-sizing:border-box}
#s-menu .tile[data-dp="open"]{position:relative}.dp-badge{position:absolute;top:4px;right:4px;min-width:20px;height:20px;padding:0 5px;border-radius:10px;background:#e8324a;color:#fff;font:700 12px/20px sans-serif;font-style:normal;text-align:center;z-index:2}.dpx-top{position:sticky;top:-16px;z-index:5;margin:0 0 14px;padding:12px 0 10px;background:linear-gradient(var(--bg) 78%,transparent);display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.dpx-top h2{font-family:'Big Shoulders Display',sans-serif;font-weight:900;font-size:30px;line-height:1;margin:0;text-transform:uppercase;flex:1;min-width:120px}
.dpx-ic{width:42px;height:42px;border-radius:14px;border:1px solid var(--line2);background:var(--panel2);color:var(--fg);display:grid;place-items:center;cursor:pointer;font-weight:800;font-size:17px;flex:none;padding:0}
.dpx-nav{display:flex;gap:4px;background:var(--panel);border:1px solid var(--line);border-radius:999px;padding:4px}
.dpx-nav button{border:0;background:none;color:var(--mut);font:700 14px 'Hanken Grotesk',sans-serif;padding:8px 16px;border-radius:999px;cursor:pointer;white-space:nowrap}
.dpx-nav button[aria-current=true]{background:var(--acc);color:var(--acc-ink)}
.dpx-h{display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin:20px 0 10px}
.dpx-h b{font-family:'Big Shoulders Display',sans-serif;font-weight:900;font-size:22px;text-transform:uppercase;letter-spacing:.02em}
.dpx-h button{border:0;background:none;color:var(--acc);font-weight:700;cursor:pointer;font-size:13px}
.dpx-row{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(210px,28%);gap:12px;overflow-x:auto;scroll-snap-type:x proximity;padding-bottom:6px;scrollbar-width:none}
.dpx-row>*{scroll-snap-align:start}
.dpx-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:14px}
.dpx-card{display:flex;flex-direction:column;min-width:0;text-align:left;padding:0;border:1px solid var(--line);border-radius:18px;overflow:hidden;background:var(--panel);color:var(--fg);cursor:pointer;font:inherit}
.dpx-card:active{transform:scale(.98)}
.dpx-cv{position:relative;display:block;aspect-ratio:16/9;width:100%;overflow:hidden;background:var(--panel2)}
.dpx-cv>[data-cover],.dpx-art{position:absolute;inset:0;width:100%;height:100%;display:block}
.dpx-cv img{width:100%;height:100%;object-fit:cover;display:block}
.dpx-art{display:grid;place-items:center;font:900 46px 'Big Shoulders Display',sans-serif;color:#fff;letter-spacing:.04em;text-shadow:0 3px 0 rgba(0,0,0,.25)}
.dpx-art svg{position:absolute;inset:0;width:100%;height:100%;opacity:.22}
.dpx-art span{position:relative}
.dpx-pill{position:absolute;bottom:8px;right:8px;display:flex;gap:6px}
.dpx-pill i{font-style:normal;font-size:12px;font-weight:800;background:rgba(6,14,10,.78);color:#fff;border-radius:999px;padding:4px 9px}
.dpx-rank{position:absolute;left:10px;bottom:-6px;font:900 62px/1 'Big Shoulders Display',sans-serif;color:var(--acc);-webkit-text-stroke:2px rgba(0,0,0,.55)}
.dpx-tx{display:block;padding:10px 12px 12px}
.dpx-tx b{display:block;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dpx-tx small{display:block;color:var(--mut);font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dpx-hero{position:relative;border-radius:22px;overflow:hidden;border:1px solid var(--line2);min-height:210px;display:flex;align-items:flex-end;background:var(--panel)}
.dpx-hero>.dpx-bg{position:absolute;inset:0}
.dpx-hero>.dpx-bg>*{position:absolute;inset:0;width:100%;height:100%}
.dpx-hero .dpx-bg img{object-fit:cover}
.dpx-hero::after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,rgba(5,12,8,.93) 0%,rgba(5,12,8,.66) 55%,rgba(5,12,8,.15) 100%);pointer-events:none}
.dpx-hero .dpx-in{position:relative;z-index:1;padding:20px;max-width:620px;color:#fff;display:flex;flex-direction:column;gap:8px;align-items:flex-start}
.dpx-hero .dpx-in h3{margin:0;font:900 clamp(26px,5vw,40px)/1 'Big Shoulders Display',sans-serif;text-transform:uppercase}
.dpx-hero .dpx-in p{margin:0;font-size:14px;color:#d6e6dc}
.dpx-tag{font-size:11px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;background:var(--acc);color:var(--acc-ink);border-radius:999px;padding:4px 10px}
.dpx-btns{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.dpx-b{border:1px solid var(--line2);background:var(--panel2);color:var(--fg);border-radius:12px;padding:10px 18px;font:700 14px 'Hanken Grotesk',sans-serif;cursor:pointer;min-height:42px}
.dpx-b.pri{background:var(--acc);border-color:var(--acc);color:var(--acc-ink)}
.dpx-b.ghost{background:transparent}
.dpx-b:disabled{opacity:.45}
.dpx-acts{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-top:12px}
.dpx-act{display:flex;align-items:center;gap:10px;border:1px solid var(--line);background:var(--panel);color:var(--fg);border-radius:16px;padding:12px;cursor:pointer;text-align:left;font:700 14px 'Hanken Grotesk',sans-serif;min-width:0}
.dpx-act i{flex:none;width:38px;height:38px;border-radius:12px;background:var(--panel2);color:var(--acc);display:grid;place-items:center}
.dpx-chips{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding-bottom:4px;margin:10px 0}
.dpx-chips button{flex:none;border:1px solid var(--line2);background:transparent;color:var(--mut);border-radius:999px;padding:8px 14px;font:700 13px 'Hanken Grotesk',sans-serif;cursor:pointer}
.dpx-chips button[aria-pressed=true]{background:var(--fg);border-color:var(--fg);color:var(--bg)}
#dp-root .inp,#dp-root select{width:100%;background:var(--panel2);color:var(--fg);border:1px solid var(--line2);border-radius:12px;padding:11px 13px;font:600 14px 'Hanken Grotesk',sans-serif;min-height:44px}
#dp-root input[type=color]{width:52px;height:40px;border:1px solid var(--line2);border-radius:10px;background:var(--panel2);padding:3px}
#dp-root .card{border-radius:18px}
.dpx-three{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:0 0 12px}
.dpx-empty{border:1px dashed var(--line2);border-radius:18px;padding:26px;text-align:center;display:flex;flex-direction:column;gap:10px;align-items:center}
.dpx-empty b{font:900 26px 'Big Shoulders Display',sans-serif}
.dpx-page{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:16px;align-items:start}
.dpx-page .dpx-cv{border-radius:22px;border:1px solid var(--line2)}
.dpx-stats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:12px 0}
.dpx-stats div{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:10px 12px}
.dpx-stats b{display:block;font:900 24px 'Big Shoulders Display',sans-serif}
.dpx-stats small{color:var(--mut);font-size:12px}
.dpx-star{border:0;background:none;color:var(--dim);font-size:30px;line-height:1;cursor:pointer;padding:4px}
.dpx-star.on{color:var(--acc)}
.dpx-sw{border:0;border-radius:999px;width:52px;height:30px;background:var(--line2);position:relative;cursor:pointer;flex:none;padding:0}
.dpx-sw::after{content:'';position:absolute;top:3px;left:3px;width:24px;height:24px;border-radius:50%;background:#fff;transition:left .15s}
.dpx-sw[aria-checked=true]{background:var(--good)}
.dpx-sw[aria-checked=true]::after{left:25px}
.dpx-tools{display:flex;gap:16px;flex-wrap:wrap;justify-content:center;margin:24px 0 8px}
.dpx-tools button{border:0;background:none;color:var(--mut);font:600 13px 'Hanken Grotesk',sans-serif;text-decoration:underline;cursor:pointer}
.dpx-cv .dpx-badge{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;padding:14px}
.dpx-hero .dpx-art{justify-items:end;padding-right:9%}
.dpx-title{margin:0 0 12px;font:900 34px/1.05 'Big Shoulders Display',sans-serif}
.dpx-page .dpx-cv{max-height:56vh}
.dpx-w{position:relative;display:grid;min-width:0}
.dpx-fav{position:absolute;top:8px;right:8px;z-index:2;width:38px;height:38px;border-radius:50%;border:0;padding:0;background:rgba(6,14,10,.74);color:#fff;font-size:20px;line-height:1;cursor:pointer;flex:none}
.dpx-fav::after{content:'♡'}
.dpx-fav[aria-pressed=true]{color:#ff5d7a}
.dpx-fav[aria-pressed=true]::after{content:'♥'}
.dpx-btns .dpx-fav,.dpx-favline .dpx-fav{position:static}
.dpx-favline{display:flex;align-items:center;justify-content:center;gap:8px;font-weight:700;font-size:14px}
.dpx-seal{position:absolute;top:8px;left:8px;z-index:1;background:var(--info);color:#04121f;border-radius:999px;padding:4px 10px;font-size:11.5px;font-weight:800;max-width:calc(100% - 62px)}
.dpx-upd{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;border:1px solid var(--info);background:var(--panel);border-radius:16px;padding:10px 14px;margin-bottom:12px}
.dpx-ver{border-left:3px solid var(--line2);padding:2px 0 2px 12px;margin-bottom:10px}
.dpx-ver small{color:var(--mut)}
.dpx-ver p{margin:4px 0 0;white-space:pre-wrap}
@media (max-height:500px){.dpx-top{margin-bottom:8px;padding:8px 0}.dpx-top h2{font-size:26px}.dpx-hero{min-height:150px}.dpx-hero .dpx-in{padding:14px 18px;gap:6px}.dpx-hero .dpx-in h3{font-size:30px}.dpx-acts{margin-top:8px}.dpx-act{padding:7px 10px}.dpx-act i{width:32px;height:32px}.dpx-h{margin:12px 0 8px}}
@media (max-width:760px){.dpx-hero .dpx-art{place-items:start end;padding:18px}.dpx-acts{grid-template-columns:repeat(2,minmax(0,1fr))}.dpx-page{grid-template-columns:1fr}.dpx-row{grid-auto-columns:72%}.dpx-three{grid-template-columns:1fr}.dpx-nav{order:3;width:100%;justify-content:space-between}.dpx-nav button{padding:8px 10px}}
`;
  document.head.insertAdjacentHTML('beforeend', '<style id="dp-css">' + css + '</style>');
  const E = v => esc(v);
  const hash = t => { let h = 0; for (const c of String(t)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
  /* capa desenhada para pacotes sem imagem: cores estáveis pelo nome */
  function art(name, hue) {
    const h = hue === undefined ? hash(name) % 360 : hue, ini = String(name).trim().split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase();
    return `<span class="dpx-art" style="background:linear-gradient(135deg,hsl(${h} 58% 38%),hsl(${(h + 48) % 360} 62% 17%))"><svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" fill="none" stroke="#fff" stroke-width="1.2"><path d="M80 0V90M0 22H24V68H0M160 22H136V68H160"/><circle cx="80" cy="45" r="21"/></svg><span translate="no">${E(ini)}</span></span>`;
  }
  const acc = () => `<button type="button" class="dpx-ic" data-dpc="account" aria-label="${E(T('Minha conta'))}">${(typeof DPC === 'object' && DPC.accountIcon()) || ico('crown', 20)}</button>`;
  /* active: aba marcada (home, explore, mine, create); null = tela interna, sem abas */
  function shell(active, title, back, body) {
    const r = $('#dp-root');
    r.onchange = null; r.dataset.view = active || '';
    r.style.padding = '0 max(2px, env(safe-area-inset-right)) 24px max(2px, env(safe-area-inset-left))';
    const tab = (k, attr, label) => `<button type="button" ${attr} aria-current="${active === k}">${E(T(label))}</button>`;
    const nav = active ? `<nav class="dpx-nav">${tab('home', 'data-dp="home"', 'Início')}${tab('explore', 'data-dpc="explore"', 'Explorar')}${tab('mine', 'data-dp="mine"', 'Meus')}${tab('create', 'data-dp="create"', 'Criar')}</nav>${acc()}` : '';
    r.innerHTML = `<div class="dpx-top"><button type="button" class="dpx-ic" ${back} aria-label="${E(T('Voltar'))}">${ico('back', 20)}</button><h2>${E(title)}</h2>${nav}</div>${body}<input type="file" id="dp-file" accept=".zip,application/zip" hidden>`;
  }
  const top = () => { document.querySelector('#s-dp').scrollTop = 0; };
  return { art, shell, top };
})();
