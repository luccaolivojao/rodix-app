/* ---------- filtro de imagens no aparelho: MobileNetV2 do nsfwjs (MIT) + TensorFlow.js (Apache-2.0), tudo dentro do app ---------- */
const DPIMG = (() => {
  const DIR = 'vendor/nsfw/', KEY = 'rodix-img-v1';
  const CLASSES = ['drawing', 'hentai', 'neutral', 'porn', 'sexy'];
  let loading = null, cache = null;
  /* só carrega (cerca de 4 MB) quando há imagem para conferir */
  function model() {
    return loading || (loading = (async () => {
      if (!window.tf) await new Promise((res, rej) => { const s = document.createElement('script'); s.src = DIR + 'tf.min.js'; s.onload = res; s.onerror = () => rej(new Error('img-model')); document.head.appendChild(s); });
      try { await tf.setBackend('webgl'); await tf.ready(); } catch (e) { await tf.setBackend('cpu'); await tf.ready(); }
      tf.enableProdMode();
      return tf.loadLayersModel(DIR + 'model.json');
    })().catch(e => { loading = null; console.warn(e); throw new Error('img-model'); }));
  }
  const load = url => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('img')); i.src = url; });
  async function scores(url) {
    const m = await model(), im = await load(url);
    const c = document.createElement('canvas'); c.width = c.height = 224; const x = c.getContext('2d');
    x.fillStyle = '#808080'; x.fillRect(0, 0, 224, 224); x.drawImage(im, 0, 0, 224, 224); /* fundo cinza para escudos transparentes */
    const t = tf.tidy(() => m.predict(tf.browser.fromPixels(c).toFloat().div(255).expandDims(0)));
    const v = await t.data(); t.dispose();
    return Object.fromEntries(CLASSES.map((k, i) => [k, v[i]]));
  }
  /* limites folgados com desenhos, para não barrar escudos e uniformes comuns */
  const isBad = s => s.porn >= 0.6 || s.hentai >= 0.8 || s.porn + s.hentai + s.sexy >= 0.85;
  const key = v => { let h = 2166136261; for (let i = 0; i < v.length; i++) { h ^= v.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36) + '.' + v.length.toString(36); };
  const read = () => { if (!cache) { try { cache = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { cache = {}; } } return cache; };
  const write = () => { const k = Object.keys(cache); for (const old of k.slice(0, Math.max(0, k.length - 800))) delete cache[old]; try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch (e) { } };
  /* true = pode mostrar. Erro ao carregar o modelo sobe para quem chamou: sem conferir, não passa */
  async function ok(url) {
    const k = key(url), c = read(); if (k in c) return !!c[k];
    const good = !isBad(await scores(url)); c[k] = good ? 1 : 0; write(); return good;
  }
  async function all(urls) {
    let n = 0;
    for (const u of urls) { if (!await ok(u)) return false; if (++n % 4 === 0) await new Promise(r => setTimeout(r)); }
    return true;
  }
  return { ok, all, scores, isBad };
})();
