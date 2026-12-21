// Inquiry form. Sends an email through Resend when RESEND_API_KEY is set on Vercel.
// Without the key it returns 503 and the page offers email or Telegram instead.
import type { APIRoute } from 'astro';
import { SITE } from '../../data/site';
export const prerender = false;
const esc = (s: string) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]!));
export const POST: APIRoute = async ({ request }) => {
  const key = import.meta.env.RESEND_API_KEY || process.env.RESEND_API_KEY;
  const f = await request.formData();
  const get = (k: string) => String(f.get(k) || '').slice(0, 5000).trim();
  const name = get('name'), email = get('email'), message = get('message');
  if (!name || !/^\S+@\S+\.\S+$/.test(email) || !message) return new Response('Missing fields', { status: 400 });
  if (!key) return new Response('Email is not set up yet', { status: 503 });
  const files = f.getAll('files').filter((x): x is File => x instanceof File && x.size > 0);
  if (files.reduce((a, x) => a + x.size, 0) > 4e6) return new Response('Files too large', { status: 413 });
  const attachments = await Promise.all(files.slice(0, 8).map(async (x) => ({ filename: x.name, content: Buffer.from(await x.arrayBuffer()).toString('base64') })));
  const rows = [['Name', name], ['Email', email], ['Company', get('company')], ['Need', get('need')], ['Budget', get('budget')], ['Links', get('links')]];
  const html = `<h2>New inquiry from ${esc(name)}</h2><table>${rows.map(([a, b]) => `<tr><td><b>${a}</b></td><td>${esc(b || '-')}</td></tr>`).join('')}</table><p style="white-space:pre-wrap">${esc(message)}</p>`;
  const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${key}`, 'content-type': 'application/json' },
    body: JSON.stringify({ from: import.meta.env.INQUIRY_FROM || process.env.INQUIRY_FROM || 'Portfolio <onboarding@resend.dev>', to: [SITE.email], reply_to: email, subject: `Project inquiry from ${name}`, html, attachments }) });
  return r.ok ? Response.json({ ok: true }) : new Response('Send failed', { status: 502 });
};
