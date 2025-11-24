import { NextResponse } from "next/server";

type ReqBody = { topic?: string; style?: string };

export async function POST(req: Request) {
  const body: ReqBody = await req.json();
  const topic = (body.topic || "").trim();
  const style = (body.style || "Viral").trim();

  if (!topic) return NextResponse.json({ error: "missing topic" }, { status: 400 });

  if (process.env.USE_OPENAI === "true" && process.env.OPENAI_API_KEY) {
    // Example OpenAI call (node fetch). Make sure to set OPENAI_API_KEY env var in Vercel.
    const prompt = `Create 20 viral, high-CTR titles (short, punchy) about "${topic}" in style: ${style}. Return each title on its own line.`;
    const openaiRes = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 600,
        temperature: 0.9,
      }),
    });
    const j = await openaiRes.json();
    const text = j?.choices?.[0]?.message?.content || j?.choices?.[0]?.text || "";
    return NextResponse.json({ output: text });
  }

  // Local template fallback (free)
  const templates = [
    `You won't believe what happened when ${topic}...`,
    `10 ${topic} secrets every [niche] should know`,
    `${topic}: the surprising truth`,
    `${topic} that actually work (tested)`,
    `How to get better at ${topic} in 7 days`,
    `The biggest mistakes with ${topic}`,
    `I tried ${topic} for 30 days — here's what happened`,
    `The only ${topic} post you'll ever need`,
    `${topic} hacks the pros don't tell you`,
  ];
  // Multiply and randomize
  const out = Array.from({length: 20}).map((_,i) => {
    const t = templates[Math.floor(Math.random()*templates.length)];
    return t.replace(/\${topic}/g, topic);
  });
  return NextResponse.json({ output: out });
}