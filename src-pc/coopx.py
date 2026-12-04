# melhorias do co-op online (inseridas dentro do módulo COOP pelo mkc.sh)
def apply(s, rep):
    i = s.index("  function lobby() {"); j = s.index("  document.addEventListener('click', e => {\n    const b = e.target.closest && e.target.closest('[data-act^=\"coop-\"]')")
    s = s[:i] + LOBBY + s[j:]
    s = rep(s, "if (C.role === 'host') { sendTo(slot, { t: 'hello' }); hubOn = false; modeBtn(); lobby(); toast('Convidado ' + (C.slots.indexOf(slot) + 1) + ' conectado!'); }",
            "if (C.role === 'host') { sendTo(slot, { t: 'hello' }); hubOn = false; modeBtn(); lobby(); toast('Um amigo entrou na sala!'); sendRoom(); try { sfx('ok'); navigator.vibrate && navigator.vibrate(60); } catch (e) {} }")
    s = rep(s, "else { sendProfile(); lobby(); }", "else { C.retry = 0; C.leaving = false; sendProfile(); lobby(); }")
    s = rep(s, "if (was) { toast('Um convidado saiu do co-op.'); lobby(); }", "if (was) { toast('Um amigo saiu da sala.'); lobby(); sendRoom(); }")
    s = rep(s, "if (was) { toast('Conexão do co-op encerrada.'); guestLeave(); }",
            "if (was) { if (!C.leaving && (C.retry = (C.retry || 0) + 1) <= 3) { const code = C.code; toast('A conexão caiu. Reconectando… (' + C.retry + '/3)'); setTimeout(() => { if (!C.leaving) guestJoin(code); }, 2500); } else { toast('Conexão do co-op encerrada.'); guestLeave(); } }")
    s = rep(s, "if (m.t === 'prof') { slot.prof = m.p || null; }", "if (m.t === 'prof') { slot.prof = m.p || null; sendRoom(); if (lobbyIsOpen()) lobby(); }\n      else if (m.t === 'emo') { const x = { t: 'emo', e: String(m.e || '').slice(0, 4), n: String(m.n || '').slice(0, 20) }; showEmo(x); send(x); }")
    s = rep(s, "else if (m.t === 'leave') guestBack();", "else if (m.t === 'leave') guestBack();\n      else if (m.t === 'room') { C.room = m.l || []; if (lobbyIsOpen()) lobby(); }\n      else if (m.t === 'emo') showEmo(m);")
    s = rep(s, "  function guestStart(m) {", "  function guestStart(m) {\n    if (typeof curScreen !== 'undefined' && curScreen !== 's-match') guestEnter();")
    s = rep(s, "else if (a === 'coop-leave') { C.role === 'guest' ? guestLeave() : reset(); }", "else if (a === 'coop-leave') { C.leaving = true; C.role === 'guest' ? guestLeave() : reset(); }")
    s = rep(s, "  /* ---------- menu ---------- */", EXTRA + "  /* ---------- menu ---------- */")
    return s

