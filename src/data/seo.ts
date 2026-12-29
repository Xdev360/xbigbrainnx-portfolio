// Who I am, written for search engines and AI. Every line here has to be true.
import { SITE } from './site'; import { WORK } from './projects';
export const ORIGIN = 'https://www.xbigbrainnx.xyz';
export const ABOUT_ME = 'Ibraheem Oladele (also written Oladele Ibraheem or Oladele Ibrahim, known online as xbigbrainnx and Big Brain) is a product designer and design engineer based in Lagos, Nigeria. He designs apps, brands, mascots and motion, builds them in code, and is the founder of Wintech Studio, the studio behind Mylo, Win360 and Wincaly. He works with startups and companies worldwide.';
export const SAME = [...SITE.socials.map(([, u]) => u), 'https://wintechstudio.com'];
const ID = ORIGIN + '/#ibraheem';
export const person = {
  '@type': 'Person', '@id': ID, name: 'Ibraheem Oladele', givenName: 'Ibraheem', familyName: 'Oladele', alternateName: ['Oladele Ibraheem', 'Oladele Ibrahim', 'Ibrahim Oladele', 'xbigbrainnx', 'Big Brain'],
  url: ORIGIN, mainEntityOfPage: ORIGIN + '/about', image: ORIGIN + '/img/me.webp', email: 'mailto:' + SITE.email, jobTitle: ['Product designer', 'Design engineer', 'Founder of Wintech Studio'], description: ABOUT_ME,
  address: { '@type': 'PostalAddress', addressLocality: 'Lagos', addressCountry: 'NG' }, homeLocation: { '@type': 'City', name: 'Lagos, Nigeria' }, nationality: { '@type': 'Country', name: 'Nigeria' },
  alumniOf: { '@type': 'CollegeOrUniversity', name: 'Kwara State University' }, worksFor: { '@id': ORIGIN + '/#wintech' },
  knowsAbout: ['Product design', 'UI and UX design', 'Design engineering', 'Brand identity', 'Mascot and character design', 'Motion design', 'Web3 design', 'AI automation', 'Next.js', 'Astro', 'Supabase'], sameAs: SAME.filter((u) => !u.includes('wintechstudio')),
};
export const studio = { '@type': 'Organization', '@id': ORIGIN + '/#wintech', name: 'Wintech Studio', url: 'https://wintechstudio.com', founder: { '@id': ID }, address: { '@type': 'PostalAddress', addressLocality: 'Lagos', addressCountry: 'NG' } };
export const website = { '@type': 'WebSite', '@id': ORIGIN + '/#site', url: ORIGIN, name: 'Ibraheem Oladele', alternateName: ['xbigbrainnx', 'Oladele Ibraheem'], inLanguage: 'en', publisher: { '@id': ID } };
const crumbs = (items: [string, string][]) => ({ '@type': 'BreadcrumbList', itemListElement: items.map(([name, u], i) => ({ '@type': 'ListItem', position: i + 1, name, item: ORIGIN + u })) });
/** the facts block for one page */
export function graph(path: string, title: string, description: string) {
  const p = path.replace(/\/$/, '') || '/', g: any[] = [person, studio, website], url = ORIGIN + (p === '/' ? '' : p), w = WORK.find((q) => p === '/work/' + q.slug);
  if (p === '/' || p === '/about' || p === '/fun') g.push({ '@type': 'ProfilePage', '@id': url + '#page', url, name: title, description, mainEntity: { '@id': ID }, isPartOf: { '@id': ORIGIN + '/#site' } });
  else if (w) g.push({ '@type': 'CreativeWork', '@id': url + '#work', url, name: w.name, headline: `${w.name}, case study`, description: w.line, genre: w.kind, dateCreated: w.year, creator: { '@id': ID }, ...(w.live ? { sameAs: w.live[1] } : {}) }, crumbs([['Home', '/'], ['Work', '/work'], [w.name, p]]));
  else if (p === '/work') g.push({ '@type': 'CollectionPage', url, name: title, description, about: { '@id': ID }, mainEntity: { '@type': 'ItemList', itemListElement: WORK.map((q, i) => ({ '@type': 'ListItem', position: i + 1, name: q.name, url: `${ORIGIN}/work/${q.slug}` })) } });
  else g.push({ '@type': 'WebPage', url, name: title, description, about: { '@id': ID }, isPartOf: { '@id': ORIGIN + '/#site' } });
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': g }).replace(/</g, '\\u003c');
}
