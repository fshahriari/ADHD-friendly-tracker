/**
 * Cloudflare Worker — Auto-Discovering Groq AI Proxy (with Gemini Fallback)
 *
 * Deployment:
 *   1. Open your Cloudflare Worker at https://dash.cloudflare.com/
 *   2. Paste this entire file as the Worker script and click Deploy
 *   3. In Settings → Variables and Secrets:
 *      - Add secret: GROQ_API_KEY  (recommended — auto-selects best active Groq model)
 *      - Optional fallback secret: GEMINI_API_KEY
 *      - Optional var: ALLOWED_ORIGIN (default '*')
 *
 * Endpoints:
 *   - GET  /api/health          → Status check & active provider info
 *   - GET  /api/models          → Live list of discovered Groq chat models + selected best model
 *   - POST /api/gemini          → Main AI endpoint (uses Groq auto-model if GROQ_API_KEY is set, else Gemini)
 *   - POST /api/groq            → Same as /api/gemini (forces Groq)
 *   - POST /api/chat            → Same as /api/gemini
 *   - GET  /api/calendar-proxy  → iCal CORS proxy
 */

const GROQ_BASE_URL = 'https://api.groq.com/openai/v1';
const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent';

// In-memory cache per Worker isolate (1 hour TTL)
const MODEL_CACHE_TTL_MS = 60 * 60 * 1000;
let cachedGroqModel = null;
let cachedGroqModels = [];
let cacheExpiresAt = 0;

const EXCLUDED_MODEL_KEYWORDS = [
  'whisper',
  'guard',
  'safeguard',
  'embedding',
  'moderation',
  'tts',
  'audio',
  'transcribe',
  'dall-e',
  'image',
  'realtime',
  'vision-preview',
  'playai',
  'orpheus',
  'prompt-guard',
];

const PREFERRED_GROQ_PATTERNS = [
  'llama-3.3-70b-versatile',
  'llama-3.3-70b',
  'openai/gpt-oss-120b',
  'qwen/qwen3-32b',
  'qwen-2.5-32b',
  'qwen',
  'llama-3.1-70b',
  'deepseek-r1',
  'deepseek',
  'llama-3.1-8b-instant',
  'llama-3.1-8b',
  'llama-3',
  'openai/gpt-oss-20b',
  'openai/gpt-oss',
  'mixtral',
  'mistral',
  'gemma2-9b-it',
  'gemma2',
  'gemma',
];

// ── CORS Headers ──────────────────────────────────────────────────────────
function corsHeaders(origin, env) {
  const allowed = env.ALLOWED_ORIGIN || '*';
  const allowedOrigin = allowed === '*' ? origin || '*' : origin === allowed ? origin : 'null';
  return {
    'Access-Control-Allow-Origin': allowedOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Max-Age': '86400',
  };
}

function jsonResponse(payload, status, origin, env, extraHeaders = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...corsHeaders(origin, env),
      ...extraHeaders,
    },
  });
}

// ── Rate limiting via KV (optional, requires KV binding named RATE_LIMIT) ─
async function checkRateLimit(clientIp, env) {
  if (!env.RATE_LIMIT) return true;
  const key = `rl:${clientIp}`;
  const count = parseInt((await env.RATE_LIMIT.get(key)) || '0', 10);
  if (count >= 50) return false;
  await env.RATE_LIMIT.put(key, String(count + 1), { expirationTtl: 3600 });
  return true;
}

// ── Groq Auto-Model Discovery ─────────────────────────────────────────────
function pickBestGroqModel(models) {
  if (!models || models.length === 0) return null;
  for (const pattern of PREFERRED_GROQ_PATTERNS) {
    const match = models.find((m) => m.toLowerCase().includes(pattern));
    if (match) return match;
  }
  return models[0];
}

function isModelUnavailableError(status, errText = '') {
  if (status === 404) return true;
  const lower = errText.toLowerCase();
  return (
    lower.includes('model_not_found') ||
    lower.includes('model not found') ||
    lower.includes('does not exist') ||
    lower.includes('decommissioned') ||
    lower.includes('deprecated') ||
    lower.includes('is not available') ||
    lower.includes('model_deprecated')
  );
}