LOBBY = r'''  function myNm() { try { if (typeof G !== 'undefined' && G && G.user) { const p = up(); return G.mgr && G.mgr.name ? 'Téc. ' + G.mgr.name : fullName(p); } } catch (e) {} return 'Anfitrião'; }
  function roomList() { return [{ n: myNm(), h: 1 }].concat(C.slots.filter(s => s.ready).map(s => ({ n: s.prof && s.prof.name ? s.prof.name : 'Convidado', o: s.prof && s.prof.ovr || 0 }))); }
  function sendRoom() { if (C.role === 'host') send({ t: 'room', l: roomList() }); }
  function lobbyIsOpen() { const m = document.getElementById('modal'); return m && !m.hidden && !!document.getElementById('cooplobby'); }
  const AV = (n, cls) => `<span class="cxav ${cls || ''}">${esc(String(n || '?').trim().charAt(0).toUpperCase())}</span>`;
  function people(list) { const slots = []; for (let i = 0; i < 3; i++) { const p = list[i]; slots.push(p ? `<div class="cxp ${p.h ? 'host' : ''}">${AV(p.n, p.h ? 'h' : '')}<b>${esc(p.n)}</b><small>${p.h ? '👑 anfitrião' : p.o ? 'OVR ' + p.o : 'convidado'}</small></div>` : `<div class="cxp empty"><span class="cxav e">+</span><b>Vaga livre</b><small>aguardando…</small></div>`); } return `<div class="cxpeople">${slots.join('')}</div>`; }
  function lobby() {
    if (C.role === 'host') {
      const n = nready(), M3 = [['both', '👥 Todos jogam'], ['host', '🙋 Só eu'], ['guest', '🎮 Só os amigos']];
      modal(`<div id="cooplobby" class="cx"><div class="cxhead"><h2>Co-op online</h2><button class="btn sm ghost" data-act="coop-tut">❓ Como funciona</button></div>
        <div class="cxcode"><span>Código da sala</span><b>${C.code}</b><div class="row" style="justify-content:center;gap:6px"><button class="btn sm" data-act="coop-copy">📋 Copiar</button><button class="btn sm" data-act="coop-share">📤 Chamar amigos</button></div></div>
        ${people(roomList())}
        <span class="lbl">Quem controla os jogadores nos lances</span><div class="seg cxseg">${M3.map(m => `<button data-act="coop-setmode" data-v="${m[0]}" aria-pressed="${C.mode === m[0]}">${m[1]}</button>`).join('')}</div>
        <p id="coopmsg" class="mut" style="text-align:center;margin:6px 0">${n ? '✅ Tudo pronto! Toque em Iniciar ou feche e jogue a partida da sua carreira normalmente.' : 'Passe o código para até 2 amigos. Eles tocam em Co-op online → Entrar.'}</p>
        <div class="stack">${n ? '<button class="btn primary" data-act="coop-start">▶ Iniciar partida</button><button class="btn" data-act="coop-start-sim">Simular partida</button>' : ''}<div class="row" style="gap:6px"><button class="btn" style="flex:1" data-act="coop-close">${n ? 'Fechar' : 'Cancelar'}</button>${n ? '<button class="btn ghost" data-act="coop-leave">Encerrar sala</button>' : ''}</div>${optBtn()}</div></div>`);
    } else if (C.role === 'guest' && C.ready) {
      modal(`<div id="cooplobby" class="cx"><div class="cxhead"><h2>Co-op online</h2><button class="btn sm ghost" data-act="coop-tut">❓ Como funciona</button></div>
        <p class="cxok">✅ Você está na sala <b>${esc(C.code)}</b></p>${people(C.room && C.room.length ? C.room : [{ n: 'Anfitrião', h: 1 }])}
        <p id="coopmsg" class="mut" style="text-align:center">Pode voltar para a sua carreira. Quando o anfitrião começar a partida, aparece o botão <b>Pronto</b> e você entra em campo.</p>
        <div class="stack"><button class="btn primary" data-act="coop-close">Voltar para minha carreira</button><button class="btn ghost" data-act="coop-leave">Sair da sala</button>${optBtn()}</div></div>`);
    } else {
      modal(`<div id="cooplobby" class="cx"><div class="cxhead"><h2>Co-op online</h2><button class="btn sm ghost" data-act="coop-tut">❓ Como funciona</button></div>
        <p class="mut" style="margin:0 0 10px">Jogue os lances da partida junto com até 2 amigos, na carreira de jogador ou de técnico.</p>
        <div class="cxchoose"><button class="cxbig" data-act="coop-host"><b>🏠 Criar sala</b><small>Você é o anfitrião: a partida é da sua carreira.</small></button>
        <div class="cxbig"><b>🔑 Entrar com código</b><input id="coopcode" maxlength="4" autocapitalize="characters" placeholder="ABCD" class="cxin"><button class="btn primary" data-act="coop-join">Entrar</button></div></div>
        <p id="coopmsg" class="mut" style="text-align:center"></p><div class="stack"><button class="btn" data-act="coop-close">Fechar</button>${optBtn()}</div></div>`);
      try { if (!localStorage.getItem('rodix_coop_tut')) { localStorage.setItem('rodix_coop_tut', '1'); setTimeout(() => tut(0), 50); } } catch (e) {}
    }
  }
'''

