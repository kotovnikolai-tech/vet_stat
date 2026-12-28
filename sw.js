// Service worker: ветеринарные листы
// Версия кэша: при каждом обновлении сайта меняй на новую (v4, v5, ...)
const CACHE = 'vet-sheets-v3';
const SITE_URL = 'https://kotovnikolai-tech.github.io/';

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

// Страница: сначала сеть, кэш — только если сеть недоступна.
// Благодаря этому обновления сайта доезжают до устройств сами.
self.addEventListener('fetch', function(event){
    if (event.request.mode === 'navigate') {
        event.respondWith(
            fetch(event.request).then(function(res){
                const copy = res.clone();
                caches.open(CACHE).then(function(c){ c.put(event.request, copy); });
                return res;
            }).catch(function(){
                return caches.match(event.request);
            })
        );
    }
});

// Новый worker вступает в дело сразу, старые кэши вычищаем
self.addEventListener('install', function(e){ self.skipWaiting(); });
self.addEventListener('activate', function(e){
    e.waitUntil(
        caches.keys().then(function(keys){
            return Promise.all(keys.filter(function(k){ return k !== CACHE; })
                .map(function(k){ return caches.delete(k); }));
        }).then(function(){ return self.clients.claim(); })
    );
});

// Фоновые пуши от Apps Script (FCM): показываем в шторке
messaging.onBackgroundMessage(function(payload){
    const n = payload.notification || {};
    self.registration.showNotification(n.title || 'Ветеринарные листы', {
        body: n.body || '',
        tag: 'vet-reminders'
    });
});

// Клик по уведомлению открывает или поднимает приложение
self.addEventListener('notificationclick', function(event){
    event.notification.close();
    event.waitUntil(
        self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function(list){
            for (let i = 0; i < list.length; i++) {
                if ('focus' in list[i]) return list[i].focus();
            }
            return self.clients.openWindow(SITE_URL);
        })
    );
});
