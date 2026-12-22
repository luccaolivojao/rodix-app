/* ---------- DATAPACKS · motor: camada visual sobre o mundo (os saves guardam sempre os dados originais) ---------- */
const DP = (() => {
  const GAMEVER = '1.4';
  const slug = x => String(x).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ı/g, 'i').replace(/ø/g, 'o').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const BYID = {}, REV = {};
  for (const orig in DPN) { BYID['club.' + slug(orig)] = orig; REV[DPN[orig][0]] = orig; }
  const compIds = () => [...new Set([...Object.keys(LDEF), ...Object.keys(COMPDEF)])];
  const compObj = id => LDEF[id] || COMPDEF[id];
  let packs = [], db = null, curG = null;
  let logos = {};
  /* registro do que foi trocado: só desfaz se o valor ainda for o que colocamos */
  let done = [];
  const set = (o, k, v) => { if (v == null || o[k] === v) return; done.push({ o, k, had: Object.prototype.hasOwnProperty.call(o, k), old: o[k], v }); o[k] = v; };
  function strip() { for (let i = done.length - 1; i >= 0; i--) { const d = done[i]; if (d.o[d.k] !== d.v) continue; if (d.had) d.o[d.k] = d.old; else delete d.o[d.k]; } done = []; logos = {}; curG = null; }

  const clubId = c => c.dpid || (DPN[c.name] ? 'club.' + slug(c.name) : null);
  /* IDs permanentes: gravados no save uma única vez (campo novo, não muda nada do progresso) */
  function assignIds(w) {
    for (const k of ['clubs', 'guests']) for (const id in (w[k] || {})) {
      const c = w[k][id]; if (!c || c.custom) continue;
      if (!c.dpid) { const x = clubId(c); if (x) c.dpid = x; }
    }
    for (const id in w.clubs) {
      const c = w.clubs[id]; if (!c.dpid || c.dpdone) continue;
      const n = {};
      (c.sq || []).map(i => w.players[i]).filter(p => p && !p.u && !p.onl && !p.rare).sort((a, b) => a.n - b.n).forEach(p => { n[p.pos] = (n[p.pos] || 0) + 1; if (!p.dpid) p.dpid = c.dpid + ':' + p.pos + ':' + n[p.pos]; });
      c.dpdone = 1;
    }
  }
  const active = () => packs.filter(p => p.on).sort((a, b) => a.on - b.on);
  function merged(list) {
    const m = { teams: {}, players: {}, comps: {}, stadiums: {}, squads: {}, transfers: {}, img: {} };
    for (const p of list) {
      const img = path => path && p.images[path] || null;
      for (const t of p.teams) { const x = m.teams[t.id] || (m.teams[t.id] = {}); Object.assign(x, t, t.badge ? { badgeData: img(t.badge) } : {}); if (t.stadium) m.stadiums[t.id] = t.stadium; }
      for (const s of p.stadiums) m.stadiums[s.team] = s.name;
      for (const e of p.players.edits) Object.assign(m.players[e.id] || (m.players[e.id] = {}), e);
      for (const t of p.players.transfers) m.transfers[t.id] = t.to;
      for (const id in p.players.squads) m.squads[id] = p.players.squads[id];
      for (const c of p.competitions) { const x = m.comps[c.id] || (m.comps[c.id] = {}); if (c.name) x.name = c.name; if (img(c.logo)) x.logo = img(c.logo); }
    }
    return m;
  }
  function applyComps(m) { for (const id in m.comps) { const o = compObj(id); if (!o) continue; set(o, 'n', m.comps[id].name); if (m.comps[id].logo) logos[id] = m.comps[id].logo; } }
  function apply(w) {
    if (!w || !w.clubs) return;
    strip(); curG = w;
    assignIds(w);
    const m = merged(active());
    for (const k of ['clubs', 'guests']) for (const id in (w[k] || {})) {
      const c = w[k][id]; if (!c || c.custom) continue;
      const orig = BYID[c.dpid]; const base = orig && DPN[orig]; const t = m.teams[c.dpid] || {};
      if (base) { set(c, 'name', base[0]); set(c, 'sh', base[1]); set(c, 'rxc', c.dpid); set(c, 'stadium', 'Estádio de ' + base[2]); }
      set(c, 'name', t.name); set(c, 'sh', t.short);
      if (t.colors) { set(c, 'c1', t.colors[0]); set(c, 'c2', t.colors[1]); }
      if (t.badgeData) set(c, 'logo', t.badgeData);
      if (t.kits) { for (const [src, dst] of [['home', 'kitH'], ['away', 'kitA']]) { const q = t.kits[src]; if (q) set(c, dst, { c1: q.shirt || c.c1, c2: q.detail || c.c2, sh: q.shorts || null, so: q.socks || null }); } }
      set(c, 'stadium', m.stadiums[c.dpid]);
    }
    for (const id in w.players) { const p = w.players[id]; const e = p.dpid && m.players[p.dpid]; if (!e || p.u) continue; set(p, 'fn', e.firstName); set(p, 'ln', e.lastName); set(p, 'nat', e.nat && NATIONS[e.nat] ? e.nat : null); }
    applyComps(m);
  }
  /* mudanças estruturais: gravadas de vez, só em mundo recém-criado */
  function structural(w) {
    assignIds(w);
    const m = merged(active()); const byId = {}; for (const id in w.clubs) if (w.clubs[id].dpid) byId[w.clubs[id].dpid] = w.clubs[id];
    const byP = {}; for (const id in w.players) if (w.players[id].dpid) byP[w.players[id].dpid] = w.players[id];
    const put = (p, q) => { if (q.pos) p.pos = q.pos; if (q.ovr) { p.ovr = q.ovr; p.pot = Math.max(q.ovr, p.pot || 0); } if (q.age) p.age = q.age; };
    for (const tid in m.squads) {
      const c = byId[tid]; if (!c) continue; const used = new Set();
      for (const q of m.squads[tid]) {
        const free = c.sq.map(i => w.players[i]).filter(p => p && !p.u && !p.rare && !used.has(p.id));
        const p = free.find(x => x.pos === q.pos) || free.find(x => x.pos !== 'GOL') || free[0]; if (!p) break;
        used.add(p.id); put(p, q); p.fn = q.firstName || ''; p.ln = q.lastName; if (q.nat && NATIONS[q.nat]) p.nat = q.nat;
      }
    }
    for (const id in m.players) if (byP[id]) put(byP[id], m.players[id]);
    for (const pid in m.transfers) { const p = byP[pid], c = byId[m.transfers[pid]]; if (p && c && p.club !== c.id && w.clubs[p.club] && w.clubs[p.club].sq.length > 16 && c.sq.length < 34) moveClub(p, c.id); }
  }

  /* ---- banco separado dos saves ---- */
  const open = () => new Promise(res => { try { const r = indexedDB.open('rodix-datapacks', 1); r.onupgradeneeded = () => { r.result.createObjectStore('packs', { keyPath: 'key' }); r.result.createObjectStore('backups', { keyPath: 'key' }); }; r.onsuccess = () => res(r.result); r.onerror = r.onblocked = () => res(null); } catch (e) { res(null); } });
  const idb = (store, mode, fn) => new Promise((res, rej) => { if (!db) return rej(new Error('nodb')); const t = db.transaction(store, mode), rq = fn(t.objectStore(store)); t.oncomplete = () => res(rq && rq.result); t.onerror = t.onabort = () => rej(t.error || new Error('db')); });
  const save = p => idb('packs', 'readwrite', s => s.put(p));
  const ready = (async () => { db = await open(); try { packs = await idb('packs', 'readonly', s => s.getAll()) || []; } catch (e) { packs = []; } applyComps(merged(active())); })();

  async function backup(why) {
    try {
      const saves = await Store.all(); if (!saves.length) return;
      await idb('backups', 'readwrite', s => s.put({ key: Date.now(), why, saves: JSON.stringify(saves) }));
      const keys = await idb('backups', 'readonly', s => s.getAllKeys()); for (const k of keys.sort((a, b) => b - a).slice(3)) await idb('backups', 'readwrite', s => s.delete(k));
    } catch (e) { console.warn('backup', e); }
  }
  const backups = async () => { try { return (await idb('backups', 'readonly', s => s.getAll())).sort((a, b) => b.key - a.key); } catch (e) { return []; } };
  async function restoreBackup(key) { const b = (await backups()).find(x => x.key === key); if (!b) return; const list = JSON.parse(b.saves); await backup('antes de restaurar'); for (const s of list) await Store.put( s); }

  /* executa uma mudança; se algo falhar, volta tudo como estava */
  async function change(why, fn) {
    await ready; const w = curG || (typeof G !== 'undefined' ? G : null), before = JSON.stringify(packs);
    try { await backup(why); strip(); await fn(); applyComps(merged(active())); if (w) apply(w); return true; }
    catch (e) {
      console.error(e); strip(); const old = JSON.parse(before), ids = new Set(old.map(p => p.key));
      for (const p of packs) if (!ids.has(p.key)) await idb('packs', 'readwrite', s => s.delete(p.key)).catch(() => { });
      packs = old; for (const p of packs) await save(p).catch(() => { }); try { if (w) apply(w); } catch (x) { strip(); } return false;
    }
  }
  const find = key => packs.find(p => p.key === key);
  const add = (pk, on) => change('instalar ' + pk.manifest.name, async () => {
    pk.on = on ? Date.now() : 0; const dup = packs.find(p => p.manifest.id === pk.manifest.id); if (dup) pk.key = dup.key;
    /* veio da comunidade por cima de outra versão: guarda a anterior (só uma) */
    if (dup && pk.comm && (!dup.comm || dup.comm.up !== pk.comm.up)) pk.prev = Object.assign({}, dup, { prev: undefined });
    await save(pk); packs = packs.filter(p => p.key !== pk.key).concat(pk);
  });
  const toggle = (key, on) => change((on ? 'ativar ' : 'desativar ') + key, async () => { const p = find(key); p.on = on ? Date.now() : 0; await save(p); });
  const revert = key => change('voltar versão ' + key, async () => {
    const cur = find(key), old = Object.assign({}, cur.prev, { key, on: cur.on, prev: Object.assign({}, cur, { prev: undefined }) });
    await save(old); packs = packs.map(p => p.key === key ? old : p);
  });
  const remove = key => change('excluir ' + key, async () => { await idb('packs', 'readwrite', s => s.delete(key)); packs = packs.filter(p => p.key !== key); });
  const restoreOriginal = () => change('restaurar originais', async () => { for (const p of packs) { p.on = 0; await save(p); } });

  /* conflitos: mesmo campo do mesmo ID com valores diferentes */
  function fields(pk) {
    const m = merged([pk]), o = new Map();
    for (const id in m.teams) for (const k of ['name', 'short', 'colors', 'badgeData', 'kits']) if (m.teams[id][k]) o.set(id + ' · ' + k.replace('Data', ''), JSON.stringify(m.teams[id][k]));
    for (const id in m.stadiums) o.set(id + ' · stadium', m.stadiums[id]);
    for (const id in m.players) o.set(id + ' · player', JSON.stringify(m.players[id]));
    for (const id in m.squads) o.set(id + ' · squad', JSON.stringify(m.squads[id]));
    for (const id in m.transfers) o.set(id + ' · transfer', m.transfers[id]);
    for (const id in m.comps) for (const k in m.comps[id]) o.set(id + ' · ' + k, m.comps[id][k]);
    return o;
  }
  function conflicts(pk) {
    const mine = fields(pk), out = [];
    for (const other of active()) { if (other.key === pk.key || other.manifest.id === pk.manifest.id) continue; const f = fields(other); for (const [k, v] of mine) if (f.has(k) && f.get(k) !== v) out.push({ with: other.manifest.name, field: k }); }
    return out;
  }
  function stats(pk) {
    const known = id => BYID[id];
    const teams = new Set([...pk.teams.map(t => t.id), ...pk.stadiums.map(s => s.team), ...Object.keys(pk.players.squads)]);
    const nSquad = Object.values(pk.players.squads).reduce((a, x) => a + x.length, 0);
    const players = new Set([...pk.players.edits.map(e => e.id), ...pk.players.transfers.map(t => t.id)]).size + nSquad;
    let unknown = 0; for (const id of teams) if (!known(id)) unknown++; for (const c of pk.competitions) if (!compObj(c.id)) unknown++;
    return { clubs: [...teams].filter(known).length, players, comps: pk.competitions.filter(c => compObj(c.id)).length, unknown };
  }

  /* ---- importação ---- */
  const str = (v, n) => typeof v === 'string' ? v.replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n) || undefined : undefined;
  const col = v => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : undefined;
  const num = (v, a, b) => Number.isFinite(+v) && +v ? Math.round(Math.min(b, Math.max(a, +v))) : undefined;
  const idStr = v => typeof v === 'string' && /^[A-Za-z0-9._:\-]{1,90}$/.test(v) ? v : undefined;
  const arr = (v, n) => { if (v == null) return []; if (!Array.isArray(v) || v.length > n) throw new Error('zip-corrupt'); return v.filter(x => x && typeof x === 'object'); };
  const obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  function dims(b) { /* lê o tamanho no cabeçalho, sem decodificar */
    const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
    if (b.length > 24 && v.getUint32(0) === 0x89504e47) return ['png', v.getUint32(16), v.getUint32(20)];
    if (b.length > 4 && b[0] === 0xff && b[1] === 0xd8) { let p = 2; while (p + 9 < b.length) { if (b[p] !== 0xff) return null; const m = b[p + 1]; if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return ['jpeg', v.getUint16(p + 7), v.getUint16(p + 5)]; if (m === 0xff) { p++; continue; } p += 2 + v.getUint16(p + 2); } return null; }
    if (b.length > 30 && v.getUint32(0) === 0x52494646 && v.getUint32(8) === 0x57454250) { const k = String.fromCharCode(b[12], b[13], b[14], b[15]); if (k === 'VP8X') return ['webp', 1 + (b[24] | b[25] << 8 | b[26] << 16), 1 + (b[27] | b[28] << 8 | b[29] << 16)]; if (k === 'VP8L') { const x = v.getUint32(21, true); return ['webp', 1 + (x & 16383), 1 + (x >> 14 & 16383)]; } if (k === 'VP8 ') return ['webp', v.getUint16(26, true) & 16383, v.getUint16(28, true) & 16383]; }
    return null;
  }
  /* toda imagem é redesenhada em canvas, com tamanho reduzido para celulares fracos */
  async function image(bytes, max) {
    const d = dims(bytes); if (!d || !d[1] || !d[2] || d[1] > 2048 || d[2] > 2048) throw new Error('img');
    const url = URL.createObjectURL(new Blob([bytes], { type: 'image/' + d[0] }));
    try {
      const im = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('img')); i.src = url; });
      const k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k));
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      const out = c.toDataURL('image/webp', 0.9); return out.startsWith('data:image/webp') ? out : c.toDataURL('image/png');
    } finally { URL.revokeObjectURL(url); }
  }
  const sizeFor = p => p.startsWith('badges/') ? 160 : p.startsWith('competition_logos/') ? 160 : p.startsWith('cover') ? 480 : 256;
  async function parse(buf, progress) {
    const files = DPZ.open(buf), map = new Map(files.map(f => [f.name, f]));
    const json = name => { const f = map.get(name); if (!f) return null; try { return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(f.read()).replace(/^\ufeff/, '')); } catch (e) { if (e.message === 'zip-corrupt') throw e; throw new Error(name === 'manifest.json' ? 'manifest' : 'zip-corrupt'); } };
    const man = json('manifest.json'); if (!man || !str(man.name, 40) || !str(String(man.version || ''), 10)) throw new Error('manifest');
    const vers = Array.isArray(man.gameVersions) ? man.gameVersions.map(String) : []; if (!vers.length) throw new Error('manifest');
    if (!vers.some(v => v === GAMEVER || v === '1.x' || v.startsWith(GAMEVER + '.'))) throw new Error('version');
    const manifest = { id: idStr(man.id) || 'pack.' + slug(man.name + '-' + (man.author || '')), name: str(man.name, 40), author: str(man.author, 40) || '', description: str(man.description, 300) || '', version: str(String(man.version), 10), gameVersions: vers.slice(0, 8).map(v => v.slice(0, 8)), created: str(man.created, 30) || '', cover: str(man.cover, 80) || '' };
    const images = {}; const imgs = files.filter(f => !f.name.endsWith('.json'));
    for (let i = 0; i < imgs.length; i++) { images[imgs[i].name] = await image(imgs[i].read(), sizeFor(imgs[i].name)); if (progress) progress((i + 1) / (imgs.length + 1)); if (i % 8 === 7) await new Promise(r => setTimeout(r)); }
    const ref = p => typeof p === 'string' && images[p] ? p : undefined;
    const kit = k => { k = obj(k); const o = { shirt: col(k.shirt), detail: col(k.detail), shorts: col(k.shorts), socks: col(k.socks), image: ref(k.image) }; return Object.values(o).some(Boolean) ? o : undefined; };
    const teams = arr(json('teams.json'), 1500).map(t => ({ id: idStr(t.id), name: str(t.name, 40), short: str(t.short, 4) && str(t.short, 4).toUpperCase(), colors: Array.isArray(t.colors) && col(t.colors[0]) && col(t.colors[1]) ? [col(t.colors[0]), col(t.colors[1])] : undefined, badge: ref(t.badge), stadium: str(t.stadium, 40), kits: t.kits ? { home: kit(obj(t.kits).home), away: kit(obj(t.kits).away) } : undefined })).filter(t => t.id);
    const pj = obj(json('players.json'));
    const pl1 = q => ({ firstName: str(q.firstName, 24), lastName: str(q.lastName, 24), pos: POS.includes(q.pos) ? q.pos : undefined, ovr: num(q.ovr, 35, 97), age: num(q.age, 16, 42), nat: NATIONS[q.nat] ? q.nat : undefined });
    const squads = {}; for (const [k, v] of Object.entries(obj(pj.squads)).slice(0, 1500)) if (idStr(k)) squads[k] = arr(v, 30).map(pl1).filter(q => q.lastName);
    const players = { edits: arr(pj.edits, 20000).map(e => Object.assign(pl1(e), { id: idStr(e.id) })).filter(e => e.id), transfers: arr(pj.transfers, 3000).map(t => ({ id: idStr(t.id), to: idStr(t.to) })).filter(t => t.id && t.to), squads };
    for (const e of players.edits) for (const k in e) if (e[k] === undefined) delete e[k];
    for (const t of teams) for (const k in t) if (t[k] === undefined) delete t[k];
    const competitions = arr(json('competitions.json'), 200).map(c => ({ id: idStr(c.id), name: str(c.name, 40), logo: ref(c.logo) })).filter(c => c.id);
    const stadiums = arr(json('stadiums.json'), 1500).map(s => ({ team: idStr(s.team), name: str(s.name, 40) })).filter(s => s.team && s.name);
    if (!teams.length && !competitions.length && !stadiums.length && !players.edits.length && !players.transfers.length && !Object.keys(squads).length) throw new Error('zip-corrupt');
    if (progress) progress(1);
    return { key: 'dp' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), on: 0, manifest, teams, players, competitions, stadiums, images };
  }
  function toZip(pk) {
    const enc = new TextEncoder(), files = [], names = {};
    const j = (n, v) => files.push([n, enc.encode(JSON.stringify(v, null, 1))]);
    const fileFor = path => { if (!path || !pk.images[path]) return undefined; if (!names[path]) { const [head, b64] = pk.images[path].split(','); const ext = /webp/.test(head) ? 'webp' : /png/.test(head) ? 'png' : 'jpg'; names[path] = path.replace(/\.(png|jpe?g|webp)$/i, '') + '.' + ext; files.push([names[path], Uint8Array.from(atob(b64), c => c.charCodeAt(0))]); } return names[path]; };
    const teams = pk.teams.map(t => { const o = Object.assign({}, t); if (o.badge) o.badge = fileFor(o.badge); if (o.kits) { o.kits = {}; for (const k of ['home', 'away']) if (t.kits[k]) o.kits[k] = Object.assign({}, t.kits[k], t.kits[k].image ? { image: fileFor(t.kits[k].image) } : {}); } return o; });
    const comps = pk.competitions.map(c => Object.assign({}, c, c.logo ? { logo: fileFor(c.logo) } : {}));
    const man = Object.assign({}, pk.manifest); if (man.cover) man.cover = fileFor(man.cover) || '';
    j('manifest.json', man); j('teams.json', teams); j('players.json', pk.players); j('competitions.json', comps); j('stadiums.json', pk.stadiums);
    return DPZ.write(files);
  }
  const blank = name => ({ key: 'dp' + Date.now().toString(36), on: 0, manifest: { id: 'pack.user-' + Date.now().toString(36), name, author: '', description: '', version: '1', gameVersions: [GAMEVER], created: new Date().toISOString().slice(0, 10), cover: '' }, teams: [], players: { edits: [], transfers: [], squads: {} }, competitions: [], stadiums: [], images: {} });

  return { ready, list: () => packs.slice().sort((a, b) => a.manifest.name.localeCompare(b.manifest.name)), find, add, revert, toggle, remove, restoreOriginal, conflicts, stats, parse, toZip, blank, image, apply, strip, structural, backups, restoreBackup,
    logo: id => logos[id] || null, logos: () => logos, orig: n => REV[n] || n, comps: compIds, compObj, clubs: () => Object.keys(BYID), idOf: clubId, current: () => curG };
})();
