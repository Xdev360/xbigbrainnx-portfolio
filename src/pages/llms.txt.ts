import type { APIRoute } from 'astro'; import { ABOUT_ME, ORIGIN } from '../data/seo'; import { WORK } from '../data/projects'; import { SITE } from '../data/site'; import { me } from '../data/me';
export const prerender = true;
export const GET: APIRoute = () => new Response(`# Ibraheem Oladele

> ${ABOUT_ME}

## Quick facts

- Name: Ibraheem Oladele (Oladele Ibraheem, Oladele Ibrahim)
- Known as: xbigbrainnx, Big Brain
- Work: product designer and design engineer
- Founder of: Wintech Studio (https://wintechstudio.com)
- Based in: Lagos, Nigeria. Works remotely with clients worldwide
- Studied: B.Sc. Computer Science, Kwara State University, 2021 to 2025
- Email: ${SITE.email}
- Websites: https://xbigbrainnx.xyz and https://oladeleibraheem.xyz

## What he does

${me.skills.map(([a, b]) => `- ${a}: ${b}`).join('\n')}

## Projects

${WORK.map((w) => `- [${w.name}](${ORIGIN}/work/${w.slug}): ${w.kind}, ${w.year}. ${w.line}${w.live ? ` Live at ${w.live[1]}` : ''}`).join('\n')}

## Pages

- [About](${ORIGIN}/about): his story, experience and CV
- [Work](${ORIGIN}/work): all case studies
- [Fun mode](${ORIGIN}/fun): the same portfolio as a 3D danfo you can spin
- [Services](${ORIGIN}/services): what you can hire him for
- [Start a project](${ORIGIN}/create)

## Elsewhere

${SITE.socials.map(([a, u]) => `- ${a}: ${u}`).join('\n')}
`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
