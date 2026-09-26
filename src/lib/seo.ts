// ─────────────────────────────────────────────────────────────────────────────
// SEO metadata — the single source of truth for every route.
//
// Used twice:
//   • scripts/prerender.mjs  bakes this into the static HTML each route serves
//   • hooks/useDocumentMeta  keeps it correct during client-side navigation
//
// Everything here must be factual. Titles and descriptions are derived from the
// real project data in data/projects.ts; nothing is invented for ranking.
// ─────────────────────────────────────────────────────────────────────────────

import { company } from '../data/company';
import { projects, getProjectThumbnail } from '../data/projects';
import type { Project } from '../data/projects';

/**
 * Canonical origin. Every canonical, og:url and sitemap entry is absolute
 * against this, so it must be the host that actually serves the pages: the
 * apex domain 308-redirects to www, and a canonical pointing at a redirect is
 * a conflicting signal to search engines.
 */
export const SITE_URL = 'https://www.srigowralayabuilders.in';

export interface RouteMeta {
  path: string;
  title: string;
  description: string;
  canonical: string;
  /** Absolute URL of the social preview image. */
  image: string;
  imageAlt: string;
  ogType: 'website' | 'article';
  /**
   * <meta name="keywords">. Google ignores this tag outright, so it is not
   * what makes a page rank — the visible content is. Emitted because it is
   * harmless and a few smaller crawlers still read it.
   */
  keywords?: string;
  /** JSON-LD blocks emitted into the page. */
  schema: object[];
}

const abs = (p: string) => (p.startsWith('http') ? p : SITE_URL + p);

/**
 * Social preview images live in /og and are generated at build time as
 * 1200x630 JPEGs. The project thumbnails themselves are WebP and various
 * shapes, which WhatsApp and Facebook handle poorly.
 */
const ogImageFor = (projectId: string) => '/og/' + projectId + '.jpg';
const DEFAULT_IMAGE = '/og/default.jpg';

// ── Site-wide schema ────────────────────────────────────────────────────────

/**
 * The builder itself. Emitted on every page so Google can connect
 * Sri Gowralaya Builders → its projects → their locations.
 */
export function organisationSchema(): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'GeneralContractor',
    '@id': SITE_URL + '/#organisation',
    name: company.name,
    alternateName: company.shortName,
    url: SITE_URL,
    telephone: company.phone,
    email: company.email,
    description:
      'Sri Gowralaya Builders and Promoters build residential apartments and individual houses in Chennai, with over 29 years of experience and 300+ homes delivered.',
    address: {
      '@type': 'PostalAddress',
      streetAddress: company.address,
      addressLocality: 'Chennai',
      addressRegion: 'Tamil Nadu',
      addressCountry: 'IN',
    },
    areaServed: { '@type': 'City', name: 'Chennai' },
    sameAs: [company.social.youtube, company.social.instagram, company.social.facebook].filter(Boolean),
  };
}

function websiteSchema(): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': SITE_URL + '/#website',
    url: SITE_URL,
    name: company.name,
    publisher: { '@id': SITE_URL + '/#organisation' },
  };
}

function breadcrumbSchema(trail: { name: string; path: string }[]): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((t, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: t.name,
      item: abs(t.path),
    })),
  };
}

// ── Project schema ──────────────────────────────────────────────────────────

/**
 * A residential development. Only properties we can back with real data are
 * emitted — still no price and no approval numbers, because we have no
 * verified values for those. Everything else comes from the project brochure.
 */
