// AURA backend leve (Vercel Serverless). Chave NUNCA no frontend:
// configure OPENAI_API_KEY nas Environment Variables do projeto Vercel
// aether-x1-virtual (pode ser a MESMA chave OpenAI já existente; sem criar
// outra e sem passar pelo Supabase). Sem a env, responde 501 e o app usa
// o fallback local honesto da AURA (speechSynthesis), sem fingir voz premium.
//
// Voz da AURA: OpenAI TTS, modelo econômico e direcionável por instruções
// (OPENAI_TTS_MODEL, padrão gpt-4o-mini-tts), voz feminina quente/elegante
// "coral" (AURA_VOICE permite trocar sem editar código, ex. shimmer/nova/marin).
const PLAN_LIMITS = { X1: 20, X2: 300, X3: 1000, X4: 5000 };
const PLAN_TOKENS = { X1: 350, X2: 700, X3: 1100, X4: 1600 };
const VOICE_LIMITS = { X1: 20, X2: 300, X3: 1000, X4: 5000 };      // falas/dia (best-effort)
const VOICE_CHARS = { X1: 280, X2: 600, X3: 900, X4: 1200 };        // caracteres por fala
const AURA_VOICE_INSTRUCTIONS = [
  'Fale em português brasileiro natural, como uma mulher elegante e calma.',
  'Tom atraente e acolhedor, sem exagerar e sem soar robótica ou de atendente.',
  'Ritmo levemente mais lento que o normal, pausas humanas curtas entre frases,',
  'entonação suave, presença confiante, pronúncia clara. Nunca leia símbolos ou emojis.'
].join(' ');
const hits = new Map(); // best-effort por instância; limite fino fica no app

function limited(bucket, ip, plan, limits) {
  const day = new Date().toISOString().slice(0, 10);
  const key = bucket + '|' + ip + '|' + day;
  const n = (hits.get(key) || 0) + 1;
  hits.set(key, n);
  return n > (limits[plan] || limits.X1);
}

async function handleTts(req, res, key, plan, ip) {
  const raw = String((req.body && (req.body.text || req.body.message)) || '')
    .replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  if (!raw) return res.status(400).json({ error: 'empty_text' });
  const text = raw.slice(0, VOICE_CHARS[plan]);
  if (limited('voice', ip, plan, VOICE_LIMITS)) {
    return res.status(429).json({ error: 'voice_plan_limit', plan });
  }
  try {
    const r = await fetch('https://api.openai.com/v1/audio/speech', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key },
      body: JSON.stringify({
        model: process.env.OPENAI_TTS_MODEL || 'gpt-4o-mini-tts',
        voice: process.env.AURA_VOICE || 'coral',
        input: text,
        instructions: AURA_VOICE_INSTRUCTIONS,
        response_format: 'mp3',
        speed: 0.96
      })
    });
    if (!r.ok) return res.status(502).json({ error: 'tts_upstream_error', status: r.status });
    const audio = Buffer.from(await r.arrayBuffer());
    if (!audio.length) return res.status(502).json({ error: 'tts_empty_audio' });
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Content-Length', audio.length);
    res.setHeader('Cache-Control', 'private, max-age=86400');
    res.setHeader('X-Aura-Voice', process.env.AURA_VOICE || 'coral');
    return res.status(200).send(audio);
  } catch (e) {
    return res.status(502).json({ error: 'tts_upstream_unreachable' });
  }
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'method_not_allowed' });
  const key = process.env.OPENAI_API_KEY;
  if (!key) return res.status(501).json({ configured: false, error: 'aura_backend_not_configured' });
  const { message, plan = 'X1', memory = {}, mode = 'chat', action = '' } = req.body || {};
  const p = PLAN_LIMITS[plan] ? plan : 'X1';
  const ip = String(req.headers['x-forwarded-for'] || 'local').split(',')[0].trim();

  if (action === 'tts' || mode === 'tts') return handleTts(req, res, key, p, ip);

  const text = String(message || '').slice(0, 2000).trim();
  if (!text) return res.status(400).json({ error: 'empty_message' });
  if (limited('chat', ip, p, PLAN_LIMITS)) return res.status(429).json({ error: 'plan_limit', plan: p });

  const facts = Array.isArray(memory.facts) ? memory.facts.slice(-8).join('; ') : '';
  const system = [
    'Você é a AURA, agente própria do AETHER X1, celular virtual da AETHER Systems.',
    'Não é a EYVA e o Kivryn fica fora do produto; ponte Kivryn é só login/conexões opcionais.',
    'Responda em português brasileiro direto, curto e útil. Ações de criar/agendar são executadas localmente pelo app com Sim/Não; não finja ter executado o que não executou.',
    memory.name ? 'Nome do usuário: ' + String(memory.name).slice(0, 60) + '.' : '',
    facts ? 'Memória local compartilhada pelo app: ' + facts : ''
  ].filter(Boolean).join(' ');

  try {
    const r = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        messages: [{ role: 'system', content: system }, { role: 'user', content: text }],
        max_tokens: PLAN_TOKENS[p],
        temperature: 0.7
      })
    });
    if (!r.ok) return res.status(502).json({ error: 'upstream_error', status: r.status });
    const data = await r.json();
    const reply = data?.choices?.[0]?.message?.content?.trim();
    if (!reply) return res.status(502).json({ error: 'empty_reply' });
    return res.status(200).json({ configured: true, plan: p, mode, reply });
  } catch (e) {
    return res.status(502).json({ error: 'upstream_unreachable' });
  }
};
