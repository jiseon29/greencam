// 그린캠: 큰 파일(얼굴 인식 엔진·모델)을 기기에 저장해 두고 다음부터 바로 씀
const C = "greencam-v4";
const BIG = /\/(wasm|models|lib)\//;
self.addEventListener("install", e => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  if (BIG.test(u.pathname)) {
    e.respondWith(caches.open(C).then(async c => (await c.match(e.request)) || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; })));
  } else {
    // 화면 파일은 항상 서버에 새 버전이 있는지 확인 (브라우저 캐시를 건너뜀)
    e.respondWith(fetch(e.request, { cache: "no-cache" }).then(r => { if (r.ok) caches.open(C).then(c => c.put(e.request, r.clone())); return r; }).catch(() => caches.match(e.request)));
  }
});
