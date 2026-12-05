# correções de rede do co-op online (lag, previsão do jogador, heartbeat, reconexão, escudos, botões do convidado)
GUEST = r'''
  /* ---- convidado: buffer de snapshots com interpolação (100 ms atrás) + previsão do próprio jogador ---- */
  C.buf = []; C.offs = []; C.rtt = 150; C.lead = [0, 0]; C.spd = 6.5;
  function guestSnap(m) {
    if (!E || E.over && !m.ov) return; const now = performance.now(); m.at = now;
    if (m.w != null) { C.offs.push([now, now - m.w]); while (C.offs.length && now - C.offs[0][0] > 3000) C.offs.shift(); C.off = Math.min.apply(null, C.offs.map(o => o[1])); }
    C.buf.push(m); if (C.buf.length > 40) C.buf.shift(); C.tgt = m;
    if (!C.seeded) { C.seeded = true; m.p.forEach((a, i) => { const p = E.players[i]; if (p) { p.x = a[0]; p.y = a[1]; } }); E.ball.x = m.b[0]; E.ball.y = m.b[1]; }
  }
  function guestEnd() { if (MU) { MU.phase = 'wait'; } E = null; C.tgt = null; C.buf = []; KB.keys = {}; KB.joy = null; KB.ch = null; waitTxt('Aguardando o próximo lance…'); }
  const lerp = (a, b, k) => a + (b - a) * k;
  function guestLoop(dt) {
    if (C.role !== 'guest') return false;
    if (!E || !MU || MU.phase !== 'moment') { renderMatch(); return true; }
    const now = performance.now(), B = C.buf;
    if (B.length) {
      const last = B[B.length - 1], gap = OPT ? 80 : 50, delay = gap * 2 + 10;
      const rt = C.off != null ? now - C.off - delay : last.w;
      let a = last, b2 = null, k = 0;
      for (let i = B.length - 1; i >= 0; i--) { if (B[i].w <= rt) { a = B[i]; b2 = B[i + 1] || null; break; } if (i === 0) { a = B[0]; b2 = null; } }
      if (b2) k = Math.max(0, Math.min(1, (rt - a.w) / Math.max(1, b2.w - a.w)));
      const ext = b2 ? 0 : Math.max(0, Math.min(0.12, (rt - a.w) / 1000));
      const me = E.user, mi = me ? E.players.indexOf(me) : -1;
      a.p.forEach((pa, i) => { const p = E.players[i]; if (!p) return; const pb = b2 ? b2.p[i] : null;
        if (i === mi) return;
        const tx = pb ? lerp(pa[0], pb[0], k) : pa[0] + pa[2] * ext, ty = pb ? lerp(pa[1], pb[1], k) : pa[1] + pa[3] * ext;
        const jump = Math.hypot(tx - p.x, ty - p.y) > 6; p.x = jump ? tx : lerp(p.x, tx, Math.min(1, dt * 25)); p.y = jump ? ty : lerp(p.y, ty, Math.min(1, dt * 25));
        p.vx = pa[2]; p.vy = pa[3]; p.fx = pa[4]; p.fy = pa[5]; p.down = pa[6] ? 1 : 0; p.slide = false; p.dive = pa[7] ? { vy: pa[7] } : null; p.kickA = pa[8]; p.jump = pa[9]; p.phase += dt * (3 + Math.hypot(pa[2], pa[3]) * 1.5); });
      /* o seu jogador: posição mais nova do anfitrião + avanço pelo joystick (esconde o atraso da rede) */
      if (me && last.p[mi]) { const L = last.p[mi], age = Math.min(0.15, Math.max(0, (now - last.at) / 1000)); const sv = Math.hypot(L[2], L[3]); if (sv > 3) C.spd = Math.max(5, Math.min(8.5, C.spd * 0.9 + sv * 0.1));
        let d = null; try { d = kbDir(); } catch (e) {} const fr = E.frozen || me.down > 0 || me.dive || E.cele > 0; const lt = Math.min(0.35, C.rtt / 2000 + gap / 1000);
        const want = d && !fr ? [d[0] * C.spd * lt, d[1] * C.spd * lt] : [0, 0]; C.lead[0] = lerp(C.lead[0], want[0], Math.min(1, dt * 10)); C.lead[1] = lerp(C.lead[1], want[1], Math.min(1, dt * 10));
        const tx = L[0] + L[2] * age + C.lead[0], ty = L[1] + L[3] * age + C.lead[1];
        if (Math.hypot(tx - me.x, ty - me.y) > 5) { me.x = tx; me.y = ty; } else { me.x = lerp(me.x, tx, Math.min(1, dt * 18)); me.y = lerp(me.y, ty, Math.min(1, dt * 18)); }
        me.vx = d && !fr ? d[0] * C.spd : L[2]; me.vy = d && !fr ? d[1] * C.spd : L[3]; if (d && !fr) { me.fx = d[0]; me.fy = d[1]; } else { me.fx = L[4]; me.fy = L[5]; }
        me.down = L[6] ? 1 : 0; me.dive = L[7] ? { vy: L[7] } : null; me.kickA = L[8]; me.jump = L[9]; me.phase += dt * (3 + Math.hypot(me.vx, me.vy) * 1.5); }
      const ba = a.b, bb = b2 ? b2.b : null, bl = E.ball; const own = (b2 || a).b[5];
      if (own >= 0 && own === mi && me) { const L = last; const ox = L.b[0] - L.p[mi][0], oy = L.b[1] - L.p[mi][1]; bl.x = me.x + ox; bl.y = me.y + oy; bl.z = L.b[2]; }
      else { const tx = bb ? lerp(ba[0], bb[0], k) : ba[0] + ba[3] * ext, ty = bb ? lerp(ba[1], bb[1], k) : ba[1] + ba[4] * ext; bl.x = tx; bl.y = ty; bl.z = bb ? lerp(ba[2], bb[2], k) : ba[2]; }
      bl.vx = ba[3]; bl.vy = ba[4]; bl.owner = own >= 0 ? E.players[own] : null;
      const t = last; E.banner = t.bn; E.bannerT = t.bn ? 1 : 0; E.frozen = !!t.fr; E.over = !!t.ov; E.cele = t.ce >= 0 ? 1 : 0; E.celeP = t.ce >= 0 ? E.players[t.ce] : null; E.celeTeam = t.ct; MU.paused = !!t.pa;
    }
    E.ts = 1; E.t += dt;
    if (C.ready) { C.tIn += dt; const kk = JSON.stringify([KB.keys, KB.joy && [Math.round(KB.joy[0] * 20), Math.round(KB.joy[1] * 20)], KB.ch && KB.ch.kind]);
      if (C.tIn >= 0.033 || kk !== C.lastIn) { C.tIn = 0; C.lastIn = kk; send({ t: 'in', k: Object.assign({}, KB.keys), j: KB.joy || null, c: KB.ch ? KB.ch.kind : null }); } }
    if (!OPT || (C.fr = !C.fr)) renderMatch(); return true;
  }
'''

