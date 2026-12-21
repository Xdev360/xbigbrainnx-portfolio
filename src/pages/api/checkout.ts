// Card checkout. Not live until PAYSTACK_SECRET_KEY is set and the product files are hosted.
// The bag shows a Telegram fallback while this returns 503.
import type { APIRoute } from 'astro';
export const prerender = false;
export const POST: APIRoute = async () => new Response(JSON.stringify({ error: 'Payments are not live yet' }), { status: 503, headers: { 'content-type': 'application/json' } });
