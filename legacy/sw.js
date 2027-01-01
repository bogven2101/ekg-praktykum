/* The app moved to bogven-apps. This worker replaces the old one, drops its own caches and removes itself. */
const P=({hospodynia:"hosp",bunker:"tb"}["__APP__"]||"__APP__")+"-1.0."; /* only caches of the old address */
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith(P)).map(x=>caches.delete(x)))).then(()=>self.registration.unregister())));
