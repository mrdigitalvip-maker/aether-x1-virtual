// E-mail nativo AETHER X1 — relay FECHADO ate ter autenticacao (v26).
// Sem provedor configurado: 501 honesto, app mantem envio preparado (mailto).
// Com provedor, ainda exige EMAIL_RELAY_TOKEN (header x-aether-email-token):
// o frontend publico nao tem esse token, entao ninguem usa o relay como
// spam gratis. Ligar de verdade quando houver login/auth no servidor:
//  1) Dominio aetherx1.com na Cloudflare + Email Routing (receber gratis).
//  2) Conta Resend gratis + dominio verificado.
//  3) Envs na Vercel: RESEND_API_KEY, EMAIL_FROM e EMAIL_RELAY_TOKEN.
const crypto = require('crypto');
const hits = new Map();
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
function limited(ip) {
  if (hits.size > 5000) hits.clear();
  const now = new Date();
  const day = now.toISOString().slice(0, 10);
  const minute = day + 'T' + now.getUTCHours() + ':' + now.getUTCMinutes();
  const bump = (key, cap) => { const n = (hits.get(key) || 0) + 1; hits.set(key, n); return n > cap; };
  return bump('day|' + ip + '|' + day, 10) || bump('min|' + ip + '|' + minute, 3);
}
function tokenOk(req) {
  const expected = process.env.EMAIL_RELAY_TOKEN;
  if (!expected) return false;
  const given = String(req.headers['x-aether-email-token'] || '');
  const a = Buffer.from(given), b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
function sameOrigin(req) {
  const origin = req.headers.origin || req.headers.referer;
  if (!origin) return false; /* relay exige origem conhecida + token */
  try { return new URL(origin).host === req.headers.host; } catch (e) { return false; }
}
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'method_not_allowed' });
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from) return res.status(501).json({ configured: false, error: 'email_provider_not_configured' });
  if (!sameOrigin(req)) return res.status(403).json({ error: 'cross_origin_not_allowed' });
  if (!tokenOk(req)) return res.status(401).json({ error: 'email_relay_requires_auth' });
  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'local').split(',')[0].trim().slice(0, 64);
  if (limited(ip)) return res.status(429).json({ error: 'email_rate_limit' });
  const { to, subject, text, replyTo } = (req.body && typeof req.body === 'object') ? req.body : {};
  if (typeof to !== 'string' || !EMAIL_RE.test(to.trim()) || to.trim().length > 200)
    return res.status(400).json({ error: 'invalid_to' });
  if (typeof subject !== 'string' || !subject.trim() || subject.length > 200)
    return res.status(400).json({ error: 'invalid_subject' });
  if (typeof text !== 'string' || !text.trim() || text.length > 8000)
    return res.status(400).json({ error: 'invalid_text' });
  if (replyTo !== undefined && (typeof replyTo !== 'string' || !EMAIL_RE.test(replyTo.trim())))
    return res.status(400).json({ error: 'invalid_reply_to' });
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key },
      body: JSON.stringify({ from, to: [to.trim()], subject: subject.trim(),
        text, reply_to: replyTo ? replyTo.trim() : undefined })
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) return res.status(502).json({ error: 'email_upstream_error', status: r.status });
    return res.status(200).json({ configured: true, sent: true, id: data.id || null });
  } catch (e) {
    return res.status(502).json({ error: 'email_upstream_unreachable' });
  }
};
