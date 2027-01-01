// Leitura interna AETHER X1 — página pública dentro do sistema, sem login.
// Allowlist fechada de hosts públicos; nunca encaminha cookies/senha,
// remove scripts/formulários e limita tamanho/tempo. Banco/WhatsApp/Gmail
// NÃO entram: login só na janela nativa da APK.
const HOSTS = new Set([
  'www.youtube.com','youtube.com','www.google.com','google.com',
  'www.tiktok.com','tiktok.com','x.com','www.facebook.com','facebook.com',
  'www.instagram.com','instagram.com','www.netflix.com','netflix.com',
  'nubank.com.br','www.nubank.com.br','www.bancointer.com.br','bancointer.com.br',
  'www.itau.com.br','itau.com.br','banco.bradesco','www.banco.bradesco',
  'github.com','www.notion.so','notion.so','todoist.com','www.todoist.com',
  'pt.wikipedia.org','en.wikipedia.org','open.spotify.com','web.telegram.org',
  'maps.google.com',
  'www.mercadolivre.com.br','mercadolivre.com.br','shopee.com.br','www.shopee.com.br',
  'www.amazon.com.br','amazon.com.br','www.magazineluiza.com.br','magazineluiza.com.br',
  'www.ifood.com.br','ifood.com.br','www.olx.com.br','olx.com.br','www.waze.com','waze.com',
  'www.clickbus.com.br','clickbus.com.br','www.doctoralia.com.br','doctoralia.com.br',
  'www.drogasil.com.br','drogasil.com.br','www.duolingo.com','duolingo.com',
  'www.coursera.org','coursera.org','www.udemy.com','udemy.com','www.deepl.com','deepl.com',
  'smallpdf.com','www.smallpdf.com','wetransfer.com','www.wetransfer.com',
  'www.correios.com.br','correios.com.br','trello.com','www.trello.com',
  'moovitapp.com','www.moovitapp.com','www.khanacademy.org','khanacademy.org',
  'discord.com','www.discord.com','www.canva.com','canva.com','www.notion.com','notion.com',
  'www.mercadopago.com.br','mercadopago.com.br','wise.com','www.wise.com',
  'www.serasa.com.br','serasa.com.br','wellhub.com','www.wellhub.com',
  'translate.google.com','outlook.live.com','www.outlook.com',
]);
function clean(html, base) {
  let out = String(html || '');
  out = out.replace(/<script[\s\S]*?<\/script>/gi, '')
           .replace(/<iframe[\s\S]*?<\/iframe>/gi, '')
           .replace(/<form[\s\S]*?<\/form>/gi, '')
           .replace(/<(object|embed|base)[^>]*>/gi, '')
           .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
           .replace(/(href|src|action)\s*=\s*(["'])\s*javascript:[^"']*\2/gi, '$1="#"');
  if (/<head[^>]*>/i.test(out)) out = out.replace(/<head([^>]*)>/i, '<head$1><base href="' + base + '">');
  else out = '<base href="' + base + '">' + out;
  return out;
}
module.exports = async (req, res) => {
  if (req.method !== 'GET') return res.status(405).json({ error: 'method_not_allowed' });
  let target;
  try { target = new URL(String((req.query || {}).url || '')); } catch (e) {
    return res.status(400).json({ error: 'bad_url' });
  }
  if (target.protocol !== 'https:' || !HOSTS.has(target.hostname)) {
    return res.status(400).json({ error: 'host_not_allowed' });
  }
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 8000);
    const r = await fetch(target.toString(), {
      redirect: 'follow', signal: ctrl.signal,
      headers: { 'User-Agent': 'AETHER-X1/1.0 leitura interna', 'Accept': 'text/html' }
    });
    clearTimeout(timer);
    const finalHost = new URL(r.url || target.toString()).hostname;
    if (!HOSTS.has(finalHost)) return res.status(502).json({ error: 'redirect_not_allowed' });
    const type = r.headers.get('content-type') || '';
    if (!/text\/html/i.test(type)) return res.status(502).json({ error: 'not_html' });
    const text = (await r.text()).slice(0, 1500000);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Content-Security-Policy', "sandbox; default-src 'none'; img-src https: data:; style-src https: 'unsafe-inline'; font-src https: data:");
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 's-maxage=600, stale-while-revalidate=1800');
    return res.status(200).send(clean(text, target.origin + '/'));
  } catch (e) {
    return res.status(502).json({ error: 'reader_unreachable' });
  }
};
module.exports._clean = clean;
module.exports._hosts = HOSTS;
