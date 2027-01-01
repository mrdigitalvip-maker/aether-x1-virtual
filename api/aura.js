// AURA backend leve (Vercel Serverless) v26. Chave NUNCA no frontend:
// OPENAI_API_KEY nas Environment Variables do projeto Vercel aether-x1-virtual
// (mesma chave existente; sem Supabase). Sem env: 501 e o app usa fallback local.
//
// Duas vozes com vida própria, o mais humano possível (allowlist voiceChoice):
//  fem  = "marin", a voz feminina mais natural do catálogo atual da OpenAI,
//         elegante e calorosa; reserva "coral" se a conta/modelo não aceitar.
//  masc = "cedar", a voz masculina mais natural, grave e humana;
//         reserva "onyx" (grave/de presença) no mesmo caso.
//  AURA_VOICE / AURA_VOICE_MASC trocam sem editar código. Modelo direcionável
//  gpt-4o-mini-tts segue as instruções de atuação abaixo; velocidade natural
//  (1.0) — desacelerar artificialmente é o que fazia soar robô.
const HUMAN_BASE =
  'Você é uma pessoa de verdade conversando, não um robô, não um atendente e não um narrador. ' +
  'Fale com respiração audível e natural entre frases, micro-pausas de quem pensa enquanto fala, ' +
  'variação viva de entonação, ênfase só nas palavras importantes e emoção contida de verdade. ' +
  'Ritmo de conversa real: nem arrastado, nem apressado. Frases curtas soam como fala; ' +
  'respeite a pontuação como respiro: vírgula é pausa curta, ponto é respiro, reticências é hesitação suave. ' +
  'Pronúncia brasileira clara e relaxada, sem ler símbolos, emojis, links ou marcações. ' +
  'Nunca soe sintético, metálico, monótono ou de call center.';
const VOICES = {
  fem: {
    voice: () => process.env.AURA_VOICE || 'marin',
    fallback: 'coral',
    speed: 1.0,
    instructions:
      'Fale em português brasileiro como uma mulher elegante, calorosa e viva, com presença e um sorriso na voz. ' +
      'Tom próximo, confiante e atraente sem forçar sensualidade; intimidade de quem conhece a pessoa. ' +
      'Comece suave, ganhe energia no meio da frase e termine com queda natural, como gente falando. ' + HUMAN_BASE
  },
  masc: {
    voice: () => process.env.AURA_VOICE_MASC || 'cedar',
    fallback: 'onyx',
    speed: 1.0,
    instructions:
      'Fale em português brasileiro como um homem de voz grave, firme e humana, com presença calma de quem comanda sem gritar. ' +
      'Tom seguro, próximo e marcante, peso natural nas palavras, sem voz de locutor e sem teatralidade. ' +
      'Frases assentadas, respiro entre elas, final firme e tranquilo. ' + HUMAN_BASE
  }
};
/* v26: sem autenticacao/pagamento no servidor, o plano vindo do cliente
   NAO libera limites altos. Teto conservador por IP para todo mundo
   (X1 e quem declara X2+ caem no mesmo teto seguro), para ninguem
   queimar a chave declarando CUSTOM gratis. Uso real do dono fica
   preservado pelo teto generoso; para teto maior, AURA_TRUSTED_IPS
   (IPs separados por virgula, env da Vercel) ou AURA_DAILY_*_CAP. */
const SERVER_CAPS = {
  chatDay: Number(process.env.AURA_DAILY_CHAT_CAP) || 150,
  voiceDay: Number(process.env.AURA_DAILY_VOICE_CAP) || 300,
  chatMinute: 20,
  voiceMinute: 30,
  tokens: 900,
  voiceChars: 900,
  messageChars: 2000
};
const TRUSTED_CAPS = { chatDay: 4000, voiceDay: 8000, chatMinute: 120, voiceMinute: 180, tokens: 3500, voiceChars: 3000, messageChars: 4000 };
function capsFor(ip) {
  const trusted = String(process.env.AURA_TRUSTED_IPS || '').split(',').map(x => x.trim()).filter(Boolean);
  return trusted.includes(ip) ? TRUSTED_CAPS : SERVER_CAPS;
}
const hits = new Map();
function limited(bucket, ip, cap, windowKey) {
  if (hits.size > 10000) hits.clear();
  const key = bucket + '|' + ip + '|' + windowKey;
  const n = (hits.get(key) || 0) + 1;
  hits.set(key, n);
  return n > cap;
}
function overLimit(bucket, ip, caps) {
  const now = new Date();
  const day = now.toISOString().slice(0, 10);
  const minute = day + 'T' + String(now.getUTCHours()).padStart(2, '0') + ':' + String(now.getUTCMinutes()).padStart(2, '0');
  const dayCap = bucket === 'voice' ? caps.voiceDay : caps.chatDay;
  const minCap = bucket === 'voice' ? caps.voiceMinute : caps.chatMinute;
  return limited(bucket + '-day', ip, dayCap, day) || limited(bucket + '-min', ip, minCap, minute);
}
function sameOrigin(req) {
  const origin = req.headers.origin || req.headers.referer;
  if (!origin) return true; /* sem Origin: teto por IP continua valendo */
  try { return new URL(origin).host === req.headers.host; } catch (e) { return false; }
}
/* v44: upstream com timeout e 1 retry em 5xx/rede (falha transitoria nao
   deixa a AURA muda nem a Live surda). */
