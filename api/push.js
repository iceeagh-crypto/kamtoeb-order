const webpush = require('web-push');

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const publicKey = process.env.VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;

  if (!publicKey || !privateKey) {
    return res.status(500).json({ error: 'Missing VAPID keys in Vercel Environment Variables' });
  }

  webpush.setVapidDetails('mailto:kamtoeb@example.com', publicKey, privateKey);

  const { title, body, url, subscriptions } = req.body || {};
  if (!Array.isArray(subscriptions) || subscriptions.length === 0) {
    return res.status(200).json({ ok: true, sent: 0 });
  }

  const payload = JSON.stringify({
    title: title || 'คำเติบ ครัว • ออเดอร์ใหม่',
    body: body || 'มีรายการสั่งอาหารใหม่เข้ามา',
    url: url || '/kitchen.html'
  });

  const results = await Promise.allSettled(
    subscriptions.map((sub) => webpush.sendNotification(sub, payload))
  );

  const sent = results.filter((r) => r.status === 'fulfilled').length;
  return res.status(200).json({ ok: true, sent, total: subscriptions.length });
};
