/* ════════════════════════════════════════════════════════════════════
   KSAC — service worker สำหรับการแจ้งเตือนของ PWA
   สร้างให้ครู 25 ธ.ค. 2569 (ครูแจ้งว่าทำ PWA ไว้แล้ว)

   วางไฟล์นี้ไว้ "โฟลเดอร์เดียวกับไฟล์ระบบและ manifest.json"
   ระบบจะหาเจอและผูกให้เอง ไม่ต้องตั้งอะไรเพิ่ม

   🚨 ตั้งใจไม่ให้ไฟล์นี้แคชไฟล์ระบบเลย (ไม่มี fetch handler)
      เพราะถ้าแคช จะไปทับระบบตรวจเวอร์ชันใหม่ของครู แล้วกด "อัปเดตเดี๋ยวนี้"
      จะได้ไฟล์เก่าซ้ำ — ตรงนี้ห้ามแตะตามที่ครูสั่งไว้
      ไฟล์นี้ทำหน้าที่เดียวคือ "แสดงการแจ้งเตือน และพาเข้าแอปเมื่อกด"
   ════════════════════════════════════════════════════════════════════ */

self.addEventListener('install', function (e) {
  self.skipWaiting();            // ใช้ตัวใหม่ทันที ไม่ต้องรอปิดแท็บ
});

self.addEventListener('activate', function (e) {
  e.waitUntil(self.clients.claim());
});

/* กดที่การแจ้งเตือน → เปิดแอปที่เปิดค้างอยู่ ถ้าไม่มีค่อยเปิดใหม่ */
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  e.waitUntil((async function () {
    var ราก = self.registration.scope;
    var list = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (var i = 0; i < list.length; i++) {
      if (list[i].url.indexOf(ราก) === 0 && 'focus' in list[i]) return list[i].focus();
    }
    if (self.clients.openWindow) return self.clients.openWindow(ราก);
  })());
});

/* เผื่ออนาคตถ้าครูทำเซิร์ฟเวอร์ส่ง push จริง ไฟล์นี้รับได้เลยไม่ต้องแก้ */
self.addEventListener('push', function (e) {
  var ข้อมูล = { title: '📝 ถึงเวลาลงการบ้าน', body: '' };
  try { if (e.data) ข้อมูล = Object.assign(ข้อมูล, e.data.json()); } catch (err) {}
  e.waitUntil(self.registration.showNotification(ข้อมูล.title, {
    body: ข้อมูล.body || '',
    tag: ข้อมูล.tag || 'ksac-homework-reminder',
    renotify: true,
    requireInteraction: true,
    vibrate: [200, 100, 200],
  }));
});
