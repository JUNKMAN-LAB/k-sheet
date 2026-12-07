// Kシートの留守番係(サービスワーカー)
// 一度読んだファイルをスマホの中の倉庫(キャッシュストレージ)に取っておき、圏外のときは倉庫から出す。
// 自分のサイト(junkman-lab.github.io/k-sheet)以外の通信には一切関わらない。
// Kシートを直して部品が変わったときは VERSION を上げる → 古い倉庫を捨てて入れ替わる。
const VERSION = 'ksheet-v1';

// 必ず取っておくもの(小さいファイル)
const SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './vendor/tesseract/tesseract.min.js',
  './vendor/tesseract/worker.min.js'
];

// 読み取りに使う大きいファイル(辞書と認識エンジン)。失敗しても次の機会に取り直す
const LANG = ['./vendor/lang/jpn.traineddata.gz', './vendor/lang/eng.traineddata.gz'];

// この端末が SIMD(まとめて計算する機能)に対応しているかで、使う認識エンジンが変わる
function coreFile() {
  const simd = WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123,
    3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11]));
  return simd ? './vendor/tesseract-core/tesseract-core-simd-lstm.wasm.js'
              : './vendor/tesseract-core/tesseract-core-lstm.wasm.js';
}

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    await cache.addAll(SHELL);
    // 大きいファイルは1つずつ。失敗しても入れ替えは止めない
    await Promise.all(LANG.concat([coreFile()]).map(u => cache.add(u).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);
  // 自分のサイト以外・GET 以外には手を出さない(ブラウザにそのまま任せる)
  if (req.method !== 'GET' || url.origin !== location.origin) return;

  if (req.mode === 'navigate') {
    // ページ本体:ネット優先(新しい版を取りにいく)、圏外なら倉庫から
    e.respondWith((async () => {
      try {
        const res = await fetch(req);
        if (res.ok) {
          const cache = await caches.open(VERSION);
          await cache.put('./index.html', res.clone());
        }
        return res;
      } catch (err) {
        return (await caches.match('./index.html')) || Response.error();
      }
    })());
    return;
  }

  // 部品・辞書・アイコン:倉庫優先、なければ取りにいって倉庫へ入れる
  e.respondWith((async () => {
    const hit = await caches.match(req);
    if (hit) return hit;
    const res = await fetch(req);
    if (res.ok) {
      const cache = await caches.open(VERSION);
      await cache.put(req, res.clone());
    }
    return res;
  })());
});
