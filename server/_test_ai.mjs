import dotenv from 'dotenv';
dotenv.config();

const models = [
  'qwen/qwen3-coder:free',
  'arcee-ai/trinity-large-preview:free',
  'z-ai/glm-4.5-air:free',
  'stepfun/step-3.5-flash:free',
  'arcee-ai/trinity-mini:free',
  'mistralai/mistral-small-3.1-24b-instruct:free',
  'cognitivecomputations/dolphin-mistral-24b-venice-edition:free',
  'nvidia/nemotron-nano-9b-v2:free',
];

for (const model of models) {
  try {
    const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content: 'Reply with exactly: WORKS' }],
        max_tokens: 10,
      }),
      signal: AbortSignal.timeout(15000),
    });
    const d = await res.json();
    const content = d?.choices?.[0]?.message?.content;
    const err = d?.error?.message;
    console.log(`[${res.status}] ${model}: ${content?.trim() || err || 'empty'}`);
    if (content) { console.log('\n✅ Working model found: ' + model); break; }
  } catch(e) {
    console.log(`[ERR] ${model}: ${e.message}`);
  }
}
