// Gra w pamięci urządzenia: działa bez internetu, a przy nowej wersji pobiera tylko zmienione pliki.
// Każdy plik leży pod swoim skrótem SHA-256 ze spis.txt, więc stare i nowe wersje się nie mieszają.
const PLIKI = 'vc-pliki', STAN = 'vc-stan', BAZA = new URL('./', self.location).href;
let stan, pobieram;
const klucz = h => BAZA + '_h/' + h;
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const skrot = async b => hex(await crypto.subtle.digest('SHA-256', b));
async function wczytaj() {
  if (!stan) { const r = await (await caches.open(STAN)).match(BAZA + '_stan'); stan = r ? await r.json() : {}; }
  return stan;
}
async function zapisz() { await (await caches.open(STAN)).put(BAZA + '_stan', new Response(JSON.stringify(stan))); }
function siec(p, ms) {
  const c = new AbortController(), t = ms && setTimeout(() => c.abort(), ms);
  return fetch(BAZA + p, { cache: 'no-store', signal: c.signal }).then(async r => {
    if (!r.ok) throw new Error(p + ' ' + r.status);
    return { b: await r.arrayBuffer(), typ: r.headers.get('content-type') || 'application/octet-stream' };
  }).finally(() => clearTimeout(t));
}
// Czy na serwerze jest nowsza wersja; false = brak internetu
async function sprawdz() {
  await wczytaj();
  try {
    const w = new TextDecoder().decode((await siec('wersja.txt?t=' + Date.now(), 4000)).b), pole = k => (w.match(new RegExp('^' + k + '=(\\S+)$', 'm')) || [])[1];
    const kod = Number(pole('kod')); if (!kod) return false;
    if (!stan.akt || stan.akt.kod < kod) {
      const { b } = await siec('spis.txt?v=' + kod, 15000); if (await skrot(b) !== pole('spis')) return false;
      const pliki = {};
      for (const l of new TextDecoder().decode(b).split('\n').slice(1)) { const m = /^([0-9a-f]{64}) \d+ (.+)$/.exec(l); if (m) pliki[m[2]] = m[1]; }
      stan.akt = { kod, pliki };
    }
    stan.gram = stan.akt.kod; await zapisz(); return true;
  } catch (e) { return false; }
}
const wersja = () => stan.pelna && stan.gram === stan.pelna.kod ? stan.pelna : stan.akt;
async function plik(p, v, ms) {
  const h = v && v.pliki[p]; if (!h) return null;
  const c = await caches.open(PLIKI), r = await c.match(klucz(h)); if (r) return r;
  const { b, typ } = await siec(p + '?v=' + v.kod, ms), nowy = () => new Response(b, { headers: { 'content-type': typ, 'content-length': b.byteLength } });
  if (await skrot(b) === h) await c.put(klucz(h), nowy()).catch(() => { });          // brak miejsca: gra dalej działa z sieci
  return nowy();
}
async function start(req) {
  const online = await sprawdz();
  if (!online && stan.pelna) { stan.gram = stan.pelna.kod; await zapisz(); }
  try { const r = await plik('index.html', wersja()); if (r) return r; } catch (e) { }
  return fetch(req);
}
async function zwykly(req, p) {
  await wczytaj(); let r = null;
  try { r = await plik(p, wersja()); } catch (e) { }
  if (!r) return fetch(req);
  const z = /^bytes=(\d+)-(\d*)$/.exec(req.headers.get('range') || ''); if (!z) return r;
  const b = await r.arrayBuffer(), a = Number(z[1]), k = z[2] ? Math.min(Number(z[2]), b.byteLength - 1) : b.byteLength - 1;
  return new Response(b.slice(a, k + 1), { status: 206, headers: { 'content-type': r.headers.get('content-type'), 'content-range': `bytes ${a}-${k}/${b.byteLength}` } });
}
// Po zainstalowaniu: cała gra do pamięci, potem sprzątanie po starych wersjach
async function wszystko(powiedz) {
  await wczytaj(); if (!stan.akt && !await sprawdz()) return;
  const v = stan.akt; if (stan.pelna && stan.pelna.kod === v.kod) return powiedz(1);
  const c = await caches.open(PLIKI), mam = new Set((await c.keys()).map(r => r.url)), lista = Object.keys(v.pliki).filter(p => p !== 'sw.js'), brak = lista.filter(p => !mam.has(klucz(v.pliki[p])));
  let i = 0, ok = lista.length - brak.length;
  await Promise.all([0, 1, 2, 3].map(async () => { while (i < brak.length) { const p = brak[i++]; await plik(p, v, 40000).catch(() => plik(p, v, 40000)).catch(() => { }); if (++ok % 20 === 0) powiedz(ok / lista.length); } }));
  const jest = new Set((await c.keys()).map(r => r.url)); if (!lista.every(p => jest.has(klucz(v.pliki[p])))) return;
  const gra = wersja(), trzymaj = new Set([...Object.values(v.pliki), ...Object.values(gra.pliki)].map(klucz));
  stan.pelna = v; if (gra !== v && gra.kod !== stan.akt.kod) stan.gram = v.kod;
  await zapisz(); for (const u of jest) if (!trzymaj.has(u)) await c.delete(u);
  powiedz(1);
}
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim().then(sprawdz)));
self.addEventListener('message', e => {
  if (e.data !== 'wszystko') return;
  pobieram = pobieram || wszystko(x => e.source && e.source.postMessage({ vc: x })).catch(() => { }).finally(() => { pobieram = null; });
  e.waitUntil(pobieram);
});
self.addEventListener('fetch', e => {
  const u = e.request.url.split(/[?#]/)[0]; if (e.request.method !== 'GET' || !u.startsWith(BAZA)) return;
  const p = decodeURIComponent(u.slice(BAZA.length));
  if (p === '' || p === 'index.html') { if (e.request.mode === 'navigate') e.respondWith(start(e.request)); return; }
  if (p === 'wersja.txt' || p === 'spis.txt' || p === 'sw.js') return;
  e.respondWith(zwykly(e.request, p));
});
