const CACHE='aether-x1-v33';
const ASSETS=['./','./index.html','./manifest.webmanifest','./robots.txt','./sitemap.xml','./icons/icon-192.png','./icons/icon-512.png','./icons/icon-maskable-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
 const url=new URL(e.request.url);
 /* v27: /api/ nunca entra no cache (resposta viva, sem dado velho) e
    cross-origin tambem nao; so o proprio app, so resposta ok. */
 if(url.origin!==self.location.origin||url.pathname.startsWith('/api/'))return;
 e.respondWith(fetch(e.request).then(r=>{
  if(r&&r.ok){const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c))}
  return r}).catch(()=>caches.match(e.request).then(hit=>hit||
   (e.request.mode==='navigate'?caches.match('./index.html'):Response.error()))))});
self.addEventListener('push',e=>{let d={title:'AURA',body:'Você tem um aviso no X1.'};
 try{d=Object.assign(d,e.data?e.data.json():{})}catch(_){if(e.data)d.body=e.data.text()}
 e.waitUntil(self.registration.showNotification('AURA · '+d.title,{body:d.body,icon:'icons/icon-192.png',badge:'icons/icon-192.png',vibrate:[80,40,80],data:{url:d.url||'./?open=notificacoes'},actions:d.actions||[{action:'open',title:'Abrir'}]}))});
self.addEventListener('notificationclick',e=>{e.notification.close();
 let url=(e.notification.data&&e.notification.data.url)||'./?open=notificacoes';
 if(e.action==='yes'||e.action==='no')url+=(url.includes('?')?'&':'?')+'decision='+e.action;
 e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{
  for(const c of list){if('focus' in c){c.navigate(url).catch(()=>{});return c.focus()}}
  return clients.openWindow(url)}))});
self.addEventListener('message',e=>{const d=e.data||{};
 if(d.type==='notify')self.registration.showNotification('AURA · '+(d.title||'Aviso'),{body:d.body||'',icon:'icons/icon-192.png',badge:'icons/icon-192.png',data:{url:d.url||'./?open=notificacoes'},actions:d.actions||[{action:'open',title:'Abrir'}]})});
