/* Service worker — naikkan VERSION setiap kali kemas kini fail app. */
const VERSION = "arc-v1";
const SHELL = [
  "./", "index.html", "admin.html", "core.js", "menu.js", "firebase-config.js",
  "vendor/qrcode.js", "manifest.webmanifest", "icon.svg"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  // Firebase & Firestore: sentiasa rangkaian
  if (/googleapis\.com$|firebaseio\.com$|gstatic\.com$/.test(url.hostname) && !url.hostname.startsWith("fonts.")) return;

  const sameOrigin = url.origin === location.origin;
  const isPage = req.mode === "navigate" || (sameOrigin && /\.(html|js)$/.test(url.pathname));

  if (isPage) {
    // rangkaian dahulu supaya kemas kini menu/kod cepat sampai; cache bila luar talian
    e.respondWith(fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match("index.html"))));
    return;
  }
  // fon & aset: cache dahulu
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
    if (res.ok || res.type === "opaque") { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
    return res;
  })));
});
