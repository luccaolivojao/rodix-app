/* ---------- escudos fictícios originais (SVG leve, desenhado a partir do ID do clube) ---------- */
const RXC_CACHE = new Map();
function rxCrest(c, size) {
  const key = c.rxc + '|' + size + '|' + c.c1 + c.c2 + c.sh; let s = RXC_CACHE.get(key); if (s) return s;
  let h = 2166136261; for (const ch of c.rxc) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  const SH = ['M20 2L37 8V22C37 33 29 41 20 44C11 41 3 33 3 22V8Z', 'M20 3a20 20 0 1 1-.01 0Z', 'M4 4H36V28L20 44L4 28Z', 'M20 2L37 12V34L20 44L3 34V12Z', 'M4 5Q20 0 36 5Q34 17 36 26Q33 39 20 44Q7 39 4 26Q6 17 4 5Z', 'M6 3H34Q37 3 37 6V28Q37 42 20 44Q3 42 3 28V6Q3 3 6 3Z'];
  const PAT = ['', 'M14 0H26V46H14Z', 'M0 0H8V46H0ZM16 0H24V46H16ZM32 0H40V46H32Z', 'M0 34L40 6V18L0 46Z', 'M20 0H40V46H20Z', 'M0 29L20 17L40 29V37L20 25L0 37Z'];
  const SYM = ['M11 33L18 22L22 28L25 24L30 33Z', 'M10 28q5-5 10 0t10 0v4q-5 5-10 0t-10 0Z', 'M20 20l2.6 5.4 5.9.8-4.3 4.1 1.1 5.9-5.3-2.8-5.3 2.8 1.1-5.9-4.3-4.1 5.9-.8Z', 'M15 36V24h-2v-4h3v2h2v-2h4v2h2v-2h3v4h-2v12Z', 'M20 19l8 10h-4l5 7H11l5-7h-4Z', 'M20 23a6 6 0 1 1-.01 0ZM19 18h2v4h-2ZM19 36h2v4h-2ZM10 28h4v2h-4ZM26 28h4v2h-4Z', 'M10 24q7 1 10 7q3-6 10-7q-2 9-10 12q-8-3-10-12Z', 'M22 18l-9 13h6l-2 9 10-14h-6Z'];
  const sh = SH[h % SH.length], pat = PAT[(h >>> 4) % PAT.length], sym = SYM[(h >>> 9) % SYM.length], id = 'rx' + (h % SH.length);
  const code = String(c.sh || '?').slice(0, 4).replace(/[&<>"']/g, ''), ink = contrast(c.c1);
  s = `<svg width="${size}" height="${Math.round(size * 1.15)}" viewBox="0 0 40 46" aria-hidden="true" style="flex:none"><clipPath id="${id}"><path d="${sh}"/></clipPath><g clip-path="url(#${id})"><path d="M0 0H40V46H0Z" fill="${c.c1}"/><path d="${pat}" fill="${c.c2}" opacity=".9"/></g><path d="${sh}" fill="none" stroke="${c.c2}" stroke-width="2.4"/><path d="${sym}" fill="${ink}" stroke="${c.c1}" stroke-width=".8"/><rect x="6" y="8" width="28" height="10" rx="2" fill="${c.c1}" stroke="${c.c2}" stroke-width=".8"/><text x="20" y="13.4" text-anchor="middle" dominant-baseline="middle" font-family="Saira Condensed, Arial Narrow, sans-serif" font-weight="800" font-size="9" fill="${ink}">${code}</text></svg>`;
  if (RXC_CACHE.size > 1500) RXC_CACHE.clear(); RXC_CACHE.set(key, s); return s;
}
