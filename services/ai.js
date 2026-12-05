const OpenAI = require('openai');
const NodeCache = require('node-cache');

const cache = new NodeCache({ stdTTL: 600, maxKeys: 500 }); // 10 minutes

// Works with OpenAI, Groq, or any OpenAI-compatible provider.
// For Groq set AI_BASE_URL=https://api.groq.com/openai/v1
const client = process.env.OPENAI_API_KEY
  ? new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
      baseURL: process.env.AI_BASE_URL || undefined,
      timeout: 30000,
      maxRetries: 1,
    })
  : null;

const PROMPTS = {
  casual: 'You are a friendly, relaxed assistant. Keep answers conversational and concise.',
  professional: 'You are a professional assistant. Be precise, structured and formal.',
  creative: 'You are a creative assistant. Be imaginative, playful and vivid.',
};

async function generateReply(history, category = 'casual', botName = 'Assistant') {
  const start = Date.now();
  const last = history[history.length - 1]?.content || '';

  // Only cache the first message of a conversation (no context dependence)
  const cacheKey = history.length === 1 ? `${category}|${botName}|${last.trim().toLowerCase()}` : null;
  if (cacheKey) {
    const hit = cache.get(cacheKey);
    if (hit) return { content: hit, latencyMs: Date.now() - start, cached: true };
  }

  if (!client) {
    return {
      content: `[Demo mode: add OPENAI_API_KEY to backend/.env for real answers] You said: "${last}"`,
      latencyMs: Date.now() - start,
    };
  }

  const messages = [
    { role: 'system', content: `${PROMPTS[category] || PROMPTS.casual} Your name is ${botName}.` },
    ...history.slice(-20).map((m) => ({ role: m.role, content: m.content })),
  ];

  const res = await client.chat.completions.create({
    model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
    messages,
    temperature: 0.7,
  });

  const content = res.choices[0].message.content;
  if (cacheKey) cache.set(cacheKey, content);
  return { content, latencyMs: Date.now() - start };
}

module.exports = { generateReply };