// AURA backend leve (Vercel Serverless) v9. Chave NUNCA no frontend:
// OPENAI_API_KEY nas Environment Variables do projeto Vercel aether-x1-virtual
// (mesma chave existente; sem Supabase). Sem env: 501 e o app usa fallback local.
//
// Duas vozes super fortes (allowlist voiceChoice):
//  fem  = AURA feminina elegante/atraente, voz OpenAI "coral" (AURA_VOICE troca).
//  masc = AURA masculina grave/de presença, voz OpenAI "onyx" — a mais grave e
//         autoritária do catálogo TTS, presença de cinema sem soar robótica;
//         ash é neutra demais e ballad é suave/cantada, por isso onyx vence
//         para "chamar atenção pela voz" (AURA_VOICE_MASC troca sem código).
const PLAN_LIMITS = { X1: 20, X2: 300, X3: 1000, X4: 5000 };
const PLAN_TOKENS = { X1: 700, X2: 1200, X3: 1800, X4: 2600 };
const VOICE_LIMITS = { X1: 20, X2: 300, X3: 1000, X4: 5000 };
const VOICE_CHARS = { X1: 280, X2: 600, X3: 900, X4: 1200 };
const VOICES = {
  fem: {
    voice: () => process.env.AURA_VOICE || 'coral',
    speed: 0.96,
    instructions: 'Fale em português brasileiro natural, como uma mulher elegante, confiante e atraente. Tom acolhedor e marcante, sem exagerar, sem soar robótica ou de atendente. Ritmo levemente mais lento, pausas humanas curtas, entonação suave, presença forte, pronúncia clara. Nunca leia símbolos ou emojis.'
  },
  masc: {
    voice: () => process.env.AURA_VOICE_MASC || 'onyx',
    speed: 0.94,
    instructions: 'Fale em português brasileiro natural, como um homem de voz grave, firme e com muita presença. Tom forte, confiante e marcante, de quem comanda a sala, sem gritar e sem soar robótico. Ritmo pausado e seguro, pausas humanas curtas, pronúncia clara e peso em cada frase. Nunca leia símbolos ou emojis.'
  }
};
const hits = new Map();
function limited(bucket, ip, plan, limits) {
  const day = new Date().toISOString().slice(0, 10);
  const key = bucket + '|' + ip + '|' + day;
  const n = (hits.get(key) || 0) + 1;
  hits.set(key, n);
  return n > (limits[plan] || limits.X1);
}
function voiceChoiceOf(body) {
  const v = String((body && (body.voiceChoice || body.voice)) || 'fem').toLowerCase();
  return (v === 'masc' || v === 'masculina' || v === 'male' || v === 'onyx') ? 'masc' : 'fem';
}

async function handleTts(req, res, key, plan, ip) {
  const raw = String((req.body && (req.body.text || req.body.message)) || '')
    .replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  if (!raw) return res.status(400).json({ error: 'empty_text' });
  const choice = voiceChoiceOf(req.body);
  const cfg = VOICES[choice];
  const text = raw.slice(0, VOICE_CHARS[plan]);
  if (limited('voice', ip, plan, VOICE_LIMITS)) return res.status(429).json({ error: 'voice_plan_limit', plan });
  try {
    const r = await fetch('https://api.openai.com/v1/audio/speech', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key },
      body: JSON.stringify({
        model: process.env.OPENAI_TTS_MODEL || 'gpt-4o-mini-tts',
        voice: cfg.voice(),
        input: text,
        instructions: cfg.instructions,
        response_format: 'mp3',
        speed: cfg.speed
      })
    });
    if (!r.ok) return res.status(502).json({ error: 'tts_upstream_error', status: r.status });
    const audio = Buffer.from(await r.arrayBuffer());
    if (!audio.length) return res.status(502).json({ error: 'tts_empty_audio' });
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Content-Length', audio.length);
    res.setHeader('Cache-Control', 'private, max-age=86400');
    res.setHeader('X-Aura-Voice', cfg.voice());
    res.setHeader('X-Aura-Voice-Choice', choice);
    return res.status(200).send(audio);
  } catch (e) {
    return res.status(502).json({ error: 'tts_upstream_unreachable' });
  }
}

const KIND_GUIDE = {
  legenda: 'Crie legendas prontas para redes sociais: entregue 3 opções numeradas, curtas e fortes, com hashtags no fim de cada uma, prontas para copiar e colar. Sem explicar o processo.',
  prompt: 'Crie um prompt profissional completo e pronto para colar em qualquer IA, com objetivo, contexto, tom, formato de saída e restrições. Entregue só o prompt em bloco copiável, com um título curto antes.',
  rascunho: 'Escreva o rascunho completo pedido, pronto para usar e editar: título, corpo bem estruturado, fechamento com chamada para ação. Sem meta-comentários.',
  site: 'Crie o conteúdo de uma página de vendas: nome da oferta, headline forte, subheadline, 3 benefícios, descrição curta e chamada para comprar pelo WhatsApp. Formato simples com rótulos, pronto para virar página.',
  email: 'Escreva o e-mail completo e pronto para enviar: assunto na primeira linha, corpo direto e educado, assinatura curta.',
  nota: 'Organize em nota clara com título e tópicos.',
  lista: 'Monte a lista completa, um item por linha, prática e completa.',
  tarefa: 'Quebre em passos executáveis numerados, do primeiro ao último.',
  chat: 'Responda direto, curto e útil.'
};

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'method_not_allowed' });
  const key = process.env.OPENAI_API_KEY;
  if (!key) return res.status(501).json({ configured: false, error: 'aura_backend_not_configured' });
  const { message, plan = 'X1', memory = {}, mode = 'chat', action = '', kind = '', lang = 'pt' } = req.body || {};
  const p = PLAN_LIMITS[plan] ? plan : 'X1';
  const ip = String(req.headers['x-forwarded-for'] || 'local').split(',')[0].trim();
  if (action === 'tts' || mode === 'tts') return handleTts(req, res, key, p, ip);

  const text = String(message || '').slice(0, 3000).trim();
  if (!text) return res.status(400).json({ error: 'empty_message' });
  if (limited('chat', ip, p, PLAN_LIMITS)) return res.status(429).json({ error: 'plan_limit', plan: p });
  const k = KIND_GUIDE[kind] ? kind : 'chat';
  const facts = Array.isArray(memory.facts) ? memory.facts.slice(-8).join('; ') : '';
  const system = [
    'Você é a AURA, agente própria do AETHER X1, celular virtual da AETHER Systems, mais forte que qualquer app com plugins porque cria tudo localmente dentro do aparelho, sem conexões externas.',
    'Não é a EYVA e o Kivryn fica fora do produto; ponte Kivryn é só login/conexões opcionais.',
    'Responda SEMPRE no idioma selecionado pelo usuário: ' + String(lang).slice(0,8) + ' (pt, en, es, fr, de, it, ja, ko, zh, hi, ar, ru). Direto, curto, amigável e natural, com qualidade profissional. Ações de criar/agendar são executadas e guardadas localmente pelo app com Sim/Não; entregue o conteúdo pronto, sem fingir envio externo.',
    KIND_GUIDE[k],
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
        temperature: 0.75
      })
    });
    if (!r.ok) return res.status(502).json({ error: 'upstream_error', status: r.status });
    const data = await r.json();
    const reply = data?.choices?.[0]?.message?.content?.trim();
    if (!reply) return res.status(502).json({ error: 'empty_reply' });
    return res.status(200).json({ configured: true, plan: p, mode, kind: k, reply });
  } catch (e) {
    return res.status(502).json({ error: 'upstream_unreachable' });
  }
};