async function discoverGroqModels(apiKey, forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && cachedGroqModel && now < cacheExpiresAt) {
    return { selected: cachedGroqModel, available: cachedGroqModels, cached: true };
  }

  const resp = await fetch(`${GROQ_BASE_URL}/models`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
  });

  if (!resp.ok) {
    const errText = await resp.text().catch(() => '');
    throw new Error(`Groq models list error ${resp.status}: ${errText}`);
  }

  const json = await resp.json();
  const rawList = Array.isArray(json?.data) ? json.data : [];

  const chatModels = rawList
    .filter((item) => item?.active !== false)
    .map((item) => (typeof item === 'string' ? item : item?.id))
    .filter(Boolean)
    .filter((id) => {
      const lower = id.toLowerCase();
      return !EXCLUDED_MODEL_KEYWORDS.some((kw) => lower.includes(kw));
    });

  if (chatModels.length === 0) {
    throw new Error('No active chat models found on Groq.');
  }

  const best = pickBestGroqModel(chatModels);
  cachedGroqModels = chatModels;
  cachedGroqModel = best;
  cacheExpiresAt = now + MODEL_CACHE_TTL_MS;

  return { selected: best, available: chatModels, cached: false };
}

async function callGroqWithAutoModel({ apiKey, systemPrompt, userPrompt, temperature, maxTokens, requestedModel }, attempt = 0) {
  const discovery = await discoverGroqModels(apiKey, attempt > 0);
  const modelToUse =
    attempt === 0 && requestedModel && discovery.available.includes(requestedModel)
      ? requestedModel
      : discovery.selected;

  const messages = [];
  if (systemPrompt) messages.push({ role: 'system', content: systemPrompt });
  messages.push({ role: 'user', content: userPrompt });

  const resp = await fetch(`${GROQ_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: modelToUse,
      messages,
      temperature,
      max_tokens: maxTokens,
    }),
  });

  if (!resp.ok) {
    const errText = await resp.text().catch(() => '');
    if (attempt === 0 && isModelUnavailableError(resp.status, errText)) {
      cachedGroqModel = null;
      cacheExpiresAt = 0;
      return callGroqWithAutoModel(
        { apiKey, systemPrompt, userPrompt, temperature, maxTokens, requestedModel: null },
        attempt + 1
      );
    }
    const err = new Error(`Groq error ${resp.status}: ${errText}`);
    err.status = resp.status;
    throw err;
  }

  const data = await resp.json();
  return {
    text: data?.choices?.[0]?.message?.content || '',
    model: modelToUse,
    provider: 'groq',
  };
}

// ── Gemini Fallback ───────────────────────────────────────────────────────
async function callGeminiFallback({ apiKey, systemPrompt, userPrompt, temperature, maxTokens }) {
  const geminiPayload = {
    system_instruction: systemPrompt ? { parts: [{ text: systemPrompt }] } : undefined,
    contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
    generationConfig: {
      temperature,
      maxOutputTokens: maxTokens,
      responseMimeType: 'text/plain',
    },
    safetySettings: [
      { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' },
      { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_NONE' },
      { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_NONE' },
      { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' },
    ],
  };

  const geminiResp = await fetch(`${GEMINI_URL}?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(geminiPayload),
  });

  if (!geminiResp.ok) {
    const errText = await geminiResp.text().catch(() => '');
    const err = new Error(`Gemini error ${geminiResp.status}: ${errText}`);
    err.status = geminiResp.status;
    throw err;
  }

  const geminiData = await geminiResp.json();
  return {
    text: geminiData?.candidates?.[0]?.content?.parts?.[0]?.text || '',
    model: 'gemini-3.8-flash',
    provider: 'gemini',
  };
}

