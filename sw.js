self.addEventListener('push', (event) => {
  let data = { title: 'คำเติบ ครัว • ออเดอร์ใหม่', body: 'มีออเดอร์ใหม่เข้าครับ', url: '/kitchen.html' };
  try {
    if (event.data) data = Object.assign(data, event.data.json());
  } catch (e) {}

  event.waitUntil(
    Promise.all([
      self.registration.showNotification(data.title, {
        body: data.body,
        icon: '/1.PNG',
        badge: '/1.PNG',
        data: { url: data.url || '/kitchen.html' }
      }),
      navigator.setAppBadge ? navigator.setAppBadge(1).catch(() => {}) : Promise.resolve()
    ])
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  if (navigator.clearAppBadge) navigator.clearAppBadge().catch(() => {});
  const targetUrl = (event.notification.data && event.notification.data.url) || '/kitchen.html';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const client of list) {
        if (client.url.includes('kitchen.html') && 'focus' in client) {
          return client.focus();
        }
      }
      return clients.openWindow(targetUrl);
    })
  );
});
