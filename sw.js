/* Escola Teológica União — funcionamento do aplicativo instalado.
   Sempre busca a versão mais nova na internet; usa a cópia guardada só quando estiver sem conexão. */
const CACHE='etu-v124';
const BASE=['./','./index.html','./app.js','./qr.js','./config.js','./supabase-etu.js','./manifest.json','./icone-192.png','./icone-512.png'];
self.addEventListener('install',e=>{ self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c=>c.addAll(BASE)).catch(()=>{})) });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE&&x.indexOf('etu-biblia')!==0).map(x=>caches.delete(x)))).then(()=>self.clients.claim())) });
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET' || u.origin!==location.origin) return;   /* banco, login e arquivos: sempre direto */
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{ const c=r.clone(); caches.open(CACHE).then(x=>x.put(e.request,c)); return r }).catch(()=>caches.match(e.request).then(r=>r||caches.match('./index.html'))));
});

/* Lembretes da escola no celular */
self.addEventListener('push',e=>{ let d={}; try{ d=e.data?e.data.json():{} }catch(_){ d={corpo:e.data&&e.data.text()} }
  try{ self.navigator.setAppBadge && self.navigator.setAppBadge() }catch(_){}
  e.waitUntil(self.registration.showNotification(d.titulo||'Escola Teológica União',{body:d.corpo||'Sentimos a sua falta. Sua próxima aula está esperando por você.',icon:'./icone-192.png',badge:'./selo-notif.png',data:{url:d.url||'./'}})) });
self.addEventListener('notificationclick',e=>{ try{ self.navigator.clearAppBadge && self.navigator.clearAppBadge() }catch(_){} e.notification.close(); const u=(e.notification.data&&e.notification.data.url)||'./';
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{ for(const c of l){ if('focus' in c) return c.focus() } return clients.openWindow(u) })) });
