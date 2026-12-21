# xbigbrainnx.xyz

Ibraheem Oladele's portfolio. Astro 5 on Vercel. Built from the Figma file "Become better (Brainx)",
page "Portfolio · Website (all themes)".

- Seven themes (Light, Dark, Lagoon, Deep Sea, Coral Reef, Winter Tide, Meadow) with a live ASCII sea behind the glass.
- Pages: Home, Work and six case studies, Services, Let's create (five-tap fit check), Send an inquiry, About,
  Playground and the lo-fi world, Shop with product pages and a bag, Writing, 404.
- Copy, links and facts live in `src/data` (site.ts, projects.ts, shop.ts, plans.ts, me.ts).

## Settings on Vercel (Environment Variables)
- `ANTHROPIC_API_KEY` makes Ask Brainz answer with Claude. Without it Brainz uses short scripted answers.
- `RESEND_API_KEY` makes the inquiry form email you (with attachments up to 4 MB). Optional `INQUIRY_FROM` for a verified sender.
  Without it the form offers email or Telegram instead.
- Card payments are not live: `src/pages/api/checkout.ts` returns 503 and the bag points buyers to Telegram.

The previous site is in `archive/portfolio-dec-2026`.
