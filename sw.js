// Iqra offline support: keeps the app and anything you've opened so it works with weak signal
const V='iqra-v168';
const CORE=['./','index.html','manifest.json','icon-192.png','icon-180.png','data/surahs.json','data/words.json','data/phrases.json','data/meta.json','data/audio.json','data/min.json','data/qv.json','data/fusha.json','data/duas.json','data/fv.json','data/say.json','data/amb.json','audio/intro.mp3'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).catch(()=>{}));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!=='iqra-til'&&k!=='iqra-tr'&&!k.startsWith('tilawa')).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||r.headers.has('range'))return;
  const u=new URL(r.url);
  if(u.origin!==self.location.origin)return; // streamed qaris go straight to EveryAyah
  if(u.pathname.endsWith('/sw.js'))return; // the version check must never see a saved copy
  // the Quran listener keeps its own saved copy, so app updates never make people download it again
  if(/\/til\/(models|reference)\//.test(u.pathname))return;
  if(u.pathname.includes('/tr/m/'))return; // the khutbah translator keeps its own copy of the languages
  if(u.pathname.includes('/tr/')){e.respondWith(caches.open('iqra-tr').then(x=>x.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok)x.put(r,res.clone());return res}))));return}
  if(u.pathname.includes('/til/')||u.pathname.includes('/data/m2/')){e.respondWith(caches.open('iqra-til').then(x=>x.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok)x.put(r,res.clone());return res}))));return}
  if(r.mode==='navigate'||u.pathname.endsWith('/')||u.pathname.endsWith('index.html')){
    e.respondWith(fetch(r,{cache:'no-cache'}).then(res=>{const c=res.clone();caches.open(V).then(x=>x.put(r,c));return res}).catch(()=>caches.match(r).then(m=>m||caches.match('index.html'))));return}
  // lesson files: newest first, saved copy if there's no signal (or it's slow)
  if(/\/data\/[a-z-]+\.json$/.test(u.pathname)){e.respondWith(caches.match(r).then(m=>{const net=fetch(r,{cache:'no-cache'}).then(res=>{if(res.ok){const c=res.clone();caches.open(V).then(x=>x.put(r,c))}return res.ok||!m?res:m});
    return m?Promise.race([net.catch(()=>m),new Promise(k=>setTimeout(()=>k(m),3000))]):net}));return}
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const c=res.clone();caches.open(V).then(x=>x.put(r,c))}return res})))});