def apply(s, rep):
    # 1) modo otimizar: não liga sozinho e nunca abaixo da resolução normal
    s = rep(s, "return (navigator.hardwareConcurrency || 8) <= 4; })();", "return false; })();")
    s = rep(s, "DPR = 0.7; c.width = Math.round(innerWidth * DPR); c.height = Math.round(innerHeight * DPR);", "DPR = 1; c.width = Math.round(innerWidth * DPR); c.height = Math.round(innerHeight * DPR);")
    # 2) convidado: novo guestSnap/guestLoop
    i = s.index("  function guestSnap(m) {"); j = s.index("  /* o convidado não executa o chute")
    s = s[:i] + GUEST + s[j:]
    s = rep(s, "C.tgt = null; { const o = $c('#coophub'); if (o) o.hidden = true; } E = e0;", "C.tgt = null; C.buf = []; C.seeded = false; C.lead = [0, 0]; { const o = $c('#coophub'); if (o) o.hidden = true; } E = e0;")
    # 3) anfitrião: carimbo de tempo nos snapshots e escudos/uniformes no HUD
    s = rep(s, "return { t: 's', b: [", "return { t: 's', w: Math.round(performance.now()), b: [")
    s = rep(s, "const key = JSON.stringify([h.sc, h.min, h.ph]); if (!force && key === C.hud) return; C.hud = key; send(h);",
            "try { h.fd = [...($c('#feed') ? $c('#feed').children : [])].slice(0, 3).map(e => e.textContent).filter(Boolean); } catch (e) {} try { h.hb = [$c('#hb0').innerHTML, $c('#hb1').innerHTML]; h.kc = [$c('#k0').getAttribute('style') || '', $c('#k1').getAttribute('style') || '']; } catch (e) {} const key = JSON.stringify([h.sc, h.min, h.ph, h.hb, h.fd]); if (!force && key === C.hud && (C.hudN = (C.hudN || 0) + 1) % 10) return; C.hud = key; send(h);")
    s = rep(s, "const sc = $c('#score'); if (sc) sc.textContent = m.sc[0] + ' – ' + m.sc[1];",
            "if (m.hb) { const a = $c('#hb0'), b = $c('#hb1'); if (a && a.innerHTML !== m.hb[0]) a.innerHTML = m.hb[0]; if (b && b.innerHTML !== m.hb[1]) b.innerHTML = m.hb[1]; } if (m.kc) { const a = $c('#k0'), b = $c('#k1'); if (a) a.setAttribute('style', m.kc[0]); if (b) b.setAttribute('style', m.kc[1]); } const sc = $c('#score'); if (sc) sc.textContent = m.sc[0] + ' – ' + m.sc[1];")
    # 4) convidado não vê os botões que só o anfitrião pode usar
    s = rep(s, "    ov.hidden = !on;\n  }", "    ov.hidden = !on; document.body.classList.toggle('coopguest', !!on && C.role === 'guest');\n  }")
    # 5) heartbeat, RTT, queda detectada e reconexão sem perder a partida
    s = rep(s, "  function onMsg(m, slot) {\n    if (!m || !m.t) return;",
            "  function onMsg(m, slot) {\n    if (!m || !m.t) return; const now = performance.now(); if (slot) slot.rx = now; else C.rx = now;\n    if (m.t === 'pi') { if (slot) sendTo(slot, { t: 'po', w: m.w }); else send({ t: 'po', w: m.w }); return; }\n    if (m.t === 'po') { const r = now - m.w; if (r >= 0 && r < 10000) { if (slot) slot.rtt = r; else C.rtt = C.rtt * 0.7 + r * 0.3; } return; }")
    s = rep(s, "if (m.t === 'prof') { slot.prof = m.p || null; sendRoom();",
            "if (m.t === 'prof') { slot.prof = m.p || null; if (m.p && m.p.cid) C.slots.filter(o => o !== slot && o.prof && o.prof.cid === m.p.cid).forEach(o => { try { o.conn.close(); } catch (e) {} onClose(o); }); sendRoom();")
    s = rep(s, "send({ t: 'prof', p: { name: G.mgr && G.mgr.name ? 'Téc. ' + G.mgr.name : fullName(p), pos: p.pos, num: p.num, look: p.look, ovr: p.ovr } }); } else send({ t: 'prof', p: null });",
            "send({ t: 'prof', p: { cid: CID, name: G.mgr && G.mgr.name ? 'Téc. ' + G.mgr.name : fullName(p), pos: p.pos, num: p.num, look: p.look, ovr: p.ovr } }); } else send({ t: 'prof', p: { cid: CID, name: 'Convidado' } });")
    s = rep(s, "  const nready = () => C.slots.filter(s => s.ready).length;",
            "  const nready = () => C.slots.filter(s => s.ready).length;\n  const CID = Math.random().toString(36).slice(2, 10);\n  setInterval(() => { try { const now = performance.now();\n    if (C.role === 'host') { C.slots.slice().forEach(s => { if (!s.ready) return; if (s.rx == null) s.rx = now; sendTo(s, { t: 'pi', w: now }); if (now - s.rx > 9000) { try { s.conn.close(); } catch (e) {} onClose(s); } }); }\n    else if (C.role === 'guest' && C.ready) { if (C.rx == null) C.rx = now; send({ t: 'pi', w: now }); if (now - C.rx > 9000) { try { C.conn && C.conn.close(); } catch (e) {} if (C.ready) onClose(); } }\n  } catch (e) {} }, 1000);")
    # host: amigo que caiu libera o jogador dele; quem volta no meio do lance recebe a partida
    s = rep(s, "const was = slot.ready; slot.ready = false; slot.g = null;",
            "const was = slot.ready; slot.ready = false; if (slot.g && E && slot.g !== E.user) { slot.g.user = false; slot.g.guest = false; } slot.g = null;")
    s = rep(s, "peer.on('connection', conn => { if (C.slots.length >= 2) {",
            "peer.on('connection', conn => { const nw = performance.now(); C.slots.filter(o => !o.ready && o.t0 && nw - o.t0 > 8000 || o.ready && o.rx && nw - o.rx > 4000).forEach(o => { try { o.conn.close(); } catch (e) {} onClose(o); }); if (C.slots.length >= 2) {")
    s = rep(s, "const slot = { conn, tr: null, ready: false, g: null, gin: newGin() };", "const slot = { conn, tr: null, ready: false, g: null, gin: newGin(), t0: performance.now() };")
    s = rep(s, "toast('Um amigo entrou na sala!'); sendRoom();",
            "toast('Um amigo entrou na sala!'); sendRoom(); if (C.lastE && E === C.lastE && MU) { sendTo(slot, { t: 'start', kind: E.type, kits: MU.kits, gk: MU.gk, tn: [E.teams[0].name, E.teams[1].name], pl: E.players.map(p => [p.team, p.id, p.name, p.pos, p.num, p.look, 0]), g2: -1, hu: E.user ? E.players.indexOf(E.user) : -1 }); } sendHud(true);")
    # convidado: reconecta até 5 vezes sem apagar a partida da tela
    s = rep(s, "if (was) { if (!C.leaving && (C.retry = (C.retry || 0) + 1) <= 3) { const code = C.code; toast('A conexão caiu. Reconectando… (' + C.retry + '/3)'); setTimeout(() => { if (!C.leaving) guestJoin(code); }, 2500); }",
            "if (was) { if (!C.leaving && (C.retry = (C.retry || 0) + 1) <= 5) { const code = C.code, n = C.retry; toast('A conexão caiu. Reconectando… (' + n + '/5)'); try { waitTxt('Reconectando…'); } catch (e) {} setTimeout(() => { if (!C.leaving) { C.reconn = true; guestJoin(code); C.retry = n; } }, 1200 * n); }")
    s = rep(s, "if (wasGuest && typeof MU !== 'undefined') { E = null; MU = null; }", "if (wasGuest && typeof MU !== 'undefined' && !C.reconn) { E = null; MU = null; } if (C.reconn) { const o = $c('#coopov'); if (o && typeof curScreen !== 'undefined' && curScreen === 's-match') o.hidden = false; }")
    s = rep(s, "else { C.retry = 0; C.leaving = false; sendProfile(); lobby(); }",
            "else { const rc = C.reconn; C.reconn = false; C.retry = 0; C.leaving = false; C.rx = performance.now(); sendProfile(); if (rc && typeof curScreen !== 'undefined' && curScreen === 's-match') { toast('Reconectado!'); try { waitTxt(E ? '' : 'Aguardando o próximo lance…'); } catch (e) {} } else lobby(); }")
    s = rep(s, "setTimeout(() => { if (!C.ready && C.role === 'guest') lobbyMsg('Não conectou. Confira o código e a internet dos dois.'); }, 15000);",
            "setTimeout(() => { if (!C.ready && C.role === 'guest') { if (C.reconn) { const n = C.retry || 0; C.reconn = false; C.ready = true; C.retry = n; onClose(); return; } lobbyMsg('Não conectou. Confira o código e a internet dos dois.'); } }, 12000);")
    s = rep(s, "if (!E) waitTxt('Aguardando o próximo lance…  ' + m.sc[0] + ' – ' + m.sc[1] + '  ' + m.min + \"'\");",
            "if (!E) { const w = $c('#coopwait'); if (w) { w.style.display = ''; w.innerHTML = '<div>' + m.sc[0] + ' – ' + m.sc[1] + ' · ' + m.min + \"'</div>\" + ((m.fd || []).length ? '<small class=\"cxfeed\">' + m.fd.map(esc).join('<br>') + '</small>' : '') + '<small class=\"cxwait\">Aguardando o próximo lance…</small>'; } }")
    s = rep(s, "function guestEnter() { if (C.role !== 'guest') return;", "function guestEnter() { if (C.role !== 'guest') return; try { document.querySelectorAll('#cintro,.cintro,#kickintro,#d2scene,.ivx').forEach(x => { if (x.id === 'd2scene' || x.classList.contains('ivx')) x.remove(); else x.hidden = true; }); closeModal(); } catch (x) {}")

    # anfitrião transmite a partida inteira: lances E também o relógio simulado (convidado vê a mesma tela)
    i = s.index("  function hostTick(dt) {"); j = s.index("\n  }\n", i) + 4
    s = s[:i] + """  function hostSpect() {
    C.slots.forEach(s => { if (s.g && E && s.g !== E.user) { s.g.user = false; s.g.guest = false; } s.g = null; s.gin = newGin(); }); C.hostOut = false;
    send({ t: 'start', sp: 1, kind: E.type || 'idle', kits: MU.kits, gk: MU.gk, tn: [E.teams[0].name, E.teams[1].name], pl: E.players.map(p => [p.team, p.id, p.name, p.pos, p.num, p.look, 0]), g2: -1, hu: E.user ? E.players.indexOf(E.user) : -1 });
    send(snap()); sendHud(true);
  }
  function hostTick(dt) {
    if (C.role !== 'host' || !C.ready) return;
    const live = !!(MU && E && !MU.drill && MU.phase !== 'post'), inM = live && MU.phase === 'moment';
    if (live && (C.lastE !== E || C.lastM !== inM)) { C.lastE = E; C.lastM = inM; if (inM) hostMoment(); else hostSpect(); }
    else if (!live && C.lastE) { C.lastE = null; C.lastM = null; C.slots.forEach(s => { if (s.g && E && s.g !== E.user) { s.g.user = false; s.g.guest = false; } s.g = null; }); C.hostOut = false; send({ t: 'end' }); sendHud(true); }
    if (live && !inM) { C.tSnap += dt; if (C.tSnap >= 0.2) { C.tSnap = 0; send(snap()); } }
    C.tHud += dt; if (C.tHud > 0.25) { C.tHud = 0; sendHud(false); }
  }
""" + s[j:]
    s = rep(s, "waitTxt(m.g2 >= 0 ? '' : 'Seu parceiro joga este lance. Você está no banco.');", "waitTxt(m.g2 >= 0 || m.sp ? '' : 'Seu parceiro joga este lance. Você está no banco.');")
    s = rep(s, "try { h.fd = ", "try { const gf = $c('#goalfx'), pf = $c('#phasefx'); h.ui = { feed: $c('#feed').innerHTML, sub: $c('#hud-sub').innerHTML, ban: $c('#banner').innerHTML, banc: $c('#banner').className, veil: $c('#veil').hidden ? 0 : 1, gf: gf.hidden ? '' : gf.innerHTML, gfc: gf.className, pf: pf.hidden ? '' : pf.innerHTML, pfc: pf.className }; } catch (e) {} try { h.fd = ")
    s = s.replace("const key = JSON.stringify([h.sc, h.min, h.ph, h.hb, h.fd]);", "const key = JSON.stringify([h.sc, h.min, h.ph, h.hb, h.fd, h.ui]);")
    s = rep(s, "const v = $c('#veil'); if (v) v.hidden = true;\n    if (!E) { const w = $c", "const v = $c('#veil'); if (v) v.hidden = !(m.ui && m.ui.veil);\n    if (m.ui) { const U = m.ui, set = (id, h, c) => { const el = $c(id); if (!el) return; if (el.innerHTML !== h) el.innerHTML = h; if (c != null && el.className !== c) el.className = c; }; set('#feed', U.feed); set('#hud-sub', U.sub); set('#banner', U.ban, U.banc); const g = $c('#goalfx'); if (g) { if (U.gf) { set('#goalfx', U.gf, U.gfc); g.hidden = false; } else g.hidden = true; } const f = $c('#phasefx'); if (f) { if (U.pf) { set('#phasefx', U.pf, U.pfc); f.hidden = false; } else f.hidden = true; } try { feedVis(); } catch (e) {} }\n    if (!E) { const w = $c")
    return s

CSS = '#coopwait .cxfeed{display:block;font:600 13px/1.35 var(--body);letter-spacing:0;opacity:.9;margin-top:8px;max-width:70vw}#coopwait .cxwait{display:block;font:600 11px var(--body);letter-spacing:0;opacity:.6;margin-top:6px}\nbody.coopguest #b-speed,body.coopguest #b-pause,body.coopguest #b-skip,body.coopguest #b-simrest,body.coopguest #b-subs{display:none!important}\n'
