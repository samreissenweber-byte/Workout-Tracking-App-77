/* Offline cache: serves the app instantly, refreshes files in the background. */
var CACHE = 'weighted-tracker-v1';
var FILES = ['./', 'index.html', 'chart.umd.js', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(FILES); }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){ return k !== CACHE; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e){
  var r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.indexOf('/api/') !== -1) return;
  e.respondWith(caches.match(r, {ignoreSearch:true}).then(function(hit){
    var net = fetch(r).then(function(res){
      if (res.ok) { var copy = res.clone(); caches.open(CACHE).then(function(c){ c.put(r, copy); }); }
      return res;
    }).catch(function(){ return hit; });
    return hit || net;
  }));
});
