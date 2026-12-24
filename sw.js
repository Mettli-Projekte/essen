/* Hält nur die öffentliche Anmeldeseite für den Start ohne Netz bereit. App und Daten verwaltet die Seite selbst. */
const LAGER = "essen-huelle-2", TEILE = ["./", "manifest.webmanifest", "symbol.png", "symbol-192.png"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(LAGER).then(c => c.addAll(TEILE))); });
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith("essen-huelle-") && n !== LAGER).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url), start = new URL("./", self.registration.scope).href; if (e.request.method !== "GET" || !TEILE.some(t => new URL(t, start).href === u.origin + u.pathname)) return;
  e.respondWith((async () => { // erst Netz (höchstens 3 s), sonst die gespeicherte Seite
    const c = await caches.open(LAGER), alt = await c.match(u.origin + u.pathname);
    try { const a = await Promise.race([fetch(e.request), new Promise((_, n) => alt && setTimeout(() => n(new Error("langsam")), 3000))]); if (a.ok) await c.put(u.origin + u.pathname, a.clone()); return a.ok || !alt ? a : alt; } catch (f) { if (alt) return alt; throw f; }
  })());
});
