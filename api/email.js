// E-mail nativo AETHER X1 — arquitetura grátis pronta, sem fingir envio.
// Ligar quando Bruno configurar (cliques dele, sem custo no início):
//  1) Domínio aetherx1.com na Cloudflare + Email Routing (receber grátis).
//  2) Conta Resend grátis + domínio verificado.
//  3) Envs na Vercel: RESEND_API_KEY e EMAIL_FROM (ex.: AURA <aura@aetherx1.com>).
// Sem env: 501 honesto e o app mantém o envio preparado com um clique (mailto).
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'method_not_allowed' });
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from) return res.status(501).json({ configured: false, error: 'email_provider_not_configured' });
  const { to, subject, text, replyTo } = req.body || {};
  if (!to || !subject || !text) return res.status(400).json({ error: 'missing_fields' });
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key },
      body: JSON.stringify({ from, to: [String(to).slice(0, 200)], subject: String(subject).slice(0, 200),
        text: String(text).slice(0, 8000), reply_to: replyTo ? String(replyTo).slice(0, 200) : undefined })
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) return res.status(502).json({ error: 'email_upstream_error', status: r.status });
    return res.status(200).json({ configured: true, sent: true, id: data.id || null });
  } catch (e) {
    return res.status(502).json({ error: 'email_upstream_unreachable' });
  }
};
