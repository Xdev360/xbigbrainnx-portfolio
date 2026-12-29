import type { APIRoute } from 'astro'; import { ORIGIN } from '../data/seo';
export const prerender = true;
// Everybody can read the site, AI assistants included.
export const GET: APIRoute = () => new Response(`User-agent: *\nAllow: /\nDisallow: /api/\n\n${['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'Bingbot'].map((b) => `User-agent: ${b}`).join('\n')}\nAllow: /\nDisallow: /api/\n\nSitemap: ${ORIGIN}/sitemap.xml\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
