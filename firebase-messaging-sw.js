/* Service worker do Rotina do Casal: recebe os avisos push (FCM) e mostra a notificação. */
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyB-k_uudfmykfo1ETFBaG9tTnQDde3QVD4",
  authDomain: "rotina-casal.firebaseapp.com",
  projectId: "rotina-casal",
  storageBucket: "rotina-casal.firebasestorage.app",
  messagingSenderId: "595640826786",
  appId: "1:595640826786:web:a37c63d3ec9f832dacd0fb"
});

const messaging = firebase.messaging();

// Mensagens só com "data": a notificação é montada aqui.
messaging.onBackgroundMessage(function (payload) {
  const d = payload.data || {};
  return self.registration.showNotification(d.titulo || 'Rotina do Casal', {
    body: d.corpo || '',
    icon: 'apple-touch-icon.png',
    badge: 'favicon-64.png',
    data: { url: d.url || './' }
  });
});

self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || './';
  event.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (lista) {
    for (const c of lista) { if (c.url.indexOf('rotina-casal') > -1 && 'focus' in c) return c.focus(); }
    return clients.openWindow(url);
  }));
});