function projectSchema(project: Project): object {
  const image = getProjectThumbnail(project);

  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': project.propertyKind === 'individual-house' ? 'SingleFamilyResidence' : 'ApartmentComplex',
    '@id': SITE_URL + '/projects/' + project.id + '#project',
    name: project.name,
    description: project.description,
    url: abs('/projects/' + project.id),
    provider: { '@id': SITE_URL + '/#organisation' },
  };

  if (image) schema.image = abs(image);
  // `aliases` holds real alternative names only, so it maps cleanly here.
  if (project.aliases?.length) schema.alternateName = project.aliases;

  if (project.address) {
    schema.address = {
      '@type': 'PostalAddress',
      streetAddress: project.address,
      addressLocality: project.city,
      addressRegion: 'Tamil Nadu',
      postalCode: project.address.match(/\b6\d{5}\b/)?.[0],
      addressCountry: 'IN',
    };
  }

  if (project.geo) {
    schema.geo = {
      '@type': 'GeoCoordinates',
      latitude: project.geo.lat,
      longitude: project.geo.lng,
    };
  }

  // Ties the development to its locality, which is what local queries like
  // "flats in Velachery" are really asking about.
  const locality = project.location.split(',')[0].trim();
  if (locality) {
    schema.containedInPlace = {
      '@type': 'Place',
      name: locality,
      address: {
        '@type': 'PostalAddress',
        addressLocality: locality,
        addressRegion: 'Tamil Nadu',
        addressCountry: 'IN',
      },
    };
  }

  if (project.units) {
    schema.numberOfAccommodationUnits = {
      '@type': 'QuantitativeValue',
      value: project.units,
    };
  }
  if (project.floors) schema.numberOfFloors = project.floors;

  // Each unit type as a real Accommodation, with the brochure's stated area.
  if (project.unitPlans?.length) {
    schema.accommodation = project.unitPlans.map((u) => ({
      '@type': 'Apartment',
      name: u.name + ' — ' + project.name + ', ' + project.location,
      numberOfBedrooms: u.bedrooms,
      floorSize: {
        '@type': 'QuantitativeValue',
        value: u.areaSqft,
        unitCode: 'FTK', // UN/CEFACT code for square foot
      },
    }));
  }

  if (project.amenities?.length) {
    schema.amenityFeature = project.amenities.map((a) => ({
      '@type': 'LocationFeatureSpecification',
      name: a,
      value: true,
    }));
  }

  return schema;
}

function faqSchema(project: Project): object | null {
  if (!project.faqs?.length) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: project.faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
}

// ── Per-route metadata ──────────────────────────────────────────────────────

function projectMeta(project: Project): RouteMeta {
  const path = '/projects/' + project.id;
  const image = getProjectThumbnail(project) ? ogImageFor(project.id) : DEFAULT_IMAGE;

  const configs = project.configurations?.length
    ? project.configurations.join(' and ') + ' apartments'
    : 'Residential project';

  const title =
    project.seoTitle ?? project.name + ', ' + project.location + ' | Sri Gowralaya Builders';

  const statusLine =
    project.status === 'available'
      ? 'Available now. Book a site visit.'
      : project.status === 'upcoming'
        ? 'Launching soon. Register your interest.'
        : 'Completed and fully sold.';

  const description =
    project.seoDescription ??
    project.name + ' — ' + configs + ' in ' + project.location +
      ' by Sri Gowralaya Builders. ' + statusLine;

  const schema: object[] = [
    organisationSchema(),
    projectSchema(project),
    breadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Projects', path: '/projects' },
      { name: project.name, path },
    ]),
  ];
  const faq = faqSchema(project);
  if (faq) schema.push(faq);

  return {
    path,
    title,
    description,
    canonical: abs(path),
    image: abs(image),
    imageAlt: project.name + ' — ' + project.location,
    ogType: 'article',
    keywords: [...(project.keywords ?? []), ...(project.aliases ?? [])].join(', ') || undefined,
    schema,
  };
}

type StaticPage = { path: string; title: string; description: string; keywords?: string };

const STATIC_PAGES: Record<string, StaticPage> = {
  '/': {
    path: '/',
    title: 'Sri Gowralaya Builders | Apartments & Homes in Chennai',
    description:
      'Sri Gowralaya Builders and Promoters — 29+ years building apartments and individual houses in Chennai. 300+ homes delivered. See our projects in Velachery, Guduvanchery and Madambakkam.',
  },
  '/about': {
    path: '/about',
    title: 'About Sri Gowralaya Builders | 29+ Years in Chennai',
    description:
      'Sri Gowralaya Builders and Promoters has built homes across Chennai for over 29 years, delivering 300+ homes and 50+ buildings. Meet the team behind the projects.',
  },
  '/services': {
    path: '/services',
    title: 'Construction & Interior Services | Sri Gowralaya Builders',
    description:
      'Home construction, renovation, interior design, commercial buildings, project planning and architecture consulting across Chennai by Sri Gowralaya Builders.',
  },
  '/projects': {
    path: '/projects',
    title: 'Our Projects in Chennai | Sri Gowralaya Builders',
    description:
      'Apartments and homes by Sri Gowralaya Builders across Chennai — Kamakotiagam in Velachery, Thirumalai in Guduvanchery, Lakshmi Nivas in Madambakkam and more.',
    keywords:
      'flats in Velachery, flats in Guduvanchery, flats in Madambakkam, apartments in Chennai, residential projects in Chennai, builders in Chennai',
  },
  '/contact': {
    path: '/contact',
    title: 'Contact Sri Gowralaya Builders | Chennai',
    description:
      'Talk to Sri Gowralaya Builders about apartments and homes in Chennai. Call ' +
      company.phone +
      ', message on WhatsApp, or request a callback.',
  },
};

