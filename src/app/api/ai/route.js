import OpenAI from 'openai';

export async function GET(req) {
  const ok = Boolean(process.env.OPENAI_API_KEY);
  return new Response(JSON.stringify({ ok, model: process.env.OPENAI_MODEL || 'gpt-4o-mini' }), {
    headers: { 'Content-Type': 'application/json' }
  });
}

export async function POST(req) {
  try {
    const body = await req.json();
    const { prompt, messages } = body || {};

    if (!process.env.OPENAI_API_KEY) {
      return new Response(JSON.stringify({ error: 'OPENAI_API_KEY tidak terpasang di environment server.' }), { status: 500, headers: { 'Content-Type': 'application/json' } });
    }

    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';

    let chatMessages = messages;
    if (!chatMessages && prompt) {
      chatMessages = [
        { role: 'system', content: 'Anda adalah asisten untuk analitik kebiasaan. Jawab singkat, jelas, dalam bahasa Indonesia.' },
        { role: 'user', content: String(prompt).slice(0, 8000) }
      ];
    }

    if (!Array.isArray(chatMessages) || chatMessages.length === 0) {
      return new Response(JSON.stringify({ error: 'Body harus memiliki "prompt" atau array "messages".' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
    }

    const completion = await client.chat.completions.create({
      model,
      messages: chatMessages,
      temperature: 0.3,
      max_tokens: 400
    });

    const text = completion.choices?.[0]?.message?.content?.trim() || '';
    return new Response(JSON.stringify({ text, raw: completion }), { headers: { 'Content-Type': 'application/json' } });

  } catch (err) {
    console.error('AI error:', err?.response?.data || err?.message || err);
    return new Response(JSON.stringify({ error: 'Gagal menghasilkan respons AI.' }), { status: 500, headers: { 'Content-Type': 'application/json' } });
  }
}
