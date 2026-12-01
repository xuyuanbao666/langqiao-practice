const scope = new URL(self.registration.scope).pathname;
const prefix = "qiaolian:" + scope + ":";
const cacheName = prefix + "v1.0.0";
const paths = ["./", "./index.html", "./app.css", "./art.js", "./app.js", "./judge.js", "./worker.js", "./problems.json", "./manifest.webmanifest", "./media/icon-192.png", "./media/icon-512.png", "./vendor/skulpt.min.js", "./vendor/skulpt-stdlib.js"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(cacheName).then(c=>c.addAll(paths)).then(()=>self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k=>k.startsWith(prefix) && k!==cacheName).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if(e.request.method!=="GET" || new URL(e.request.url).origin!==self.location.origin) return;
  const url=new URL(e.request.url);
  const index=new URL("./index.html",self.registration.scope);
  const appPage=url.pathname===scope || url.pathname===index.pathname;
  const key=e.request.mode==="navigate" && appPage ? index.href : e.request;
  e.respondWith(caches.open(cacheName).then(async c=>(await c.match(key)) || fetch(e.request)));
});
