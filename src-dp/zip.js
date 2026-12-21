/* ---------- DATAPACKS · ZIP (leitura e escrita, sem bibliotecas; funciona no iOS 15) ---------- */
const DPZ = (() => {
  const CRC = (() => { const t = new Int32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c; } return t; })();
  const crc32 = b => { let c = -1; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  /* inflate (RFC 1951) com teto rígido de saída: protege contra "bomba zip" */
  function inflate(src, size) {
    const out = new Uint8Array(size); let ip = 0, op = 0, bb = 0, bn = 0;
    const bad = () => { throw new Error('zip-corrupt'); };
    const bits = n => { while (bn < n) { if (ip >= src.length) bad(); bb |= src[ip++] << bn; bn += 8; } const v = bb & ((1 << n) - 1); bb >>>= n; bn -= n; return v; };
    const tree = lens => { const cnt = new Uint16Array(16), off = new Uint16Array(16), sym = new Uint16Array(lens.length); for (const l of lens) cnt[l]++; cnt[0] = 0; for (let i = 1; i < 16; i++) off[i] = off[i - 1] + cnt[i - 1]; lens.forEach((l, i) => { if (l) sym[off[l]++] = i; }); return { cnt, sym }; };
    const dec = t => { let code = 0, first = 0, idx = 0; for (let l = 1; l < 16; l++) { code |= bits(1); const c = t.cnt[l]; if (code - first < c) return t.sym[idx + code - first]; idx += c; first = (first + c) << 1; code <<= 1; } return bad(); };
    const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LE = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
    const DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], DE = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
    let last = 0;
    do {
      last = bits(1); const type = bits(2);
      if (type === 0) { bb = 0; bn = 0; if (ip + 4 > src.length) bad(); const n = src[ip] | src[ip + 1] << 8; ip += 4; if (ip + n > src.length || op + n > size) bad(); out.set(src.subarray(ip, ip + n), op); ip += n; op += n; continue; }
      let lt, dt;
      if (type === 1) { const l = []; for (let i = 0; i < 288; i++) l.push(i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8); lt = tree(l); dt = tree(new Array(30).fill(5)); }
      else if (type === 2) {
        const hl = bits(5) + 257, hd = bits(5) + 1, hc = bits(4) + 4, ord = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15], cl = new Array(19).fill(0);
        for (let i = 0; i < hc; i++) cl[ord[i]] = bits(3); const ct = tree(cl), all = [];
        while (all.length < hl + hd) { const s = dec(ct); if (s < 16) all.push( s); else { let v = 0, n; if (s === 16) { if (!all.length) bad(); v = all[all.length - 1]; n = 3 + bits(2); } else n = s === 17 ? 3 + bits(3) : 11 + bits(7); while (n--) all.push(v); } }
        lt = tree(all.slice(0, hl)); dt = tree(all.slice(hl, hl + hd));
      } else bad();
      for (;;) {
        const s = dec(lt); if (s === 256) break;
        if (s < 256) { if (op >= size) bad(); out[op++] = s; continue; }
        const i = s - 257; if (i >= 29) bad(); let len = LB[i] + bits(LE[i]); const d = dec(dt); if (d >= 30) bad(); const dist = DB[d] + bits(DE[d]);
        if (dist > op || op + len > size) bad(); while (len--) { out[op] = out[op - dist]; op++; }
      }
    } while (!last);
    if (op !== size) bad(); return out;
  }
  const LIM = { zip: 15e6, entries: 1500, file: 2e6, total: 40e6 };
  const OKPATH = /^(?:(?:manifest|teams|players|competitions|stadiums)\.json|cover\.(?:png|jpe?g|webp)|(?:badges|kits|competition_logos)\/[A-Za-z0-9_.\-]{1,64}\.(?:png|jpe?g|webp))$/;
  /* lista e valida o índice; devolve [{name, read()}] */
  function open(buf) {
    const b = new Uint8Array(buf), v = new DataView(b.buffer, b.byteOffset, b.byteLength);
    if (b.length > LIM.zip) throw new Error('zip-big'); if (b.length < 22) throw new Error('zip-corrupt');
    let e = -1; for (let i = b.length - 22; i >= Math.max(0, b.length - 65557); i--) if (v.getUint32(i, true) === 0x06054b50) { e = i; break; }
    if (e < 0) throw new Error('zip-corrupt');
    const n = v.getUint16(e + 10, true); let p = v.getUint32(e + 16, true), total = 0; if (n > LIM.entries) throw new Error('zip-big');
    const out = [], seen = new Set();
    for (let i = 0; i < n; i++) {
      if (p + 46 > b.length || v.getUint32(p, true) !== 0x02014b50) throw new Error('zip-corrupt');
      const flag = v.getUint16(p + 8, true), meth = v.getUint16(p + 10, true), crc = v.getUint32(p + 16, true), cs = v.getUint32(p + 20, true), us = v.getUint32(p + 24, true), nl = v.getUint16(p + 28, true), xl = v.getUint16(p + 30, true), cl = v.getUint16(p + 32, true), lo = v.getUint32(p + 42, true);
      const name = new TextDecoder().decode(b.subarray(p + 46, p + 46 + nl)); p += 46 + nl + xl + cl;
      if (name.startsWith('/') || name.includes('\\') || name.includes('\0') || /^[A-Za-z]:/.test(name) || name.split('/').includes('..')) throw new Error('zip-path');
      if (name.endsWith('/') || name.startsWith('__MACOSX/') || /(^|\/)(\.DS_Store|Thumbs\.db)$/.test(name)) continue;
      if (!OKPATH.test(name)) throw new Error('zip-type:' + name.slice(0, 60));
      if (seen.has(name)) throw new Error('zip-corrupt'); seen.add(name);
      if (flag & 1 || (meth !== 0 && meth !== 8)) throw new Error('zip-corrupt');
      total += us; if (us > LIM.file || total > LIM.total) throw new Error('zip-big');
      out.push({ name, read() {
        if (lo + 30 > b.length || v.getUint32(lo, true) !== 0x04034b50) throw new Error('zip-corrupt');
        const s = lo + 30 + v.getUint16(lo + 26, true) + v.getUint16(lo + 28, true); if (s + cs > b.length) throw new Error('zip-corrupt');
        const raw = b.subarray(s, s + cs), d = meth === 0 ? raw.slice() : inflate(raw, us);
        if (d.length !== us || crc32(d) !== crc) throw new Error('zip-corrupt'); return d;
      } });
    }
    return out;
  }
  function write(files) { /* [[nome, Uint8Array]] sem compressão */
    const enc = new TextEncoder(), parts = [], cen = []; let off = 0;
    const hdr = (n, f) => { const a = new Uint8Array(n); f(new DataView(a.buffer)); return a; };
    for (const [name, data] of files) {
      const nm = enc.encode(name), c = crc32(data);
      const l = hdr(30, d => { d.setUint32(0, 0x04034b50, true); d.setUint16(4, 20, true); d.setUint16(6, 0x800, true); d.setUint32(14, c, true); d.setUint32(18, data.length, true); d.setUint32(22, data.length, true); d.setUint16(26, nm.length, true); });
      parts.push(l, nm, data);
      cen.push(hdr(46, d => { d.setUint32(0, 0x02014b50, true); d.setUint16(4, 20, true); d.setUint16(6, 20, true); d.setUint16(8, 0x800, true); d.setUint32(16, c, true); d.setUint32(20, data.length, true); d.setUint32(24, data.length, true); d.setUint16(28, nm.length, true); d.setUint32(42, off, true); }), nm);
      off += 30 + nm.length + data.length;
    }
    const cs = cen.reduce((a, x) => a + x.length, 0);
    const end = hdr(22, d => { d.setUint32(0, 0x06054b50, true); d.setUint16(8, files.length, true); d.setUint16(10, files.length, true); d.setUint32(12, cs, true); d.setUint32(16, off, true); });
    const all = [...parts, ...cen, end], res = new Uint8Array(all.reduce((a, x) => a + x.length, 0)); let p = 0; for (const x of all) { res.set(x, p); p += x.length; } return res;
  }
  return { open, write, inflate, crc32, LIM };
})();
