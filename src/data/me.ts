// Facts about me, used by About and CV. Keep this list true: nothing invented.
export const me = {
  name: 'Ibraheem Oladele',
  role: 'Product designer who builds',
  place: 'Lagos, Nigeria. Working remote worldwide.',
  email: 'xbigbrainnx@gmail.com',
  intro: [
    'I design the app customers use, the tools the team runs it on and the brand that sells it. Then I build it in code.',
    'I started building businesses at sixteen. Five of them failed before Wintech Studio, and not for lack of drive: I had no team, no guidance and no access to the right information. So I built the studio to be the team I never had.',
    'I learned to code after getting into university, then moved into design once I saw that design is what makes or breaks a company. Today I run projects end to end: research, Figma, code, launch, and the people in between.',
  ],
  experience: [
    { org: 'Wintech Studio', role: 'Founder · product designer and developer', when: '2020 to now', what: 'Design and build for businesses: apps, team tools, websites, brand identity, and AI automation for lead capture and scaling.' },
    { org: 'Virelle Wellness Hub', role: 'Product design, build and project management', when: '2026', what: 'The online store customers shop and the CRM three staff run it on, from Figma to launch.' },
    { org: 'ChatGrow', role: 'Information architecture and product design', when: '2026', what: 'Structured a hotel management system so front desk, housekeeping and night audit each find their job in seconds.' },
    { org: 'Tobel Pearls · BlackGold Studio', role: 'Project manager', when: '', what: 'Running teams, timelines and client delivery alongside the design work.' },
  ],
  education: [{ org: 'Kwara State University', role: 'B.Sc. Computer Science', when: '2021 to 2025' }],
  skills: [
    ['Product design', 'UI and UX, design systems, prototyping, UX writing, mascots and characters'],
    ['Build', 'Astro, Next.js, React, Supabase, Tailwind, Vercel'],
    ['Motion', 'Rive, Lottie, product motion and explainers'],
    ['Automation', 'AI automation with n8n'],
    ['Lead', 'Project management, running teams, sales and closing'],
  ] as [string, string][],
};