// ── Main Handler ──────────────────────────────────────────────────────────
export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(origin, env) });
    }

    const url = new URL(request.url);

    // ── Health check ──────────────────────────────────────────────────────
    if (url.pathname === '/' || url.pathname === '/api/health') {
      return jsonResponse(
        {
          ok: true,
          providers: {
            groq: Boolean(env.GROQ_API_KEY),
            gemini: Boolean(env.GEMINI_API_KEY),
          },
          cachedGroqModel,
        },
        200,
        origin,
        env
      );
    }

    // ── Live Groq model discovery endpoint ────────────────────────────────
    if (url.pathname === '/api/models' && request.method === 'GET') {
      if (!env.GROQ_API_KEY) {
        return jsonResponse({ error: 'GROQ_API_KEY not configured in Worker' }, 500, origin, env);
      }
      try {
        const forceRefresh = url.searchParams.get('refresh') === '1';
        const result = await discoverGroqModels(env.GROQ_API_KEY, forceRefresh);
        return jsonResponse(result, 200, origin, env, { 'Cache-Control': 'no-store' });
      } catch (err) {
        return jsonResponse({ error: err.message }, 502, origin, env);
      }
    }

    // ── Calendar iCal Proxy ───────────────────────────────────────────────
    if (url.pathname === '/api/calendar-proxy') {
      const targetUrl = url.searchParams.get('url');
      if (!targetUrl) {
        return jsonResponse({ error: 'url parameter is required' }, 400, origin, env);
      }

      try {
        const calResp = await fetch(targetUrl, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
            Accept: 'text/calendar, text/plain, */*',
          },
        });

        if (!calResp.ok) {
          return jsonResponse({ error: `Remote server responded with ${calResp.status}` }, calResp.status, origin, env);
        }

        const calText = await calResp.text();
        return new Response(calText, {
          status: 200,
          headers: {
            'Content-Type': 'text/calendar; charset=utf-8',
            'Cache-Control': 'public, max-age=300',
            ...corsHeaders(origin, env),
          },
        });
      } catch (err) {
        return jsonResponse({ error: `Failed to fetch calendar: ${err.message}` }, 502, origin, env);
      }
    }

    // ── AI Proxy Endpoints (/api/gemini, /api/groq, /api/chat) ────────────
    if (!['/api/gemini', '/api/groq', '/api/chat'].includes(url.pathname)) {
      return jsonResponse({ error: 'Not found' }, 404, origin, env);
    }

    if (request.method !== 'POST') {
      return jsonResponse({ error: 'Method not allowed' }, 405, origin, env);
    }

    const clientIp = request.headers.get('CF-Connecting-IP') || 'unknown';
    const allowed = await checkRateLimit(clientIp, env);
    if (!allowed) {
      return jsonResponse(
        { error: 'تعداد درخواست‌ها بیش از حد مجاز است. لطفاً یک ساعت صبر کنید.' },
        429,
        origin,
        env
      );
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return jsonResponse({ error: 'Invalid JSON body' }, 400, origin, env);
    }

    const { systemPrompt, userPrompt, temperature = 0.7, maxTokens = 2048, model: requestedModel } = body;

    if (!userPrompt) {
      return jsonResponse({ error: 'userPrompt is required' }, 400, origin, env);
    }

    // 1. Prefer Groq with automatic live model discovery
    if (env.GROQ_API_KEY) {
      try {
        const result = await callGroqWithAutoModel({
          apiKey: env.GROQ_API_KEY,
          systemPrompt,
          userPrompt,
          temperature,
          maxTokens,
          requestedModel,
        });
        return jsonResponse(result, 200, origin, env, { 'Cache-Control': 'no-store' });
      } catch (err) {
        // Fall back to Gemini only if configured and caller didn't force /api/groq
        if (url.pathname !== '/api/groq' && env.GEMINI_API_KEY) {
          try {
            const fallback = await callGeminiFallback({
              apiKey: env.GEMINI_API_KEY,
              systemPrompt,
              userPrompt,
              temperature,
              maxTokens,
            });
            return jsonResponse(fallback, 200, origin, env, { 'Cache-Control': 'no-store' });
          } catch (gemErr) {
            return jsonResponse(
              { error: `Groq failed (${err.message}); Gemini fallback failed (${gemErr.message})` },
              gemErr.status || 502,
              origin,
              env
            );
          }
        }
        return jsonResponse({ error: err.message }, err.status || 502, origin, env);
      }
    }

    // 2. Fallback to Gemini if only GEMINI_API_KEY is set
    if (env.GEMINI_API_KEY) {
      try {
        const result = await callGeminiFallback({
          apiKey: env.GEMINI_API_KEY,
          systemPrompt,
          userPrompt,
          temperature,
          maxTokens,
        });
        return jsonResponse(result, 200, origin, env, { 'Cache-Control': 'no-store' });
      } catch (err) {
        return jsonResponse({ error: err.message }, err.status || 502, origin, env);
      }
    }

    return jsonResponse({ error: 'Neither GROQ_API_KEY nor GEMINI_API_KEY is configured in Worker' }, 500, origin, env);
  },
};
