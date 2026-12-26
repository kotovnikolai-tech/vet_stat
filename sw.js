// service worker: локальные напоминания + приём облачных пушей (FCM)
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');

firebase.initializeApp({
    apiKey: "AIzaSyDgZ2lD37uEgg0kxjVmGaw78pHnLZHe-BU",
    authDomain: "luna-28edc.firebaseapp.com",
    projectId: "luna-28edc",
    storageBucket: "luna-28edc.firebasestorage.app",
    messagingSenderId: "60839338084",
    appId: "1:60839338084:web:edfc222dc27a89f57f7f71"
});

const messaging = firebase.messaging();
messaging.onBackgroundMessage(function(payload){
    const n = payload.notification || {};
    self.registration.showNotification(n.title || 'Ветеринарные листы', {
        body: n.body || '',
        tag: 'vet-reminders'
    });
});

self.addEventListener('install', function(e){ self.skipWaiting(); });
self.addEventListener('activate', function(e){ e.waitUntil(self.clients.claim()); });

self.addEventListener('notificationclick', function(event){
    event.notification.close();
    event.waitUntil((async function(){
        const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
        if (all.length) { return all[0].focus(); }
        return self.clients.openWindow('./');
    })());
});
