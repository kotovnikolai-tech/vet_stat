// service worker: показывает уведомления и открывает приложение по тапу
self.addEventListener('install', function(e){ self.skipWaiting(); });
self.addEventListener('activate', function(e){ e.waitUntil(self.clients.claim()); });

self.addEventListener('notificationclick', function(event){
    event.notification.close();
    event.waitUntil((async function(){
        const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
        if (all.length) { return all[0].focus(); }
        return self.clients.openWindow('/');
    })());
});
