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

    if (type === 'weather') {
      const lat = Number(q.lat), lon = Number(q.lon);
      if (!isFinite(lat) || !isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180)
        return res.status(400).json({ error: 'missing_coords' });
      const url = 'https://api.open-meteo.com/v1/forecast?latitude=' + lat + '&longitude=' + lon +
        '&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m' +
        '&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code&timezone=auto&forecast_days=3';
      const r = await fetch(url, { headers: { 'User-Agent': UA } });
      if (!r.ok) return res.status(502).json({ error: 'weather_upstream_error', status: r.status });
      res.setHeader('Cache-Control', 's-maxage=900, stale-while-revalidate=1800');
      return res.status(200).json(await r.json());
    }
    if (type === 'wiki') {
      const term = String(q.q || '').trim().slice(0, 120);
      const lang = /^[a-z]{2}$/.test(String(q.lang || '')) ? q.lang : 'pt';
      if (!term) return res.status(400).json({ error: 'missing_q' });
      const url = 'https://' + lang + '.wikipedia.org/w/api.php?action=query&format=json' +
        '&generator=search&gsrsearch=' + encodeURIComponent(term) +
        '&gsrlimit=1&prop=extracts&exintro=1&explaintext=1';
      const r = await fetch(url, { headers: { 'User-Agent': UA } });
      if (!r.ok) return res.status(502).json({ error: 'wiki_upstream_error', status: r.status });
      res.setHeader('Cache-Control', 's-maxage=86400, stale-while-revalidate=604800');
      return res.status(200).json(await r.json());
    }
    if (type === 'cambio') {
      const from = /^[A-Z]{3}$/.test(String(q.from || '')) ? q.from : 'USD';
      const r = await fetch('https://open.er-api.com/v6/latest/' + from,
        { headers: { 'User-Agent': UA } });
      if (!r.ok) return res.status(502).json({ error: 'cambio_upstream_error', status: r.status });
      res.setHeader('Cache-Control', 's-maxage=21600, stale-while-revalidate=86400');
      return res.status(200).json(await r.json());
    }
    if (type === 'traducao') {
      const text = String(q.q || '').trim().slice(0, 480);
      const from = /^[a-z]{2}$/.test(String(q.from || '')) ? q.from : 'pt';
      const to = /^[a-z]{2}$/.test(String(q.to || '')) ? q.to : 'en';
      if (!text) return res.status(400).json({ error: 'missing_q' });
      const url = 'https://api.mymemory.translated.net/get?q=' + encodeURIComponent(text) +
        '&langpair=' + from + '|' + to;
      const r = await fetch(url, { headers: { 'User-Agent': UA } });
      if (!r.ok) return res.status(502).json({ error: 'traducao_upstream_error', status: r.status });
      res.setHeader('Cache-Control', 's-maxage=2592000, stale-while-revalidate=604800');
      return res.status(200).json(await r.json());
    }
    return res.status(400).json({ error: 'unknown_type' });
  } catch (e) {
    return res.status(502).json({ error: 'plugins_upstream_unreachable' });
  }
};
module.exports._parseRss = parseRss;
module.exports._feeds = FEEDS;
