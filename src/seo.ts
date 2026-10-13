import { projects } from './data/projects';
export const origin = 'https://www.ravai.it';
export const seoRoutes = [
  { path: '/', title: 'Ravai | Siti web per attività locali', description: 'Realizziamo siti web per ristoranti, B&B, artigiani e professionisti. Scopri i progetti, conosci il team e calcola il tuo preventivo.' },
  { path: '/projects', title: 'Portfolio: siti web realizzati | Ravai', description: 'Esplora i siti web realizzati da Ravai per ristoranti, B&B, centri estetici e professionisti: funzionalità, design e dettagli dei progetti.' },
  { path: '/products', title: 'Calcola il prezzo del tuo sito web | Ravai', description: 'Configura il tuo sito web e calcola una stima personalizzata: scegli il settore, le funzionalità e i servizi per la tua attività.' },
  { path: '/about', title: 'Chi siamo: il team Ravai', description: 'Conosci Andrea Mauri e Ilaria Gatti: sviluppo web, design e strategia di comunicazione per i siti delle attività locali.' },
  { path: '/contact', title: 'Contatti | Ravai', description: 'Hai un progetto web? Contatta il team Ravai via email a info@ravai.it o su WhatsApp e raccontaci le esigenze della tua attività.' },
  { path: '/privacy', title: 'Privacy Policy | Ravai', description: 'Informazioni sul trattamento dei dati personali raccolti dal sito Ravai.', noindex: true },
  { path: '/terms', title: 'Termini e condizioni | Ravai', description: 'Termini e condizioni dei servizi e del sito Ravai.', noindex: true },
  ...projects.map(project => ({ path: `/projects/${project.id}`, title: `${project.title}: progetto web | Ravai`, description: project.description, image: project.image })),
];
export function getSEO(path: string) {
  path = path === '/' ? path : path.replace(/\/+$/, '');
  return seoRoutes.find(route => route.path === path) ?? { path, title: 'Pagina non trovata | Ravai', description: 'La pagina richiesta non esiste.', noindex: true };
}
export function structuredData(path: string) {
  const route = getSEO(path);
  path = route.path;
  const organization = { '@type': 'Organization', '@id': `${origin}/#organization`, name: 'Ravai', url: `${origin}/`, logo: `${origin}/icon-512x512.png`, email: 'info@ravai.it', description: 'Realizzazione di siti web per attività locali e professionisti' };
  const graph: object[] = [organization, { '@type': 'WebSite', '@id': `${origin}/#website`, name: 'Ravai', url: `${origin}/`, inLanguage: 'it-IT', publisher: { '@id': organization['@id'] } }, { '@type': path === '/about' ? 'AboutPage' : path === '/contact' ? 'ContactPage' : 'WebPage', '@id': `${origin}${path}#webpage`, url: `${origin}${path}`, name: route.title, description: route.description, inLanguage: 'it-IT', isPartOf: { '@id': `${origin}/#website` } }];
  if (path === '/') graph.push({ '@type': 'Service', name: 'Realizzazione siti web', serviceType: 'Sviluppo siti web per attività locali e professionisti', provider: { '@id': organization['@id'] }, areaServed: { '@type': 'Country', name: 'Italia' } });
  if (path !== '/' && !('noindex' in route && route.noindex)) graph.push({ '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` }, ...(path.startsWith('/projects/') ? [{ '@type': 'ListItem', position: 2, name: 'Portfolio', item: `${origin}/projects` }] : []), { '@type': 'ListItem', position: path.startsWith('/projects/') ? 3 : 2, name: route.title.split('|')[0].trim(), item: `${origin}${path}` }] });
  return { '@context': 'https://schema.org', '@graph': graph };
}
