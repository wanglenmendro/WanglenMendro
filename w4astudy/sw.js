/* W4astudy ohne Internet: Seite, Stile, Skripte und Schriften liegen im Speicher.
   Die Seite selbst kommt immer zuerst aus dem Netz, damit Änderungen sofort ankommen.
   Videos und Musik werden nicht gespeichert (zu gross). */
const LAGER="w4a-1";
const WICHTIG=["fonts/gabarito.woff2","affe.webp?v=1","logo.jpg","manifest.webmanifest","/favicon.png"];

async function ablegen(anfrage,antwort){
  const c=await caches.open(LAGER), u=new URL(anfrage.url||anfrage,location.href);
  if(u.search) for(const k of await c.keys()){ const a=new URL(k.url); if(a.pathname===u.pathname&&a.search!==u.search) await c.delete(k); }
  await c.put(anfrage,antwort);
}
async function vorladen(){
  const c=await caches.open(LAGER), seite=await fetch("./",{cache:"no-cache"});
  if(!seite.ok) throw new Error("Seite nicht erreichbar");
  const html=await seite.clone().text(); await c.put("./",seite);
  const teile=[...html.matchAll(/(?:src|href)="([\w./-]+\.(?:js|css)\?v=\d+)"/g)].map(m=>m[1]);
  await c.addAll([...new Set(teile.concat(WICHTIG))]);
}
self.addEventListener("install",e=>{ self.skipWaiting(); e.waitUntil(vorladen()); });
self.addEventListener("activate",e=>e.waitUntil((async()=>{
  for(const k of await caches.keys()) if(k.startsWith("w4a-")&&k!==LAGER) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener("fetch",e=>{
  const r=e.request, u=new URL(r.url);
  if(r.method!=="GET"||u.origin!==location.origin||r.headers.has("range")||/\.(mp3|mp4)$/.test(u.pathname)) return;
  if(r.mode==="navigate"){
    const netz=fetch(r).then(a=>{ if(a.ok){ const k=a.clone(); e.waitUntil(ablegen("./",k)); } return a; });
    const lager=()=>caches.match("./");
    /* sehr langsames Netz: nach 4 s die gespeicherte Seite zeigen */
    e.respondWith(Promise.race([netz.catch(async f=>{ const l=await lager(); if(l) return l; throw f; }),
      new Promise(ok=>setTimeout(async()=>{ const l=await lager(); if(l) ok(l); },4000))]));
    return;
  }
  const fest=u.search.startsWith("?v=")||/\.woff2$/.test(u.pathname);
  e.respondWith((async()=>{
    const da=await caches.match(r);
    if(da&&fest) return da;
    const netz=fetch(r).then(a=>{ if(a.ok){ const k=a.clone(); e.waitUntil(ablegen(r,k)); } return a; });
    if(da){ e.waitUntil(netz.catch(()=>{})); return da; }
    return netz;
  })());
});