// ── Site updates (posted from the portal; see lib/updates.ts) ───────────────

/** The feed key for company-wide posts, mirrored from lib/updates.ts. */
const GENERAL_FEED = 'general';

function updatesMeta(path: string, feed: string | null): RouteMeta | null {
  const general = feed === GENERAL_FEED;
  const project = feed && !general ? projects.find((p) => p.id === feed) : undefined;
  if (feed && !general && !project) return null;

  const locality = project?.location.split(',')[0].trim();
  const title = project
    ? project.name + ' Construction Updates, ' + locality + ' | Sri Gowralaya'
    : general
      ? 'Company Updates | Sri Gowralaya Builders'
      : 'Construction Updates from Our Sites | Sri Gowralaya Builders';

  const description = project
    ? 'Photos and videos of construction progress at ' + project.name + ', ' + project.location +
      ', posted from site by Sri Gowralaya Builders.'
    : general
      ? 'News and announcements from Sri Gowralaya Builders and Promoters, Chennai.'
      : 'Photos and videos of construction progress across Sri Gowralaya Builders projects in Chennai, posted from site as the work happens.';

  const image = project && getProjectThumbnail(project) ? ogImageFor(project.id) : DEFAULT_IMAGE;

  const trail = [
    { name: 'Home', path: '/' },
    { name: 'Updates', path: '/updates' },
  ];
  if (feed) trail.push({ name: project ? project.name : 'Company', path });

  return {
    path,
    title,
    description,
    canonical: abs(path),
    image: abs(image),
    imageAlt: project ? project.name + ' — construction updates' : company.name,
    ogType: 'website',
    schema: [organisationSchema(), breadcrumbSchema(trail)],
  };
}

/** Metadata for a path. Unknown paths fall back to the home page's. */
export function getRouteMeta(pathname: string): RouteMeta {
  const path = pathname !== '/' ? pathname.replace(/\/+$/, '') : '/';

  const updatesMatch = path.match(/^\/updates(?:\/([^/]+))?$/);
  if (updatesMatch) {
    const meta = updatesMeta(path, updatesMatch[1] ?? null);
    if (meta) return meta;
  }

  const projectMatch = path.match(/^\/projects\/(.+)$/);
  if (projectMatch) {
    const project = projects.find((p) => p.id === projectMatch[1]);
    if (project) return projectMeta(project);
  }

  const page = STATIC_PAGES[path] ?? STATIC_PAGES['/'];
  const isHome = page.path === '/';

  const schema: object[] = [organisationSchema()];
  if (isHome) {
    schema.push(websiteSchema());
  } else {
    schema.push(
      breadcrumbSchema([
        { name: 'Home', path: '/' },
        { name: page.title.split('|')[0].trim(), path: page.path },
      ])
    );
  }

  return {
    path: page.path,
    title: page.title,
    description: page.description,
    canonical: abs(page.path),
    image: abs(DEFAULT_IMAGE),
    imageAlt: company.name,
    ogType: 'website',
    keywords: page.keywords,
    schema,
  };
}

/**
 * Every route the site prerenders, in sitemap order.
 *
 * `withPosts` lists the update feeds that have posts (project ids, and
 * 'general'). Only those get their own /updates/<id> page, so there are never
 * empty filtered pages for search engines to find.
 */
export function getAllRoutes(withPosts: string[] = []): string[] {
  const feedRoutes = withPosts
    .filter((key) => key === GENERAL_FEED || projects.some((p) => p.id === key))
    .map((key) => '/updates/' + key);

  return [
    '/',
    '/about',
    '/services',
    '/projects',
    '/updates',
    '/contact',
    ...projects.map((p) => '/projects/' + p.id),
    ...feedRoutes,
  ];
}
