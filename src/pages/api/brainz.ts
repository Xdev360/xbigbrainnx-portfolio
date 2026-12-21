// Ask Brainz. Uses Claude when ANTHROPIC_API_KEY is set on Vercel; otherwise answers from a short
// script built only from facts on this site.
import type { APIRoute } from 'astro';
import { PROJECTS } from '../../data/projects';
import { PLANS } from '../../data/plans';
import { SITE } from '../../data/site';
export const prerender = false;

const card = (slug: string) => { const p = PROJECTS.find((x) => x.slug === slug)!; return { name: p.name, kind: `${p.kind.toUpperCase()}  ·  CASE STUDY`, href: `/work/${p.slug}`, img: p.img }; };
const FACTS = `You are Brainz, the mascot of Ibraheem Oladele's portfolio. Answer visitors in two or three short, warm sentences. Plain words, no em dashes, no lists unless asked.
Only use these facts. If something is not here, say you don't know and suggest Telegram (${SITE.telegram}) or the inquiry form (/inquiry).
- Ibraheem is a product designer in Lagos, Nigeria, working with founders and teams anywhere. He designs apps, brands and mascots people stick with, and builds them in code. He runs Wintech Studio.
- Open for projects and roles. Replies within a day. Telegram is the fastest way to reach him.
- Plans: ${PLANS.map((p) => `${p.n} (${p.k.toLowerCase()}, ${p.time}): ${p.items.join(', ')}`).join('. ')}. Add-ons: mascot, onboarding animation, app store screenshots, pitch deck, extra revision round. "Check if we fit" at /create takes five taps.
- Work: ${PROJECTS.map((p) => `${p.name} (${p.kind}, ${p.year}): ${p.line}`).join(' ')}
- Goalden: V1 went to about 100 testers and most did not stick; V2 adds eight coach characters that check in. V2 is in testing.
- Worked with Tobel Pearls, Virelle Wellness, BlackGold Studio and Wintech Studio.
- He does not quote prices in chat; budget is discussed after an inquiry.`;

function scripted(q: string) {
  const s = q.toLowerCase();
  if (/mascot|character|flame|brainz/.test(s)) return { text: 'Mascots are a big part of the work. OnlyFlame got a flame people meme and share, Goalden has eight coach characters, and DED Agent is a collection of ten thousand one-of-one agents.', links: [card('onlyflame'), card('goalden')] };
  if (/start|begin|hire|work with|how do i/.test(s)) return { text: 'Take the five-tap check at /create and you get a plan straight away. Or send an inquiry with your files, and Ibraheem replies within a day.', links: [] };
  if (/free|available|open|busy/.test(s)) return { text: 'Yes, he is open for projects and roles right now. Telegram is the fastest way to reach him.', links: [] };
  if (/price|cost|budget|rate|how much/.test(s)) return { text: 'Prices depend on the plan and the scope, so he talks budget after an inquiry. The five-tap check at /create points you to the right plan first.', links: [] };
  if (/web3|nft|crypto|token/.test(s)) return { text: 'On the Web3 side there is DED Agent, OnlyFlame and Game Track.', links: [card('ded-agent'), card('game-track')] };
  return { text: 'Two good places to start. Goalden is a goal app where eight coach characters check in, so people come back. DED Agent is a character collection built to be collected and shared.', links: [card('goalden'), card('ded-agent')] };
}

export const POST: APIRoute = async ({ request }) => {
  let messages: { role: 'user' | 'assistant'; content: string }[] = [];
  try { messages = ((await request.json()).messages || []).filter((m: any) => m && typeof m.content === 'string').slice(-8).map((m: any) => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: m.content.slice(0, 1200) })); } catch {}
  const last = messages.filter((m) => m.role === 'user').pop()?.content || '';
  const key = import.meta.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_API_KEY;
  const fallback = scripted(last);
  if (!key || !last) return Response.json(fallback);
  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({ model: 'claude-haiku-5-5', max_tokens: 300, system: FACTS, messages }) });
    if (!r.ok) return Response.json(fallback);
    const j = await r.json();
    const text = (j.content || []).map((c: any) => c.text || '').join('').trim() || fallback.text;
    const links = PROJECTS.filter((p) => text.includes(p.name)).slice(0, 2).map((p) => card(p.slug));
    return Response.json({ text, links });
  } catch { return Response.json(fallback); }
};
