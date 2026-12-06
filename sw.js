// guarda la app en el celular para que abra sin internet
const V = "pasteleria-d015b02c4e";
const ARCH = ["./", "index.html", "movil.js", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-mask.png", "jsQR.js"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(ARCH)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
// primero lo guardado (abre al instante y sin internet); si hay internet, se baja la versión nueva para la próxima vez
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(V).then((c) => c.match(e.request, { ignoreSearch: true }).then((r) => {
    const red = fetch(e.request).then((x) => { if (x && x.ok) c.put(e.request, x.clone()); return x; }).catch(() => r);
    return r || red;
  })));
});