async function fetchUp(url, opts) {
  let lastErr;
  for (let i = 0; i < 2; i++) {
    try {
      const r = await fetch(url, { ...opts, signal: AbortSignal.timeout(25000) });
      if (r.status >= 500 && i === 0) { await new Promise(r2 => setTimeout(r2, 600)); continue; }
      return r;
    } catch (e) { lastErr = e; if (i === 0) await new Promise(r2 => setTimeout(r2, 600)); }
  }
  throw lastErr || new Error('upstream_unreachable');
}
const LANGS = ['pt', 'en', 'es', 'fr', 'de', 'it', 'ja', 'ko', 'zh', 'hi', 'ar', 'ru'];
function cleanLang(v) { const l = String(v || 'pt').slice(0, 8).toLowerCase(); return LANGS.includes(l) ? l : 'pt'; }
function voiceChoiceOf(body) {
  const v = String((body && (body.voiceChoice || body.voice)) || 'fem').toLowerCase();
  return (v === 'masc' || v === 'masculina' || v === 'male' || v === 'onyx' || v === 'cedar') ? 'masc' : 'fem';
}

function prepareSpeechText(raw) {
  let t = String(raw || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/[*_`#>|~]/g, ' ')
    .replace(/\bUS\$\s?(\d+)/g, '$1 dólares')
    .replace(/\bR\$\s?(\d+)/g, '$1 reais')
    .replace(/\s*[-–—]\s*/g, ', ')
    .replace(/\s*;\s*/g, '. ')
    .replace(/\s+/g, ' ')
    .trim();
  if (t && !/[.!?…]$/.test(t)) t += '.';
  return t;
}

async function synth(key, cfg, voice, text, lang) {
  const langNote = lang && lang !== 'pt'
    ? ' Fale no idioma do texto (' + String(lang).slice(0, 8) + '), com a mesma naturalidade humana.'
    : '';
  return fetchUp('https://api.openai.com/v1/audio/speech', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key },
    body: JSON.stringify({
      model: process.env.OPENAI_TTS_MODEL || 'gpt-4o-mini-tts',
      voice,
      input: text,
      instructions: cfg.instructions + langNote,
      response_format: 'mp3',
      speed: cfg.speed
    })
  });
}

async function handleTts(req, res, key, caps, ip) {
  const raw = prepareSpeechText(req.body && (req.body.text || req.body.message));
  if (!raw) return res.status(400).json({ error: 'empty_text' });
  const choice = voiceChoiceOf(req.body);
  const cfg = VOICES[choice];
  const lang = cleanLang(req.body && req.body.lang);
  const text = raw.slice(0, caps.voiceChars);
  if (overLimit('voice', ip, caps)) return res.status(429).json({ error: 'voice_server_limit' });
  try {
    let voice = cfg.voice();
    let r = await synth(key, cfg, voice, text, lang);
    // voz nova pode não estar liberada na conta/modelo: cai para a reserva
    // forte da mesma opção em vez de deixar a AURA muda ou robótica local.
    if (!r.ok && voice !== cfg.fallback && (r.status === 400 || r.status === 404)) {
      voice = cfg.fallback;
      r = await synth(key, cfg, voice, text, lang);
    }
    if (!r.ok) return res.status(502).json({ error: 'tts_upstream_error', status: r.status });
    const audio = Buffer.from(await r.arrayBuffer());
    if (!audio.length) return res.status(502).json({ error: 'tts_empty_audio' });
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Content-Length', audio.length);
    res.setHeader('Cache-Control', 'private, max-age=86400');
    res.setHeader('X-Aura-Voice', voice);
    res.setHeader('X-Aura-Voice-Choice', choice);
    return res.status(200).send(audio);
  } catch (e) {
    return res.status(502).json({ error: 'tts_upstream_unreachable' });
  }
}


/* v33: transcricao no servidor (Android WebView nao tem SpeechRecognition).
   Audio base64 curto do app -> OpenAI transcriptions. Chave so em env. */
async function handleStt(req, res, key, caps, ip) {
  const b64 = req.body && req.body.audio;
  if (typeof b64 !== 'string' || b64.length < 100) return res.status(400).json({ error: 'empty_audio' });
  if (b64.length > 6000000) return res.status(413).json({ error: 'audio_too_large' });
  const mime = String((req.body && req.body.mime) || 'audio/webm').split(';')[0].toLowerCase();
  const ext = { 'audio/webm': 'webm', 'audio/mp4': 'mp4', 'audio/mpeg': 'mp3', 'audio/wav': 'wav', 'audio/x-wav': 'wav', 'audio/ogg': 'ogg', 'audio/m4a': 'm4a', 'audio/aac': 'aac', 'audio/x-m4a': 'm4a', 'audio/3gpp': '3gp', 'audio/amr': 'amr' }[mime];
  if (!ext) return res.status(400).json({ error: 'unsupported_audio' });
  if (overLimit('voice', ip, caps)) return res.status(429).json({ error: 'voice_server_limit' });
  const lang = cleanLang(req.body && req.body.lang);
  try {
    const buf = Buffer.from(b64, 'base64');
    if (buf.length < 200) return res.status(400).json({ error: 'empty_audio' });
    const send = async (model) => {
      const fd = new FormData();
      fd.append('file', new Blob([buf], { type: mime }), 'audio.' + ext);
      fd.append('model', model);
      if (lang) fd.append('language', lang);
      return fetchUp('https://api.openai.com/v1/audio/transcriptions', {
        method: 'POST', headers: { Authorization: 'Bearer ' + key }, body: fd
      });
    };
    let r = await send(process.env.OPENAI_STT_MODEL || 'gpt-4o-mini-transcribe');
    if (!r.ok && (r.status === 400 || r.status === 404)) r = await send('whisper-1');
    if (!r.ok) return res.status(502).json({ error: 'stt_upstream_error', status: r.status });
    const data = await r.json().catch(() => ({}));
    return res.status(200).json({ configured: true, mode: 'stt', text: String(data.text || '').trim() });
  } catch (e) {
    return res.status(502).json({ error: 'stt_upstream_unreachable' });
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
  chat: 'Responda como uma pessoa conversando: direto, curto, frases curtas e naturais, prontas para serem faladas em voz alta sem soar texto escrito. Sem listas longas, sem símbolos, sem enrolação.'
};

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'method_not_allowed' });
  if (!sameOrigin(req)) return res.status(403).json({ error: 'cross_origin_not_allowed' });
  const body = (req.body && typeof req.body === 'object') ? req.body : {};
  const key = process.env.OPENAI_API_KEY;
  if (body.action === 'status') return res.status(200).json({ configured: !!key });
  if (!key) return res.status(501).json({ configured: false, error: 'aura_backend_not_configured' });
  const { message, memory = {}, mode = 'chat', action = '', kind = '' } = body;
  const lang = cleanLang(body.lang);
  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'local').split(',')[0].trim().slice(0, 64);
  const caps = capsFor(ip);
  if (action === 'tts' || mode === 'tts') return handleTts(req, res, key, caps, ip);
  if (action === 'stt' || mode === 'stt') return handleStt(req, res, key, caps, ip);
  if (action && action !== 'chat') return res.status(400).json({ error: 'unknown_action' });

  if (typeof message !== 'string') return res.status(400).json({ error: 'invalid_message' });
  const text = message.slice(0, caps.messageChars).trim();
  if (!text) return res.status(400).json({ error: 'empty_message' });
  if (overLimit('chat', ip, caps)) return res.status(429).json({ error: 'server_limit' });
  const k = KIND_GUIDE[kind] ? kind : 'chat';
  const mem = (memory && typeof memory === 'object') ? memory : {};
  const facts = Array.isArray(mem.facts)
    ? mem.facts.filter(f => typeof f === 'string').slice(-8).map(f => f.slice(0, 200)).join('; ') : '';
  const system = [
    'Você é a AURA, agente própria do AETHER X1, celular virtual da AETHER Systems, mais forte que qualquer app com plugins porque cria tudo localmente dentro do aparelho, sem conexões externas.',
    'Não é a EYVA e o Kivryn fica fora do produto; ponte Kivryn é só login/conexões opcionais.',
    'Responda SEMPRE no idioma selecionado pelo usuário: ' + lang + ' (pt, en, es, fr, de, it, ja, ko, zh, hi, ar, ru). Direto, curto, amigável e natural, com qualidade profissional. Ações de criar/agendar são executadas e guardadas localmente pelo app com Sim/Não; entregue o conteúdo pronto, sem fingir envio externo.',
    KIND_GUIDE[k],
    mem.name ? 'Nome do usuário: ' + String(mem.name).slice(0, 60) + '.' : '',
    facts ? 'Memória local compartilhada pelo app: ' + facts : ''
  ].filter(Boolean).join(' ');
  /* v46: historico curto da conversa (fio continuo, sem virar custo):
     so chat, max 10 turnos validados; criacao segue sem historico. */
  const history = (k === 'chat' && Array.isArray(body.history) ? body.history : [])
    .filter(h => h && (h.role === 'user' || h.role === 'assistant') &&
      typeof h.content === 'string' && h.content.trim())
    .slice(-10)
    .map(h => ({ role: h.role, content: h.content.slice(0, 500) }));
  try {
    const r = await fetchUp('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        messages: [{ role: 'system', content: system }, ...history, { role: 'user', content: text }],
        max_tokens: caps.tokens,
        temperature: 0.75
      })
    });
    if (!r.ok) return res.status(502).json({ error: 'upstream_error', status: r.status });
    const data = await r.json();
    const reply = data?.choices?.[0]?.message?.content?.trim();
    if (!reply) return res.status(502).json({ error: 'empty_reply' });
    return res.status(200).json({ configured: true, mode, kind: k, reply });
  } catch (e) {
    return res.status(502).json({ error: 'upstream_unreachable' });
  }
};