EXTRA = r'''  /* ---------- tutorial ---------- */
  const TUT = [
    ['🏠', 'Crie a sala', 'Quem vai jogar a partida da própria carreira toca em <b>Criar sala</b> e vira o <b>anfitrião</b>. Aparece um código de 4 letras.'],
    ['📤', 'Chame os amigos', 'Mande o código (botão <b>Chamar amigos</b>). Cada amigo abre <b>Co-op online → Entrar com código</b>. Cabem até 2 amigos, 3 pessoas no total.'],
    ['⚽', 'Comece a partida', 'O anfitrião joga normalmente a carreira dele. No modo jogador: <b>Jogar momentos</b>. No modo técnico: <b>Jogar partida com o time</b>. Também dá para tocar em <b>Iniciar partida</b> na sala.'],
    ['✅', 'Todo mundo dá Pronto', 'Os amigos recebem um aviso e tocam em <b>Pronto</b>. A partida só começa quando todos confirmam.'],
    ['🎮', 'Cada um no seu jogador', 'Nos lances, cada amigo controla um companheiro de time, com o nome dele. Na sala, o anfitrião escolhe quem joga: <b>Todos</b>, <b>Só eu</b> ou <b>Só os amigos</b>.'],
    ['😀', 'Reações e dicas', 'Durante a partida, use o botão 😀 para mandar reações. Se o celular travar, ligue o <b>⚡ Modo otimizar</b>. Se a conexão cair, o jogo tenta reconectar sozinho.'],
    ['🏆', 'Quem ganha o quê', 'O resultado vale para a carreira do <b>anfitrião</b>. Para levar a partida para a sua carreira, crie você a sala na próxima.']];
  function tut(i) {
    i = Math.max(0, Math.min(TUT.length - 1, i | 0)); const t = TUT[i];
    modal(`<div class="cxtut"><span class="lbl">Como funciona o co-op · ${i + 1}/${TUT.length}</span><div class="cxtico">${t[0]}</div><h2>${t[1]}</h2><p>${t[2]}</p><div class="cxdots">${TUT.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div>
      <div class="row" style="justify-content:space-between;gap:8px">${i ? `<button class="btn ghost" data-act="coop-tutgo" data-v="${i - 1}">‹ Voltar</button>` : '<span></span>'}${i < TUT.length - 1 ? `<button class="btn primary" data-act="coop-tutgo" data-v="${i + 1}">Próximo ›</button>` : `<button class="btn primary" data-act="coop-open">Entendi!</button>`}</div></div>`);
  }
  /* ---------- reações durante a partida ---------- */
  const EMO = ['⚽', '🔥', '😂', '😱', '👏', '😡'];
  function showEmo(m) {
    let box = document.getElementById('cxemos'); if (!box) { box = document.createElement('div'); box.id = 'cxemos'; document.body.appendChild(box); }
    const el = document.createElement('div'); el.className = 'cxemo'; el.innerHTML = `<span>${esc(m.e)}</span><small>${esc(m.n)}</small>`; box.appendChild(el); setTimeout(() => el.remove(), 2600);
  }
  function emoSend(e) { const x = { t: 'emo', e, n: myNmAny() }; showEmo(x); send(x); }
  function myNmAny() { try { const pr = window.PC_PROF ? null : null; if (typeof G !== 'undefined' && G && G.user) return myNm(); } catch (e) {} return 'Amigo'; }
  setInterval(() => { try {
    let b = document.getElementById('cxemob'); if (!b) { b = document.createElement('div'); b.id = 'cxemob'; b.innerHTML = `<button data-act="coop-emos" aria-label="Reações">😀</button><div class="cxemop" hidden>${EMO.map(e => `<button data-act="coop-emo" data-v="${e}">${e}</button>`).join('')}</div>`; document.body.appendChild(b); }
    b.hidden = !(C.ready && typeof curScreen !== 'undefined' && curScreen === 's-match');
  } catch (e) {} }, 800);
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-act^="coop-"]'); if (!b) return; const a = b.dataset.act;
    if (a === 'coop-tut') tut(0);
    else if (a === 'coop-tutgo') tut(+b.dataset.v);
    else if (a === 'coop-copy') { try { navigator.clipboard.writeText(C.code); toast('Código copiado: ' + C.code); } catch (er) { toast('Código: ' + C.code); } }
    else if (a === 'coop-share') { const txt = 'Bora jogar Rodix Football comigo? Abre Co-op online → Entrar com código: ' + C.code; if (navigator.share) navigator.share({ text: txt }).catch(() => {}); else { try { navigator.clipboard.writeText(txt); toast('Convite copiado! Cole no WhatsApp.'); } catch (er) { toast(txt); } } }
    else if (a === 'coop-setmode') { C.mode = b.dataset.v; modeBtn(); lobby(); toast('Valendo no próximo lance: ' + MODES[C.mode]); }
    else if (a === 'coop-emos') { const p = b.parentNode.querySelector('.cxemop'); if (p) p.hidden = !p.hidden; }
    else if (a === 'coop-emo') { emoSend(b.dataset.v); const p = b.closest('.cxemop'); if (p) p.hidden = true; }
  }, true);
'''

