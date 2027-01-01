// Plugins grátis AETHER X1 — proxy leve sem chave e sem custo.
// Só o que o navegador não consegue ler direto (RSS sem CORS e Nominatim
// que exige identificação): notícias públicas BBC Brasil e lugares
// OpenStreetMap/Nominatim. Allowlist fechada, nada de Google/OAuth aqui.
const FEEDS = {
  geral: 'https://feeds.bbci.co.uk/portuguese/rss.xml',
  brasil: 'https://feeds.bbci.co.uk/portuguese/brasil/rss.xml',
  mundo: 'https://feeds.bbci.co.uk/portuguese/internacional/rss.xml',
  economia: 'https://feeds.bbci.co.uk/portuguese/economia/rss.xml'
};
const UA = 'AETHER-X1/1.0 (celular virtual AETHER Systems; plugins gratuitos)';

function decode(s) {
  return String(s || '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
    .replace(/<[^>]+>/g, '').trim();
}
function parseRss(xml, limit) {
  const items = [];
  const blocks = String(xml).match(/<item>[\s\S]*?<\/item>/g) || [];
  for (const b of blocks.slice(0, limit || 8)) {
    const pick = tag => {
      const m = b.match(new RegExp('<' + tag + '>([\\s\\S]*?)</' + tag + '>'));
      return m ? decode(m[1]) : '';
    };
    const title = pick('title'), link = pick('link');
    if (title) items.push({ title, link, at: pick('pubDate') });
  }
  return items;
}

module.exports = async (req, res) => {
  if (req.method !== 'GET') return res.status(405).json({ error: 'method_not_allowed' });
  const q = req.query || {};
  const type = String(q.type || '');
  try {
    if (type === 'news') {
      const topic = FEEDS[q.topic] ? q.topic : 'geral';
      const r = await fetch(FEEDS[topic], { headers: { 'User-Agent': UA } });
      if (!r.ok) return res.status(502).json({ error: 'news_upstream_error', status: r.status });
      const items = parseRss(await r.text(), 8);
      res.setHeader('Cache-Control', 's-maxage=900, stale-while-revalidate=1800');
      return res.status(200).json({ source: 'BBC News Brasil (RSS público)', topic, items });
    }
    if (type === 'place') {
      const query = String(q.q || '').trim().slice(0, 120);
      if (!query) return res.status(400).json({ error: 'missing_q' });
      const url = 'https://nominatim.openstreetmap.org/search?format=jsonv2&limit=3&accept-language=pt-BR&q=' +
        encodeURIComponent(query);
      const r = await fetch(url, { headers: { 'User-Agent': UA } });
      if (!r.ok) return res.status(502).json({ error: 'place_upstream_error', status: r.status });
      const data = await r.json();
      const places = (Array.isArray(data) ? data : []).map(p => ({
        name: p.display_name, lat: Number(p.lat), lon: Number(p.lon), type: p.type || ''
      }));
      res.setHeader('Cache-Control', 's-maxage=86400, stale-while-revalidate=604800');
      return res.status(200).json({ source: 'OpenStreetMap / Nominatim', places });
    }
    if (type === 'reverse') {
      const lat = Number(q.lat), lon = Number(q.lon);
      if (!isFinite(lat) || !isFinite(lon)) return res.status(400).json({ error: 'missing_coords' });
      const url = 'https://nominatim.openstreetmap.org/reverse?format=jsonv2&accept-language=pt-BR&lat=' +
        lat + '&lon=' + lon;
      const r = await fetch(url, { headers: { 'User-Agent': UA } });
      if (!r.ok) return res.status(502).json({ error: 'place_upstream_error', status: r.status });
      const d = await r.json();
      res.setHeader('Cache-Control', 's-maxage=86400, stale-while-revalidate=604800');
      return res.status(200).json({ source: 'OpenStreetMap / Nominatim', place: d.display_name || '' });
    }
    return res.status(400).json({ error: 'unknown_type' });
  } catch (e) {
    return res.status(502).json({ error: 'plugins_upstream_unreachable' });
  }
};
module.exports._parseRss = parseRss;
module.exports._feeds = FEEDS;
