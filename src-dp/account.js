/* ---------- CONTA E PERFIL: entrar e criar conta só com nome e senha, perfil público ---------- */
const DPA_MAKE = ctx => {
  const E = v => esc(v), S = ctx.store;
  const css = `
.dpa{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr);gap:16px;align-items:stretch;max-width:860px;margin:0 auto;animation:dpa-in .28s ease-out}
.dpa.one{grid-template-columns:1fr;max-width:520px}
.dpa.one.wide{max-width:700px}
.dpa-two{align-items:start}
@keyframes dpa-in{from{opacity:0;transform:translateY(10px)}}
@keyframes dpa-float{50%{transform:translateY(-6px)}}
@keyframes dpa-pop{0%{transform:scale(.4);opacity:0}70%{transform:scale(1.08)}100%{transform:scale(1)}}
@keyframes dpa-spin{to{transform:rotate(360deg)}}
.dpa-side{border-radius:22px;border:1px solid var(--line2);background:radial-gradient(120% 90% at 20% 0%,#1f7a45 0%,#0f3a24 55%,#0a1f14 100%);padding:22px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;gap:10px;color:#fff;position:relative;overflow:hidden}
.dpa-side>svg.f{position:absolute;inset:0;width:100%;height:100%;opacity:.13}
.dpa-side>*:not(svg.f){position:relative}
.dpa-side h3{margin:0;font:900 30px/1 'Big Shoulders Display',sans-serif;text-transform:uppercase}
.dpa-side p{margin:0;font-size:13.5px;color:#d7eade}
.dpa-ball{width:78px;height:78px;border-radius:50%;background:var(--acc);color:var(--acc-ink);display:grid;place-items:center;animation:dpa-float 3.2s ease-in-out infinite}
.dpa-box{background:var(--panel);border:1px solid var(--line);border-radius:22px;padding:18px;display:flex;flex-direction:column;gap:10px;min-width:0}
.dpa-box h3{margin:0;font:900 26px/1.05 'Big Shoulders Display',sans-serif;text-transform:uppercase}
.dpa-f{display:flex;flex-direction:column;gap:4px;min-width:0}
.dpa-f>span{font-size:12px;font-weight:700;color:var(--mut)}
.dpa-in{display:flex;align-items:center;gap:8px;background:var(--panel2);border:1.5px solid var(--line2);border-radius:14px;padding:0 6px 0 12px;min-height:48px;color:var(--mut);transition:border-color .2s}
.dpa-in:focus-within{border-color:var(--acc);color:var(--acc)}
#dp-root .dpa-in input{flex:1;min-width:0;border:0;outline:0;background:none;color:var(--fg);font:600 16px 'Hanken Grotesk',sans-serif;padding:10px 0}
.dpa-eye{border:0;background:none;color:var(--mut);width:40px;height:40px;cursor:pointer;display:grid;place-items:center;flex:none}
.dpa-hint{font-size:12px;color:var(--mut);min-height:15px}
.dpa-hint.ok{color:var(--good)}.dpa-hint.no{color:var(--bad)}
.dpa-two{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.dpa-chk{display:flex;align-items:center;gap:8px;font-size:13px;color:var(--mut);cursor:pointer}
.dpa-chk input{width:20px;height:20px;accent-color:var(--acc);flex:none}
.dpa-go{border:0;border-radius:14px;background:var(--acc);color:var(--acc-ink);font:900 19px 'Big Shoulders Display',sans-serif;text-transform:uppercase;letter-spacing:.03em;min-height:50px;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:10px;transition:transform .12s}
.dpa-go:active{transform:scale(.98)}
.dpa-go[disabled]{opacity:.65}
.dpa-go[disabled]::after{content:'';width:18px;height:18px;border-radius:50%;border:3px solid currentColor;border-right-color:transparent;animation:dpa-spin .7s linear infinite}
.dpa-alt{border:1.5px solid var(--line2);border-radius:14px;background:transparent;color:var(--fg);font:700 14px 'Hanken Grotesk',sans-serif;min-height:46px;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;padding:0 14px}
.dpa-alt[disabled]{opacity:.5}
.dpa-link{border:0;background:none;color:var(--acc);font:700 13.5px 'Hanken Grotesk',sans-serif;cursor:pointer;padding:6px 0}
.dpa-row{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}
.dpa-msg{border-radius:12px;padding:10px 12px;font-size:13.5px;font-weight:600;background:rgba(240,98,98,.14);border:1px solid var(--bad)}
.dpa-msg.ok{background:rgba(76,195,138,.14);border-color:var(--good)}
.dpa-msg:empty{display:none}
.dpa-center{align-items:center;text-align:center}
.dpa-mail{width:84px;height:84px;border-radius:26px;background:var(--panel2);color:var(--acc);display:grid;place-items:center;animation:dpa-float 3s ease-in-out infinite}
.dpa-ok{width:96px;height:96px;border-radius:50%;background:var(--good);color:#06210f;display:grid;place-items:center;animation:dpa-pop .5s ease-out}
.dpa-steps{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;font-size:13px;color:var(--mut)}
.dpa-steps i{font-style:normal;background:var(--panel2);border-radius:999px;padding:6px 12px}
.dpa-av{display:inline-block;border-radius:50%;overflow:hidden;flex:none;width:22px;height:22px;vertical-align:middle}
.dpa-av svg{display:block;width:100%;height:100%}
.dpa-av.big{width:34px;height:34px}
.dpx-w>.dpx-by,.dpx-by{display:inline-flex;align-items:center;gap:7px;border:0;background:none;color:var(--mut);font:700 13px 'Hanken Grotesk',sans-serif;cursor:pointer;padding:6px 0;min-width:0;max-width:100%}
.dpx-w>.dpx-card{border-bottom:0;border-radius:18px 18px 0 0}
.dpx-w>.dpx-card+.dpx-by{background:var(--panel);border:1px solid var(--line);border-top:0;border-radius:0 0 18px 18px;padding:0 12px 10px;justify-content:flex-start}
.dpx-by b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dpx-hero .dpx-by{color:#fff;padding:0}
.dpa-head{display:flex;align-items:center;gap:16px;flex-wrap:wrap;border-radius:22px;padding:18px;background:radial-gradient(120% 140% at 0% 0%,#1f7a45,#0d2a1b 70%);color:#fff;animation:dpa-in .28s ease-out}
.dpa-head .dpa-av{width:84px;height:84px;border:3px solid var(--acc)}
.dpa-head h3{margin:0;font:900 34px/1 'Big Shoulders Display',sans-serif}
.dpa-head small{display:block;color:#cfe6d8;margin-top:4px}
.dpa-pick{display:grid;grid-template-columns:repeat(6,1fr);gap:10px;margin:10px 0}
.dpa-pick button{border:3px solid transparent;border-radius:50%;background:none;padding:0;cursor:pointer;aspect-ratio:1}
.dpa-pick button[aria-pressed=true]{border-color:var(--acc)}
.dpa-pick .dpa-av{width:100%;height:100%}
.dpa-pick.row12{grid-template-columns:repeat(12,1fr);gap:4px;margin:0}
.dpa-set{display:flex;gap:10px;flex-wrap:wrap}
@media (max-width:760px),(max-width:860px) and (orientation:portrait){.dpa{grid-template-columns:1fr}.dpa-side{display:none}.dpa-two:not(.dpa-keep){grid-template-columns:1fr}.dpa-pick{grid-template-columns:repeat(4,1fr)}.dpa-pick.row12{grid-template-columns:repeat(6,1fr)}}
.dpa-del .dpa-in input{flex:1;width:100%;min-width:0;background:transparent;border:0;outline:0;color:inherit;font:inherit}.dpa-del .row{margin-top:12px}.dpa-dob{display:grid;grid-template-columns:1fr 1fr 1.5fr;gap:8px;margin:6px 0}.dpa-del .dpa-msg:empty{display:none}
@media (max-height:500px){.dpa-box{padding:12px 14px;gap:7px}.dpa-box[data-act=login]>h3,.dpa-box[data-act=signup]>h3{display:none}.dpa-mail{width:54px;height:54px;border-radius:18px}.dpa-mail svg{width:30px;height:30px}.dpa-ok{width:70px;height:70px}.dpa-in{min-height:42px}.dpa-go{min-height:44px}.dpa-side h3{font-size:25px}.dpa-ball{width:62px;height:62px}.dpa-head{padding:12px}.dpa-head .dpa-av{width:60px;height:60px}}
@media (prefers-reduced-motion:reduce){.dpa,.dpa-ball,.dpa-mail,.dpa-ok,.dpa-head{animation:none}}
`;
  document.head.insertAdjacentHTML('beforeend', '<style id="dpa-css">' + css + '</style>');

  /* ---- ícones e avatares (desenhos próprios) ---- */
  const P = {
    mail: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 20c1.500-4 5-5 8-5s6.500 1 8 5"/>',
    eye: '<path d="M2 12s3.500-6.500 10-6.500S22 12 22 12s-3.500 6.500-10 6.500S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    off: '<path d="M3 3l18 18M10 6c.600-.200 1.300-.300 2-.300 6.500 0 10 6.300 10 6.300s-1 1.900-3 3.600M7 7.600C3.800 9.300 2 12 2 12s3.500 6.500 10 6.500c1.600 0 3-.400 4.200-1"/>',
    check: '<path d="m5 13 4 4L19 7"/>'
  };
  const icon = (n, s) => `<svg width="${s || 20}" height="${s || 20}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;
  const ART = [
    '<circle cx="24" cy="24" r="12"/><path d="m24 18 6 4-2 7h-8l-2-7z" fill="#111"/>',
    '<path d="M14 13h9l3 9 10 5c2 1 2 6-1 6H14z"/><path d="M17 37v2M25 37v2M32 37v2" stroke="#fff" stroke-width="3"/>',
    '<path d="M16 38V24l-4-6c-1-3 2-4 4-2l3 4V12c0-3 4-3 4 0v-2c0-3 4-3 4 0v2c0-3 4-3 4 0v4c0-3 4-3 4 0v14l-3 8z"/>',
    '<path d="M15 12h18v8c0 6-4 9-7 10v5h6v3H16v-3h6v-5c-3-1-7-4-7-10z"/><path d="M15 15h-4c0 6 2 8 5 8M33 15h4c0 6-2 8-5 8" stroke="#fff" stroke-width="2.500" fill="none"/>',
    '<circle cx="21" cy="28" r="10"/><path d="M21 18h18v7h-9z"/><circle cx="21" cy="28" r="3.500" fill="#111"/>',
    '<path d="m18 11-9 6 4 7 4-2v16h14V22l4 2 4-7-9-6c-2 4-10 4-12 0z"/>',
    '<path d="M9 36V14h30v22" fill="none" stroke="#fff" stroke-width="3"/><path d="M17 14v18M24 14v18M31 14v18M9 22h30M9 29h30" stroke="#fff" stroke-width="1.400"/>',
    '<path d="M14 9v30M14 11h22l-6 7 6 7H14" stroke="#fff" stroke-width="2.500"/>',
    '<path d="m24 9 4.500 10 11 1-8.500 7.500 2.500 11L24 33l-9.500 5.500 2.500-11L8.500 20l11-1z"/>',
    '<path d="M27 8 13 27h9l-2 13 15-20h-9z"/>',
    '<path d="m10 17 8 8 6-13 6 13 8-8-3 19H13z"/>',
    '<path d="M24 9 37 14v10c0 8-6 13-13 16-7-3-13-8-13-16V14z"/><path d="m24 17 2 5h5l-4 3 1.500 6-4.500-3-4.500 3 1.500-6-4-3h5z" fill="#111"/>'
  ];
  const HUES = [145, 210, 0, 42, 275, 190, 100, 330, 25, 230, 310, 165];
  const avatar = i => { const n = Number.isInteger(i) && i >= 0 && i < 12 ? i : 0; return `<svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" fill="hsl(${HUES[n]} 55% 34%)"/><g fill="#fff">${ART[n]}</g></svg>`; };

  /* ---- nome de jogador: as mesmas regras do servidor ---- */
  const norm = v => String(v).toLowerCase().replace(/0/g, 'o').replace(/1/g, 'i').replace(/3/g, 'e').replace(/4/g, 'a').replace(/5/g, 's').replace(/_/g, '');
  function nickError(n) {
    if (!/^[A-Za-z0-9_]{3,20}$/.test(n)) return 'Use de 3 a 20 letras, números ou _ (sem espaços).';
    const x = norm(n);
    if (/(rodix|admin|moderad|suporte|support|oficial|official|equipe|staff|system|sistema)/.test(x)) return 'Esse nome é reservado. Escolha outro.';
    if (/(porra|caralho|buceta|boceta|xoxota|piroca|punheta|arrombad|putaria|nazi|hitler|estupr|pedofil|porn|xvideos|fuck|shit|nigg|viado|cuzao|vagabund|merda)/.test(x) || /^(puta|puto|cu|mod|root|fdp)$/.test(x)) return 'Esse nome não é permitido.';
    return null;
  }
  const ERR = [['EMAIL_EXISTS', 'Esse nome já está em uso.'], ['INVALID_LOGIN', 'Nome ou senha incorretos.'], ['INVALID_PASSWORD', 'Nome ou senha incorretos.'], ['EMAIL_NOT_FOUND', 'Nome ou senha incorretos.'], ['INVALID_EMAIL', 'Nome ou senha incorretos.'],
    ['WEAK_PASSWORD', 'A senha precisa ter pelo menos 6 caracteres.'], ['TOO_MANY', 'Muitas tentativas. Espere um pouco e tente de novo.'], ['USER_DISABLED', 'Esta conta foi desativada.'],
    ['CREDENTIAL_TOO_OLD', 'Por segurança, saia da conta, entre de novo e repita.'], ['TOKEN_EXPIRED', 'Por segurança, saia da conta, entre de novo e repita.'], ['OFFLINE', 'Sem internet. Confira sua conexão e tente de novo.'],
    ['image-bad', 'Uma imagem deste pacote parece imprópria e foi bloqueada.'], ['img-model', 'Não foi possível conferir as imagens agora. Tente de novo.'], ['moderation', 'Este pacote tem um texto não permitido e foi bloqueado.']];
  const friendly = e => { const m = String((e && e.message) || e), x = ERR.find(q => m.includes(q[0])); return x ? x[1] : 'Não deu certo agora. Tente de novo em instantes.'; };
  /* o Firebase pede um e-mail: usamos um endereço interno que não existe (.invalid é reservado, ninguém consegue registrar) */
  const DOMAIN = '@jogador.rodix.invalid';
  const login_id = v => v.includes('@') ? v : v.toLowerCase() + DOMAIN; /* com @ é conta antiga, criada com e-mail */
  const internal = u => String(u.email || '').endsWith(DOMAIN);

  /* ---- perfis públicos (nome, avatar e data; nunca o e-mail) ---- */
  const cache = S.get('rodix-dpa-prof', {}), fetched = {};
  const keep = (uid, p) => { cache[uid] = { nick: p.nick, av: p.av, at: p.at }; S.set('rodix-dpa-prof', cache); };
  const av = (uid, cls) => `<span class="dpa-av ${cls || ''}" data-av="${E(uid)}">${avatar((cache[uid] || {}).av)}</span>`;
  const nickOf = (uid, fallback) => (cache[uid] || {}).nick || fallback || '';
  const by = p => `<button type="button" class="dpx-by" data-dpa="profile" data-k="${E(p.uid)}">${av(p.uid)}<b translate="no" data-nick="${E(p.uid)}">${E(nickOf(p.uid, p.nick))}</b></button>`;
  function paintProfiles(uid) {
    const p = cache[uid]; if (!p) return;
    document.querySelectorAll('#dp-root [data-av]').forEach(el => { if (el.dataset.av === uid) el.innerHTML = avatar(p.av); });
    document.querySelectorAll('#dp-root [data-nick]').forEach(el => { if (el.dataset.nick === uid) el.textContent = p.nick; });
  }
  async function profile(uid) {
    if (!fetched[uid]) fetched[uid] = ctx.get('dp/users/' + encodeURIComponent(uid)).then(p => { if (p && /^[A-Za-z0-9_]{3,20}$/.test(p.nick)) keep(uid, p); else { delete cache[uid]; delete fetched[uid]; } }).catch(() => { delete fetched[uid]; });
    await fetched[uid]; paintProfiles(uid); return cache[uid];
  }
  const fill = () => [...new Set([...document.querySelectorAll('#dp-root [data-av]')].map(el => el.dataset.av))].forEach(profile);

  /* ---- telas ---- */
  let then = null, screen = '', busy = false, timer = 0, asked = false;
  const U = () => ctx.user();
  const btn = (a, label, cls, extra) => `<button type="button" class="${cls}" data-dpa="${a}" ${extra || ''}>${E(T(label))}</button>`;
  const go = label => `<button type="submit" class="dpa-go">${E(T(label))}</button>`;
  const field = (id, label, ic, attrs, eye) => `<label class="dpa-f"><span>${E(T(label))}</span><span class="dpa-in">${icon(ic)}<input id="${id}" ${attrs}>${eye ? `<button type="button" class="dpa-eye" data-dpa="eye" data-k="${id}" aria-label="${E(T('Mostrar senha'))}">${icon('eye')}</button>` : ''}</span></label>`;
  const check = (id, label, on) => `<label class="dpa-chk"><input type="checkbox" id="${id}" ${on ? 'checked' : ''}><span>${E(T(label))}</span></label>`;
  const side = (title, text) => `<div class="dpa-side"><svg class="f" viewBox="0 0 160 200" preserveAspectRatio="xMidYMid slice" fill="none" stroke="#fff" stroke-width="1.500"><path d="M0 100H160M40 0V30H120V0M40 200V170H120V200"/><circle cx="80" cy="100" r="34"/></svg><span class="dpa-ball">${ico('ball', 40)}</span><h3>${E(T(title))}</h3><p>${E(T(text))}</p></div>`;
  function show_(name, title, body, sideText) {
    screen = name; clearInterval(timer);
    ctx.page(T(title), sideText ? `<div class="dpa">${side(sideText[0], sideText[1])}${body}</div>` : `<div class="dpa one${name === 'signup' ? ' wide' : ''}">${body}</div>`);
    const f = $('#dp-root form'); if (f) f.onsubmit = ev => { ev.preventDefault(); run(f.dataset.act); };
  }
  const say = (text, ok) => { const m = $('#dpa-msg'); if (!m) return ctx.info(text); m.className = 'dpa-msg' + (ok ? ' ok' : ''); m.textContent = T(text); if (m.scrollIntoView) m.scrollIntoView({ block: 'nearest' }); };
  const msg = '<div class="dpa-msg" id="dpa-msg" role="alert"></div>';
  const guest = () => btn('guest', 'Continuar como visitante', 'dpa-link');
  const WELCOME = ['Seu time, sua comunidade', 'Publique DataPacks, avalie e guarde seus favoritos.'];

  const pickRow = () => `<div class="dpa-f"><span>${E(T('Avatar (opcional)'))}</span><div class="dpa-pick row12">${ART.map((x, i) => `<button type="button" data-dpa="pick" data-k="${i}" aria-pressed="false" aria-label="${i + 1}"><span class="dpa-av">${avatar(i)}</span></button>`).join('')}</div></div>`;
  const pwd = (id, label, ac) => field(id, label, 'lock', `type="password" autocomplete="${ac}" maxlength="64"`, true);
  const nickAttrs = v => `type="text" autocomplete="username" maxlength="80" spellcheck="false" autocapitalize="off" value="${E(v || '')}"`;
  function login(name) {
    show_('login', 'Entrar', `<form class="dpa-box" data-act="login" novalidate><h3>${E(T('Bem-vindo de volta!'))}</h3>${field('dpa-nick', 'Nome de usuário', 'user', nickAttrs(name || S.get('rodix-dpa-login', '')))}${pwd('dpa-pass', 'Senha', 'current-password')}${check('dpa-remember', 'Permanecer conectado', true)}${msg}${go('Entrar')}<div class="dpa-two dpa-keep">${btn('signup', 'Criar conta', 'dpa-alt')}${btn('guest', 'Continuar como visitante', 'dpa-alt')}</div></form>`, WELCOME);
  }
  let chosen = null;
  function signup(name) {
    chosen = null;
    show_('signup', 'Criar conta', `<form class="dpa-box" data-act="signup" novalidate><h3>${E(T('Crie seu jogador'))}</h3><div class="dpa-f">${field('dpa-nick', 'Nome de usuário', 'user', nickAttrs(name).replace('maxlength="80"', 'maxlength="20"'))}<div class="dpa-hint" id="dpa-nickhint">${E(T('Aparece para todos nos seus pacotes.'))}</div></div><div class="dpa-two">${pwd('dpa-pass', 'Senha', 'new-password')}${pwd('dpa-pass2', 'Confirmar senha', 'new-password')}</div><div class="dpa-hint">${E(T('Anote sua senha: sem e-mail, não dá para recuperar.'))}</div>${pickRow()}${check('dpa-terms', 'Aceito as regras e a privacidade da comunidade.')}<div class="dpa-row">${check('dpa-remember', 'Permanecer conectado', true)}${btn('rules', 'Ler as regras', 'dpa-link')}</div>${msg}${go('Criar conta')}<div class="dpa-row">${btn('login', 'Já tenho conta', 'dpa-link')}${guest()}</div></form>`);
    watchNick();
  }
  function passwordScreen() {
    show_('password', 'Trocar senha', `<form class="dpa-box" data-act="password" novalidate><h3>${E(T('Trocar senha'))}</h3>${pwd('dpa-old', 'Senha atual', 'current-password')}<div class="dpa-two">${pwd('dpa-pass', 'Nova senha', 'new-password')}${pwd('dpa-pass2', 'Confirmar senha', 'new-password')}</div>${msg}${go('Salvar')}${btn('profile', 'Cancelar', 'dpa-link', `data-k="${E(U().uid)}"`)}</form>`);
  }
  function watchNick() {
    const i = $('#dpa-nick'), h = $('#dpa-nickhint'); let t = 0;
    i.oninput = () => {
      clearTimeout(t); const n = i.value.trim(), bad = n && nickError(n);
      h.className = 'dpa-hint' + (bad ? ' no' : ''); h.textContent = T(bad || 'Aparece para todos nos seus pacotes.');
      if (!n || bad) return;
      t = setTimeout(async () => { try { const who = await ctx.get('dp/names/' + n.toLowerCase()); if (i.value.trim() !== n || !h.isConnected) return; const free = !who || (U() && who === U().uid); h.className = 'dpa-hint ' + (free ? 'ok' : 'no'); h.textContent = T(free ? '✓ Nome disponível' : 'Esse nome já está em uso.'); } catch (e) { } }, 450);
    };
  }
  function recover() {
    const v = ($('#dpa-email') || {}).value || '';
    show_('recover', 'Recuperar senha', `<form class="dpa-box dpa-center" data-act="send-reset" novalidate><span class="dpa-mail">${icon('lock', 40)}</span><h3>${E(T('Esqueceu a senha?'))}</h3><p class="mut" style="margin:0">${E(T('Mandamos um link para você criar outra.'))}</p><div style="width:100%;text-align:left">${field('dpa-email', 'E-mail', 'mail', `type="email" autocomplete="email" maxlength="80" value="${E(v)}"`)}</div>${msg}${go('Enviar link')}${btn('login', 'Voltar para Entrar', 'dpa-link')}</form>`);
  }
  function nickScreen(error) {
    asked = true;
    show_('nick', 'Seu nome de jogador', `<form class="dpa-box dpa-center" data-act="claim" novalidate><span class="dpa-mail">${icon('user', 40)}</span><h3>${E(T('Como quer ser chamado?'))}</h3><p class="mut" style="margin:0">${E(T('Escolha com calma: o nome não pode ser trocado depois.'))}</p><div style="width:100%;text-align:left">${field('dpa-nick', 'Nome de usuário', 'user', 'type="text" maxlength="20" spellcheck="false" autocapitalize="off"')}<div class="dpa-hint" id="dpa-nickhint"></div></div>${msg}${go('Salvar nome')}${btn('guest', 'Agora não', 'dpa-link')}</form>`);
    watchNick(); if (error) say(error);
  }
  /* ---- ações ---- */
  async function session(j, remember, typed) {
    const u = { uid: j.localId, rt: j.refreshToken, email: j.email, remember: !!remember };
    ctx.setUser(u, j.idToken); S.set('rodix-dpa-login', remember ? typed : null);
    try { const look = await ctx.post('lookup', { idToken: j.idToken }); u.created = +(look.users || [])[0].createdAt || 0; } catch (e) { u.created = 0; }
    ctx.save(); return u;
  }
  async function loadMe() {
    const u = U(); if (!u) return;
    const p = await ctx.get('dp/users/' + u.uid);
    u.nick = p && p.nick ? p.nick : ''; if (p && p.nick) { u.av = p.av; u.at = p.at; keep(u.uid, p); } ctx.save();
  }
  async function claim(nick, pick) {
    const u = U(), who = await ctx.get('dp/names/' + nick.toLowerCase());
    if (who && who !== u.uid) throw new Error('NAME_TAKEN');
    const n = Number.isInteger(pick) ? pick : Math.floor(Math.random() * 12), at = { '.sv': 'timestamp' }; /* o servidor marca a data: é ela que libera as denúncias */
    try { await ctx.patch({ ['dp/names/' + nick.toLowerCase()]: u.uid, ['dp/users/' + u.uid]: { nick, av: n, at } }, await ctx.token()); }
    catch (e) { if (!/denied|401/i.test(e.message)) throw e; throw new Error((await ctx.get('dp/names/' + nick.toLowerCase())) ? 'NAME_TAKEN' : 'NAME_REFUSED'); }
    u.nick = nick; u.av = n; u.at = Date.now(); keep(u.uid, u); ctx.save();
  }
  const nickMsg = e => e.message === 'NAME_TAKEN' ? 'Esse nome já está em uso.' : e.message === 'NAME_REFUSED' ? 'Não foi possível guardar esse nome agora. Tente outro ou volte mais tarde.' : friendly(e);
  const finish = () => { const f = then; then = null; if (f) return f(); return me(); };
  /* depois de entrar: conta antiga (ou cadastro interrompido) ainda sem nome */
  async function next() {
    const u = U(); if (!u) return login();
    if (!u.nick && internal(u)) { const own = u.email.split('@')[0]; try { await claim(own); } catch (e) { console.warn(e); } }
    if (!u.nick) return nickScreen();
    ctx.syncNick(); toast(T('Olá') + ', ' + u.nick + '!'); return finish();
  }
  const ACT = {
    async login() {
      if (!allowed()) return gate();
      const typed = $('#dpa-nick').value.trim(), pass = $('#dpa-pass').value, rem = $('#dpa-remember').checked;
      if (!typed) return say('Digite seu nome de usuário.');
      if (!pass) return say('Digite sua senha.');
      const j = await ctx.post('signInWithPassword', { email: login_id(typed), password: pass, returnSecureToken: true });
      await session(j, rem, typed); try { await loadMe(); } catch (e) { } await ctx.sync(); await next();
    },
    async signup() {
      if (!allowed()) return gate();
      const nick = $('#dpa-nick').value.trim(), pass = $('#dpa-pass').value, rem = $('#dpa-remember').checked;
      const bad = nickError(nick); if (bad) return say(bad);
      if (pass.length < 6) return say('A senha precisa ter pelo menos 6 caracteres.');
      if (pass !== $('#dpa-pass2').value) return say('As senhas não são iguais.');
      if (!$('#dpa-terms').checked) return say('Marque que você aceita as regras para criar a conta.');
      if (await ctx.get('dp/names/' + nick.toLowerCase())) return say('Esse nome já está em uso.');
      const j = await ctx.post('signUp', { email: login_id(nick), password: pass, returnSecureToken: true });
      await session(j, rem, nick);
      try { await claim(nick, chosen); }
      catch (e) { try { await ctx.post('delete', { idToken: j.idToken }); } catch (x) { console.warn(x); } ctx.logout(); return say(nickMsg(e)); } /* não deixa conta pela metade */
      await ctx.sync(); await next();
    },
    async claim() {
      const nick = $('#dpa-nick').value.trim(), bad = nickError(nick); if (bad) return say(bad);
      try { await claim(nick); } catch (e) { return say(nickMsg(e)); }
      next();
    },
    async password() {
      const u = U(), old = $('#dpa-old').value, pass = $('#dpa-pass').value;
      if (!old) return say('Digite sua senha.');
      if (pass.length < 6) return say('A senha precisa ter pelo menos 6 caracteres.');
      if (pass !== $('#dpa-pass2').value) return say('As senhas não são iguais.');
      let j; try { j = await ctx.post('signInWithPassword', { email: u.email, password: old, returnSecureToken: true }); }
      catch (e) { if (/INVALID/.test(e.message)) return say('Senha atual incorreta.'); throw e; }
      const n = await ctx.post('update', { idToken: j.idToken, password: pass, returnSecureToken: true });
      u.rt = n.refreshToken || j.refreshToken; ctx.setUser(u, n.idToken || j.idToken);
      await me(); ctx.info('Senha trocada.');
    }
  };
  async function run(a, el) {
    if (busy || !ACT[a]) return; busy = true;
    const b = el && el.tagName === 'BUTTON' ? el : $('#dp-root .dpa-go'); if (b) b.disabled = true;
    try { await ACT[a](); } catch (e) { console.warn(e); say(friendly(e)); }
    finally { busy = false; if (b && b.isConnected) b.disabled = false; }
  }

  /* ---- proteção de crianças (o jogo é para todas as idades) ----
     tela de idade neutra; menor de 13 precisa de um adulto; aviso de segurança; controle dos responsáveis.
     A data nunca é guardada nem enviada: fica só o resultado, no aparelho. */
  const safe = () => S.get('rodix-dpa-safe', {});
  const setSafe = o => S.set('rodix-dpa-safe', Object.assign(safe(), o));
  const allowed = () => { const s = safe(); return !!s.ok && !!s.tip && !s.off; };
  let after = null, ageMode = '';
  const AGE = { first: ['Antes de continuar', 'Qual é a sua data de nascimento?'], adult: ['Chame um adulto', 'Para usar a conta e publicar, um adulto responsável precisa informar a própria data de nascimento e autorizar.'], parents: ['Controle dos pais', 'Só para adultos responsáveis. Informe a sua data de nascimento.'] };
  const num = (id, label, max) => `<label class="dpa-f"><span>${E(T(label))}</span><span class="dpa-in"><input id="${id}" type="text" inputmode="numeric" maxlength="${max}" autocomplete="off"></span></label>`;
  function ageBox(mode) {
    ageMode = mode;
    modal(`<h2>${E(T(AGE[mode][0]))}</h2><p>${E(T(AGE[mode][1]))}</p><form class="dpa-del" novalidate><div class="dpa-dob">${num('dpa-d', 'Dia', 2)}${num('dpa-m', 'Mês', 2)}${num('dpa-y', 'Ano', 4)}</div>${mode === 'adult' ? check('dpa-consent', 'Sou o responsável e autorizo.') : ''}<div class="dpa-msg" id="dpa-agemsg" role="alert"></div><div class="row" style="gap:8px">${btn('close', 'Cancelar', 'btn')}<button type="submit" class="btn pri" data-dpa="age-ok">${E(T('Continuar'))}</button></div></form>`);
  }
  function years() {
    const d = +$('#dpa-d').value, m = +$('#dpa-m').value, y = +$('#dpa-y').value, t = new Date(), x = new Date(y, m - 1, d);
    if (!(y > 1900) || x.getFullYear() !== y || x.getMonth() !== m - 1 || x.getDate() !== d || x > t) return null;
    return t.getFullYear() - y - (t.getMonth() < m - 1 || (t.getMonth() === m - 1 && t.getDate() < d) ? 1 : 0);
  }
  function parentsBox() {
    const off = !!safe().off;
    modal(`<h2>${E(T('Controle dos pais'))}</h2><p>${E(T(off ? 'A comunidade está desligada neste aparelho.' : 'A comunidade está ligada neste aparelho.'))}</p><div class="row" style="gap:8px;flex-wrap:wrap">${btn('social', off ? 'Ligar a comunidade' : 'Desligar a comunidade', 'btn pri')}${btn('unblock', 'Desbloquear jogadores', 'btn')}${btn('close', 'Fechar', 'btn')}</div>`);
  }
  function tipBox() {
    modal(`<h2>${E(T('Fique seguro na internet'))}</h2><p>${E(T('Nunca publique seu nome verdadeiro, endereço, escola, telefone, senhas ou fotos suas. Pessoas na internet podem não ser quem dizem. Se algo incomodar, denuncie, bloqueie e conte a um adulto.'))}</p><div class="row" style="gap:8px">${btn('close', 'Cancelar', 'btn')}${btn('tip-ok', 'Entendi', 'btn pri')}</div>`);
  }
  function gate(f) {
    after = f; const s = safe();
    if (s.off) return modal(`<h2>${E(T('Comunidade desligada'))}</h2><p>${E(T('Um responsável desligou a comunidade neste aparelho.'))}</p><div class="row" style="gap:8px">${btn('parents', 'Controle dos pais', 'btn')}${btn('close', 'Fechar', 'btn pri')}</div>`);
    if (!s.ok) return ageBox(s.child ? 'adult' : 'first');
    if (!s.tip) return tipBox();
    after = null; closeModal(); return f && f();
  }
  function ageOk() {
    const n = years(), say_ = t => { $('#dpa-agemsg').textContent = T(t); };
    if (n === null) return say_('Data inválida.');
    if (ageMode === 'first') { if (n >= 13) setSafe({ ok: 1 }); else { setSafe({ child: 1 }); return ageBox('adult'); } return gate(after); }
    if (n < 18) return say_('Só um adulto responsável pode continuar.');
    if (ageMode === 'parents') return parentsBox();
    if (!$('#dpa-consent').checked) return say_('Marque a autorização.');
    setSafe({ ok: 1 }); return gate(after);
  }

  /* ---- excluir conta: só pede a senha atual ---- */
  const DELWARN = 'Esta ação é permanente. Sua conta, seu perfil, suas publicações e seus favoritos serão apagados e não poderão ser recuperados.';
  let removing = false;
  async function remove_(b) {
    if (removing) return; const u = U(), i = $('#dpa-delpw'), m = $('#dpa-delmsg'); if (!u || !i) return;
    const tell = t => { m.textContent = T(t); };
    if (!i.value) return tell('Digite sua senha.');
    removing = true; b.disabled = true; tell('');
    try {
      let j; try { j = await ctx.post('signInWithPassword', { email: u.email, password: i.value, returnSecureToken: true }); }
      catch (e) { if (/INVALID/.test(e.message)) return tell('Senha atual incorreta.'); throw e; }
      u.rt = j.refreshToken || u.rt; ctx.setUser(u, j.idToken);
      await ctx.remove(); delete cache[u.uid]; closeModal(); back(); ctx.info('Conta e publicações excluídas.');
    } catch (e) { console.warn(e); tell(friendly(e)); }
    finally { removing = false; if (b.isConnected) b.disabled = false; }
  }

  /* ---- perfil (próprio e público) ---- */
  let viewing = null;
  async function showProfile(uid) {
    const u = U(), own = !!u && u.uid === uid; viewing = uid; screen = 'profile';
    ctx.page(T(own ? 'Meu perfil' : 'Perfil do jogador'), `<p class="mut">${E(T('Carregando…'))}</p>`);
    try { await ctx.load(); } catch (e) { }
    const p = (await profile(uid)) || {}; if (viewing !== uid || screen !== 'profile') return;
    const list = ctx.packsOf(uid), dl = list.reduce((s, x) => s + (+x.dl || 0), 0), rn = list.reduce((s, x) => s + (+x.rn || 0), 0), rs = list.reduce((s, x) => s + (+x.rsum || 0), 0);
    const name = p.nick || (list[0] || {}).nick || T('Jogador');
    const since = p.at ? T('Na comunidade desde') + ' ' + new Date(p.at).toLocaleDateString(undefined, { month: 'long', year: 'numeric' }) : '';
    const stat = (v, l) => `<div><b>${E(v)}</b><small>${E(T(l))}</small></div>`;
    ctx.page(T(own ? 'Meu perfil' : 'Perfil do jogador'), `<div class="dpa-head">${own && u.nick ? `<button type="button" class="dpx-by" style="padding:0" data-dpa="avatar" aria-label="${E(T('Trocar avatar'))}">${av(uid)}</button>` : av(uid)}<div style="min-width:0"><h3 translate="no">${E(name)}</h3><small>${E(since)}</small>${own && u.nick ? `<button type="button" class="dpa-link" data-dpa="avatar">${E(T('Trocar avatar'))}</button>` : ''}</div></div>`
      + (own && !u.nick ? `<div class="dpx-upd" style="margin-top:12px"><b>${E(T('Falta escolher seu nome de jogador.'))}</b>${btn('nickname', 'Escolher nome', 'dpx-b pri')}</div>` : '')
      + `<div class="dpx-stats" style="grid-template-columns:repeat(3,minmax(0,1fr))">${stat(list.length, 'DataPacks publicados')}${stat(dl, 'downloads recebidos')}${stat(rn ? (rs / rn).toFixed(1) + ' ★' : '–', 'média das avaliações')}</div>`
      + `<div class="dpx-h"><b>${E(T('Publicações'))}</b></div>` + (list.length ? `<div class="dpx-grid">${list.map(x => ctx.card(x)).join('')}</div>` : `<div class="dpx-empty"><span>${E(T('Nenhuma publicação ainda.'))}</span></div>`)
      + (own ? `<div class="dpx-h"><b>${E(T('Configurações da conta'))}</b></div><div class="dpa-box">${internal(u) ? '' : `<span class="mut" style="font-size:13px">${E(T('E-mail (só você vê):'))} <span translate="no">${E(u.email)}</span></span>`}<div class="dpa-set">${btn('change-pass', 'Trocar senha', 'dpa-alt')}${btn('rules', 'Regras e privacidade', 'dpa-alt')}${btn('parents', 'Controle dos pais', 'dpa-alt')}${btn('logout', 'Sair', 'dpa-alt')}${btn('delete', 'Excluir conta', 'dpa-link')}</div></div>` : ''));
    ctx.covers(); fill();
  }
  const me = () => showProfile(U().uid);
  function picker() {
    modal(`<h2>${E(T('Escolha seu avatar'))}</h2><div class="dpa-pick">${ART.map((x, i) => `<button type="button" data-dpa="set-av" data-k="${i}" aria-pressed="${i === U().av}" aria-label="${i + 1}"><span class="dpa-av">${avatar(i)}</span></button>`).join('')}</div><div class="row">${btn('close', 'Cancelar', 'btn')}</div>`);
  }

  /* ---- porta de entrada ---- */
  async function require_(f) {
    if (!allowed()) return gate(() => require_(f));
    then = f; const u = U(); if (!u) return login();
    if (u.nick === undefined) { try { await loadMe(); } catch (e) { return ctx.info(friendly(e)); } }
    if (!u.nick) return nickScreen();
    then = null; return f();
  }
  async function open() { if (!allowed()) return gate(open); then = null; const u = U(); if (!u) return login(); if (u.nick === undefined) { try { await loadMe(); } catch (e) { } } return u.nick === '' ? nickScreen() : me(); }
  /* conta antiga sem nome: pede uma vez por sessão */
  async function prompt() {
    const u = U(); if (!u || asked) return;
    if (u.nick === undefined) { try { await loadMe(); } catch (e) { return; } }
    if (!u.nick) { asked = true; if ($('#dp-root').dataset.view === 'home') { then = () => ctx.home(); nickScreen(); } }
  }
  const back = () => { const f = () => ctx.home(); then = null; screen = ''; return f(); };
  document.addEventListener('click', async ev => {
    const b = ev.target.closest && ev.target.closest('[data-dpa]'); if (!b) return; ev.preventDefault(); ev.stopPropagation();
    const a = b.dataset.dpa, k = b.dataset.k;
    if (a === 'eye') { const i = $('#' + k), hidden = i.type === 'password'; i.type = hidden ? 'text' : 'password'; b.innerHTML = icon(hidden ? 'off' : 'eye'); return; }
    if (a === 'close') return closeModal();
    if (a === 'login') return login(screen === 'signup' ? $('#dpa-nick').value : '');
    if (a === 'signup') { const v = ($('#dpa-nick') || {}).value || ''; return signup(v.includes('@') ? '' : v); }
    if (a === 'change-pass') return passwordScreen();
    if (a === 'pick') { chosen = chosen === +k ? null : +k; document.querySelectorAll('#dp-root [data-dpa="pick"]').forEach(x => x.setAttribute('aria-pressed', +x.dataset.k === chosen)); return; }
    if (a === 'nickname') { then = null; return nickScreen(); }
    if (a === 'guest' || a === 'back') return back();
    if (a === 'done') return finish();
    if (a === 'rules') return ctx.rules();
    if (a === 'profile') return showProfile(k);
    if (a === 'avatar') return picker();
    if (a === 'set-av') { closeModal(); try { await ctx.patch({ ['dp/users/' + U().uid + '/av']: +k }, await ctx.token()); U().av = +k; ctx.save(); keep(U().uid, U()); paintProfiles(U().uid); } catch (e) { ctx.info(friendly(e)); } return; }
    if (a === 'logout') { ctx.logout(); return back(); }
    if (a === 'age-ok') return ageOk();
    if (a === 'tip-ok') { setSafe({ tip: 1 }); return gate(after); }
    if (a === 'parents') return ageBox('parents');
    if (a === 'social') { setSafe({ off: safe().off ? 0 : 1 }); closeModal(); back(); return ctx.info(safe().off ? 'A comunidade está desligada neste aparelho.' : 'A comunidade está ligada neste aparelho.'); }
    if (a === 'unblock') { S.set('rodix-dpc-blocked', []); closeModal(); back(); return ctx.info('Jogadores desbloqueados.'); }
    if (a === 'delete') { modal(`<h2>${E(T('Excluir conta'))}</h2><p>${E(T(DELWARN))}</p><form class="dpa-del" data-act="delete" novalidate>${pwd('dpa-delpw', 'Senha atual', 'current-password')}<div class="dpa-msg" id="dpa-delmsg" role="alert"></div><div class="row" style="gap:8px">${btn('close', 'Cancelar', 'btn')}<button type="submit" class="btn pri" data-dpa="delete-ok">${E(T('Excluir definitivamente'))}</button></div></form>`); return; }
    if (a === 'delete-ok') return remove_(b);
    run(a, b);
  }, true);

  return { tour: w => { then = null; if (w === 'signup') signup(''); else login(''); DPS.top(); }, open, require: require_, prompt, by, av, fill, friendly, nickError, avatar, loadMe, leave: () => { screen = ''; clearInterval(timer); } };
};