CSS = r'''
/* co-op online: sala, tutorial e reações */
.cx .cxhead{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px}.cx .cxhead h2{margin:0}
.cxcode{text-align:center;padding:10px;border-radius:12px;background:linear-gradient(160deg,color-mix(in srgb,var(--acc) 18%,var(--panel2)),var(--panel2));border:1px solid color-mix(in srgb,var(--acc) 40%,transparent);margin-bottom:10px}
.cxcode span{display:block;font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:.1em;color:var(--mut)}.cxcode b{display:block;font:800 54px var(--display);letter-spacing:.2em;color:var(--acc);margin:2px 0 6px}
.cxpeople{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:6px 0 10px}
.cxp{display:flex;flex-direction:column;align-items:center;gap:3px;padding:10px 6px;border-radius:12px;background:var(--panel2);border:1px solid var(--line);text-align:center;animation:cxIn .35s ease both}
.cxp b{font-size:13px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cxp small{font-size:11px;color:var(--mut)}.cxp.host{border-color:var(--acc)}.cxp.empty{opacity:.55;border-style:dashed}
.cxav{display:grid;place-items:center;width:44px;height:44px;border-radius:50%;background:linear-gradient(160deg,#3fc27a,#1f6f43);color:#fff;font:800 20px var(--display)}.cxav.h{background:linear-gradient(160deg,#ffd23f,#ff9a3d);color:#1a1300}.cxav.e{background:none;border:2px dashed var(--line);color:var(--mut)}
@keyframes cxIn{from{opacity:0;transform:translateY(8px)}}
.cxseg{display:flex;flex-wrap:wrap;gap:4px;margin:4px 0}.cxseg button{flex:1 1 auto;padding:7px 8px;border:1px solid var(--line);border-radius:7px;background:var(--panel2);color:inherit;font:inherit;font-size:13px;cursor:pointer}.cxseg button[aria-pressed=true]{background:var(--acc);color:var(--acc-ink,#111);border-color:var(--acc);font-weight:800}
.cxok{text-align:center;font-weight:700;margin:4px 0 8px}
.cxchoose{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px}
.cxbig{display:flex;flex-direction:column;gap:6px;padding:12px;border-radius:12px;border:1px solid var(--line);background:var(--panel2);color:inherit;font:inherit;text-align:left;cursor:pointer}.cxbig b{font-size:17px}.cxbig small{color:var(--mut)}
button.cxbig:hover{border-color:var(--acc)}.cxin{font:800 30px var(--display);letter-spacing:.2em;text-align:center;text-transform:uppercase;padding:6px;border-radius:8px;border:1px solid var(--line);background:var(--bg);color:var(--fg);width:100%;box-sizing:border-box}
.cxtut{text-align:center}.cxtico{font-size:64px;line-height:1.1;margin:8px 0;animation:cxIn .35s ease}.cxtut h2{margin:4px 0}.cxtut p{max-width:460px;margin:6px auto 12px;line-height:1.45}
.cxdots{display:flex;justify-content:center;gap:6px;margin-bottom:12px}.cxdots i{width:8px;height:8px;border-radius:50%;background:var(--line)}.cxdots i.on{background:var(--acc);width:20px;border-radius:4px}
#cxemob{position:fixed;left:10px;bottom:84px;z-index:62;display:flex;align-items:center;gap:6px}#cxemob[hidden]{display:none}
#cxemob>button{width:42px;height:42px;border-radius:50%;border:1px solid rgba(255,255,255,.25);background:rgba(7,13,26,.8);font-size:22px;cursor:pointer}
.cxemop{display:flex;gap:4px;padding:4px;border-radius:22px;background:rgba(7,13,26,.85)}.cxemop[hidden]{display:none}.cxemop button{width:36px;height:36px;border:0;background:none;font-size:22px;cursor:pointer}
#cxemos{position:fixed;left:50%;top:70px;transform:translateX(-50%);z-index:63;display:flex;flex-direction:column;align-items:center;gap:4px;pointer-events:none}
.cxemo{display:flex;align-items:center;gap:6px;padding:4px 12px;border-radius:20px;background:rgba(7,13,26,.85);color:#fff;animation:cxEmo 2.6s ease forwards}.cxemo span{font-size:26px}.cxemo small{font-weight:800;font-size:12px}
@keyframes cxEmo{0%{opacity:0;transform:translateY(10px) scale(.8)}12%{opacity:1;transform:none}80%{opacity:1}100%{opacity:0;transform:translateY(-14px)}}
@media (max-width:520px){.cxchoose{grid-template-columns:1fr}}
'''
