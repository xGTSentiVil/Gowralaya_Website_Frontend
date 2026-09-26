// ─────────────────────────────────────────────────────────────────────────────
// HOW TO ADD A NEW PROJECT
// ─────────────────────────────────────────────────────────────────────────────
// 1. Add an entry to `projects` below (name, location, description, etc.)
// 2. Create:  public/images/projects/<id>/
// 3. Put images inside that folder:
//      • Rename your cover photo  ThumbNail.<ext>  → shown on the card & hero
//      • All other images         any name          → main gallery (sorted A–Z)
// 4. Optional extra media sets — just create a sub-folder:
//      • public/images/projects/<id>/renders/       → "3D Renders" tab
//      • public/images/projects/<id>/plans/         → "Floor Plans" tab
//      • public/images/projects/<id>/construction/  → "Construction Progress" tab
//      Each tab only appears when its folder has images.
// 5. Optionally add a brochure:  public/brochures/<file>.pdf  and set `brochureFile`.
//    (No `brochureFile` = no download button for that project.)
//
// That's it — zero code changes needed for images.
// Images are auto-discovered by the Vite plugin in vite.config.ts.
//
// Raw photos are optimised into public/ by:  node scripts/optimize-media.mjs
// ─────────────────────────────────────────────────────────────────────────────

import projectImages from 'virtual:project-images';
import brochurePages from 'virtual:brochure-pages';

export type ProjectType   = 'residential' | 'commercial';

/** Sales status shown as the project tag. */
export type ProjectStatus = 'upcoming' | 'available' | 'sold-out';

/** Distinguishes a standalone house from an apartment development. */
export type PropertyKind  = 'apartment' | 'individual-house';

/** A walkthrough / tour video (YouTube). */
export interface ProjectVideo {
  label: string;
  url: string;
}

/** A unit type actually offered, with its carpet/built-up area as printed in the brochure. */
export interface UnitPlan {
  /** e.g. '2 BHK' */
  name: string;
  /** Area in square feet, exactly as stated in the project brochure. */
  areaSqft: number;
  /** Bedroom count — implied by `name`, stored explicitly for schema. */
  bedrooms: number;
}

/** A group of construction / finishing specifications. */
export interface SpecGroup {
  group: string;
  items: string[];
}

/** A nearby destination and how far it is, as stated in the brochure. */
export interface ConnectivityEntry {
  place: string;
  detail: string;
}

export interface Project {
  id: string;
  name: string;
  location: string;
  city: string;
  /** Full street address. Omitted for pre-launch projects and individual houses. */
  address?: string;
  type: ProjectType;
  /** Defaults to 'apartment' when not set. */
  propertyKind?: PropertyKind;
  status: ProjectStatus;
  description: string;
  /** One or more walkthrough videos (e.g. separate 2 BHK / 3 BHK tours). */
  videos?: ProjectVideo[];
  model3dUrl?: string;
  /** Brochure PDF filename in /public/brochures. No value = no brochure button. */
  brochureFile?: string;
  /** Google Maps embed. Omitted when the location isn't public yet. */
  mapEmbedUrl?: string;
  /** Completion year. Omitted when not applicable (e.g. pre-launch). */
  completedYear?: number;
  units?: number;
  floors?: number;

  // ── SEO / landing-page content ──────────────────────────────────────────
  // All of this is rendered into the page AND into the prerendered HTML, so
  // it must be factual. Never put a claim here that is not verifiable.
  /** Overrides the generated <title>. Keep under ~60 characters. */
  seoTitle?: string;
  /** Overrides the generated meta description. Aim for 140-160 characters. */
  seoDescription?: string;
  /** Visible sub-headline under the H1. Must describe the project truthfully. */
  seoHeadline?: string;
  /**
   * Genuine alternative NAMES for this project (including the name it carries
   * on Google Maps). These become schema `alternateName`, so they must really
   * be names — not search phrases. Search phrases go in `keywords`.
   */
  aliases?: string[];
  /**
   * Search phrasings for the <meta name="keywords"> tag. Google ignores this
   * tag entirely; it is emitted only because it is harmless and some smaller
   * crawlers still read it. Ranking comes from the visible content below.
   */
  keywords?: string[];
  /** Unit types actually offered, e.g. ['2 BHK', '3 BHK']. */
  configurations?: string[];
  /** Unit types with their brochure-stated areas. */
  unitPlans?: UnitPlan[];
  /** Construction & finishing specs, straight from the project brochure. */
  specGroups?: SpecGroup[];
  /** Amenities actually provided, as listed in the project brochure. */
  amenities?: string[];
  /** Travel times to nearby landmarks, as stated in the project brochure. */
  connectivity?: ConnectivityEntry[];
  /** Site coordinates, taken from this project's own Google Maps embed. */
  geo?: { lat: number; lng: number };
  /** Short factual selling points. Rendered as a list; no marketing fluff. */
  highlights?: string[];
  /** Genuine Q&A. Rendered on the page and emitted as FAQPage schema. */
  faqs?: { q: string; a: string }[];
}

// ─────────────────────────────────────────────────────────────────────────────
// Image helpers — all derived automatically from the folder scan
// ─────────────────────────────────────────────────────────────────────────────

/** Card thumbnail & detail-page hero background. Falls back gracefully when missing. */
export function getProjectThumbnail(project: Project): string | null {
  return projectImages[project.id]?.thumbnail ?? null;
}

/** Main gallery — everything in the folder root except ThumbNail.*. */
export function getProjectGallery(project: Project): string[] {
  return projectImages[project.id]?.gallery ?? [];
}

/** A named media set from a sub-folder ('renders' | 'plans' | 'construction'). */
export function getProjectImageSet(project: Project, set: string): string[] {
  return projectImages[project.id]?.sets?.[set] ?? [];
}

/** Site videos auto-discovered from public/videos/projects/<id>/. */
export function getProjectVideos(project: Project): string[] {
  return projectImages[project.id]?.videos ?? [];
}

export interface BrochurePage {
  src: string;
  w: number;
  h: number;
}

/**
 * The brochure as page images, for the on-page viewer. Empty when the project
 * has no brochure or its pages haven't been rendered (npm run brochure-pages),
 * in which case the brochure is offered as a PDF only.
 */
export function getProjectBrochurePages(project: Project): BrochurePage[] {
  return project.brochureFile ? (brochurePages[project.brochureFile] ?? []) : [];
}

/** Brochure PDF URL, or null when the project has no brochure. */
export function getProjectBrochureUrl(project: Project): string | null {
  if (!project.brochureFile) return null;
  return `/brochures/${encodeURIComponent(project.brochureFile)}`;
}

// ─────────────────────────────────────────────────────────────────────────────
// Status presentation
// ─────────────────────────────────────────────────────────────────────────────

export const STATUS_LABELS: Record<ProjectStatus, string> = {
  'upcoming':  'Upcoming',
  'available': 'Available',
  'sold-out':  'Sold Out',
};

/** Year caption that matches the status — returns null when there's nothing useful to say. */
export function getProjectYearLabel(project: Project): string | null {
  if (!project.completedYear || project.status === 'upcoming') return null;
  return project.status === 'available'
    ? `Expected ${project.completedYear}`
    : `Completed ${project.completedYear}`;
}

/** Human label for the card/detail type badge. */
export function getProjectKindLabel(project: Project): string {
  if (project.propertyKind === 'individual-house') return 'Individual House';
  return project.type === 'residential' ? 'Residential' : 'Commercial';
}

// ─────────────────────────────────────────────────────────────────────────────
// Project data — add/edit metadata here, images live in the folder
// ─────────────────────────────────────────────────────────────────────────────

export const projects: Project[] = [
  {
    id: 'Kamakotiagam',
    name: 'Kamakotiagam',
    location: 'Velachery, Chennai',
    city: 'Chennai',
    address: 'No. 12, Srinivasa Nagar, 2nd Main Road, Velachery, Chennai - 600042 (near Ram Nagar North Extension 2nd Main Road)',
    type: 'residential',
    status: 'available',
    description:
      'Kamakotiagam is a boutique residential project in the heart of Velachery, Chennai, offering 2 BHK flats of 1034 sq ft and 3 BHK flats of 1400 sq ft. Just six apartments across three floors, built on a 12-metre deep pile foundation with M25 ready-mix concrete, finished with teak wood main door frames, vitrified tile flooring and Jaquar fittings. It sits about ten minutes from OMR, Guindy and Thiruvanmiyur, with covered stilt parking, a lift, a children’s play area and CCTV surveillance.',
    videos: [
      { label: '2 BHK Walkthrough', url: 'https://www.youtube.com/watch?v=hMHTfNGn9a0' },
      { label: '3 BHK Walkthrough', url: 'https://www.youtube.com/watch?v=hZJOxi13CT8' },
    ],
    brochureFile: 'SriGowralaya_Kamakotiagam_Velachery_BrochureV3.pdf',
    mapEmbedUrl:
      'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3887.9554091420573!2d80.21089501112299!3d12.974703887288172!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a525d002a6726c%3A0x194395efad052a87!2sKamakotti%20Kudil!5e0!3m2!1sen!2sin!4v1786777329507!5m2!1sen!2sin',
    completedYear: 2026,
    units: 6,
    floors: 3,

    // ── SEO ──
    // Everything below is taken from the project's own brochure
    // (SriGowralaya_Kamakotiagam_Velachery_BrochureV3.pdf) or from the verified
    // facts above. Nothing here is invented.
    seoTitle: "2 & 3 BHK Flats in Velachery, Chennai | Kamakotiagam",
    seoDescription:
      "Kamakotiagam — 2 BHK (1034 sq ft) and 3 BHK (1400 sq ft) flats in Srinivasa Nagar, Velachery, Chennai. 10 minutes to OMR and Guindy. Book a site visit.",
    seoHeadline: "2 & 3 BHK Flats in Velachery, Chennai",
    // Real alternative names only — including the name the building carries on
    // Google Maps, which is how a lot of people find it.
    aliases: [
      "Kamakotiagam Velachery",
      "Kamakoti Agam",
      "Kamakotti Kudil",
      "Kamakotiagam Apartments",
    ],
    keywords: [
      "flats in Velachery",
      "apartments in Velachery",
      "2 BHK flats in Velachery",
      "3 BHK flats in Velachery",
      "flats for sale in Velachery Chennai",
      "new apartments in Velachery",
      "residential projects in Velachery",
      "flats near Srinivasa Nagar Velachery",
      "builders in Velachery Chennai",
      "Kamakotiagam Velachery",
    ],
    configurations: ["2 BHK", "3 BHK"],
    unitPlans: [
      { name: "2 BHK", areaSqft: 1034, bedrooms: 2 },
      { name: "3 BHK", areaSqft: 1400, bedrooms: 3 },
    ],
    geo: { lat: 12.9747039, lng: 80.2108950 },
    specGroups: [
      {
        group: "Structure",
        items: [
          "450 mm diameter, 12-metre depth pile foundation",
          "M25 grade ready-mix concrete",
        ],
      },
      {
        group: "Flooring, doors & windows",
        items: [
          "1200 mm × 600 mm vitrified tiles throughout",
          "Solid teak wood main door frames",
          "UPVC windows",
          "Full-height tiling in every bathroom",
        ],
      },
      {
        group: "Electrical",
        items: [
          "3-phase wiring with Orbit FRLS cables",
          "Anchor Roma modular switches",
        ],
      },
      {
        group: "Plumbing & sanitary",
        items: [
          "Jaquar chromium-plated fittings",
          "Ashirvad plumbing pipes",
          "14,000-litre underground sump",
        ],
      },
      {
        group: "Kitchen",
        items: ["Black granite counter tops with stainless steel sinks"],
      },
    ],
    amenities: [
      "Fully automatic 6-passenger lift serving every floor",
      "Sewage and Metro Water connections, plus a bore well and an open well",
      "CCTV surveillance across the building",
      "An additional safety door for every individual flat",
      "Rainwater harvesting system",
      "Landscaped garden spaces with RCC bench seating",
      "Children's play area",
      "Dedicated car and two-wheeler parking at stilt level",
    ],
    connectivity: [
      { place: "OMR (IT corridor)", detail: "10 minutes" },
      { place: "Guindy", detail: "10 minutes" },
      { place: "Thiruvanmiyur", detail: "10 minutes" },
      { place: "Chennai International Airport", detail: "15 minutes via GST Road" },
      { place: "Chennai Central", detail: "Direct train connections from Velachery" },
      {
        place: "Schools, colleges & hospitals",
        detail: "Minutes from Vels University, MCC, leading CBSE schools and hospitals",
      },
    ],
    highlights: [
      "2 BHK flats of 1034 sq ft and 3 BHK flats of 1400 sq ft",
      "Srinivasa Nagar, 2nd Main Road, Velachery — near Ram Nagar North Extension",
      "A boutique development of just 6 flats across 3 floors",
      "10 minutes from OMR, Guindy and Thiruvanmiyur",
      "Pile foundation and M25 ready-mix concrete; teak wood main door frames",
      "Covered stilt parking for cars and two-wheelers, plus a lift to every floor",
      "Under construction now, with completion expected in 2026",
      "Built by Sri Gowralaya Builders — 29+ years and 300+ homes delivered",
    ],
    faqs: [
      {
        q: "Where exactly is Kamakotiagam located?",
        a: "Kamakotiagam is at No. 12, Srinivasa Nagar, 2nd Main Road, Velachery, Chennai 600042, near Ram Nagar North Extension.",
      },
      {
        q: "What size are the 2 BHK and 3 BHK flats in Kamakotiagam?",
        a: "The 2 BHK flats are 1034 sq ft and the 3 BHK flats are 1400 sq ft. A walkthrough video and a floor plan for each layout are published on this page.",
      },
      {
        q: "How many flats are there in Kamakotiagam?",
        a: "It is a boutique development of 6 flats spread across 3 floors, which keeps the building low-density compared with larger complexes.",
      },
      {
        q: "How far is Kamakotiagam from OMR, Guindy and the airport?",
        a: "The site is roughly 10 minutes from OMR, Guindy and Thiruvanmiyur, and about 15 minutes from Chennai International Airport via GST Road. Velachery also has direct train connections to Chennai Central.",
      },
      {
        q: "Is car parking available at Kamakotiagam?",
        a: "Yes. The stilt level has dedicated car parking and separate two-wheeler parking, along with a garden area and a children's play area.",
      },
      {
        q: "What amenities does Kamakotiagam offer?",
        a: "A fully automatic 6-passenger lift, CCTV surveillance, an additional safety door for every flat, sewage and Metro Water connections supplemented by a bore well and an open well, rainwater harvesting, landscaped garden spaces with RCC bench seating, a children's play area, and car and two-wheeler parking.",
      },
      {
        q: "What is the construction quality like at Kamakotiagam?",
        a: "The building sits on a 450 mm diameter, 12-metre depth pile foundation using M25 grade ready-mix concrete. Flats are finished with 1200 mm × 600 mm vitrified tiles, solid teak wood main door frames, UPVC windows, Orbit FRLS 3-phase wiring with Anchor Roma switches, Jaquar chromium-plated fittings and Ashirvad plumbing pipes.",
      },
      {
        q: "When will Kamakotiagam be ready for possession?",
        a: "The project is under construction and completion is expected in 2026. Construction progress photographs are published on this page and updated as work advances.",
      },
      {
        q: "Can I see the apartments before visiting the site?",
        a: "Yes. This page has 2 BHK and 3 BHK walkthrough videos, an interactive 3D walkthrough of the interiors, floor plans, 3D renders and photographs of construction progress.",
      },
      {
        q: "How do I book a site visit or get pricing for Kamakotiagam?",
        a: "Call Sri Gowralaya Builders directly, message on WhatsApp, or submit the enquiry form on this page and the team will call you back with current pricing and availability.",
      },
    ],
  },
  {
    id: 'Thirumalai',
    name: 'Thirumalai Apartments',
    location: 'Guduvanchery, Chennai',
    city: 'Chennai',
    address: 'No - 9, Sri Ram Nagar Main Road, Guduvanchery, Madambakkam, Chennai - 603 202',
    type: 'residential',
    status: 'available',
    description:
      'A premium residential complex featuring luxury apartments spread across multiple floors. Thirumalai Apartments offers world-class amenities, spacious layouts, premium fittings, and a serene living environment in the fast-growing Guduvanchery corridor.',
    brochureFile: 'SriGowralaya_Thirumalai_Guduvanchery_Brochure.pdf',
    mapEmbedUrl:
      "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3889.8463534609923!2d80.0442125!3d12.853198599999999!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a52f7e84b113273%3A0x9e8cbfd70112ce0b!2sHappy%20Home's%20(Village%20office%20Madambakkam)!5e0!3m2!1sen!2sin!4v1781418087070!5m2!1sen!2sin",
    completedYear: 2027,
    units: 6,
    floors: 3,

    // ── SEO — same structure as Kamakotiagam, ready to expand ──
    seoTitle: "Thirumalai Apartments, Guduvanchery | Sri Gowralaya Builders",
    seoDescription:
      "Thirumalai Apartments is a residential project in Guduvanchery, Chennai by Sri Gowralaya Builders. 6 apartments across 3 floors, expected 2027.",
    aliases: ["Thirumalai Apartments Guduvanchery", "Thirumalai Flats Guduvanchery"],
    keywords: [
      "flats in Guduvanchery",
      "apartments in Guduvanchery",
      "flats for sale in Guduvanchery",
      "new residential projects in Guduvanchery",
      "builders in Guduvanchery Chennai",
    ],
    highlights: [
      "Residential apartments on Sri Ram Nagar Main Road, Guduvanchery",
      "6 apartments across 3 floors",
      "Under construction, with completion expected in 2027",
      "Live construction progress photos and site videos published here",
      "Built by Sri Gowralaya Builders — 29+ years and 300+ homes delivered",
    ],
    faqs: [
      {
        q: "Where is Thirumalai Apartments located?",
        a: "The project is at No. 9, Sri Ram Nagar Main Road, Guduvanchery, Chennai 603202.",
      },
      {
        q: "When will Thirumalai Apartments be completed?",
        a: "The project is under construction with completion expected in 2027. Construction progress photographs and site videos are published on this page.",
      },
      {
        q: "How do I enquire about Thirumalai Apartments?",
        a: "Call Sri Gowralaya Builders, message on WhatsApp, or submit the enquiry form on this page for a callback with pricing and availability.",
      },
    ],
  },
  {
    id: 'SriVaikundam',
    name: 'Sri Vaikundam',
    location: 'Bhakyalaksmi Nagar, Madambakkam',
    city: 'Chennai',
    type: 'residential',
    status: 'upcoming',
    description:
      'Sri Vaikundam is our upcoming residential development in Bhakyalaksmi Nagar, Madambakkam — a quiet, well-connected neighbourhood we know well, having already delivered Lakshmi Nivas nearby. Plans and pricing are being finalised now. Register your interest to be among the first to see the layouts, pricing and launch offers.',
  },
  {
    id: 'LakshmiNivas',
    name: 'Lakshmi Nivas',
    location: 'Madambakkam, Chennai',
    city: 'Chennai',
    address: 'Plot No, 11. Parasuvanath Avenue, Gandhi Street, ALS Nagar Main Road, Madambakkam, Chennai - 600 126',
    type: 'residential',
    status: 'sold-out',
    videos: [
      { label: 'Project Walkthrough', url: 'https://www.youtube.com/watch?v=xt_fmmGEVRQ' },
    ],
    description:
      'A well-designed residential development in the growing Madambakkam locality. The project offers comfortable apartments with modern amenities, convenient connectivity, and a peaceful neighbourhood for families.',
    brochureFile: 'SriGowralaya_LakshmiNivas_Madambakkam_Brochure.pdf',
    mapEmbedUrl:
      'https://www.google.com/maps/embed?pb=!3m2!1sen!2sin!4v1781419735143!5m2!1sen!2sin!6m8!1m7!1sgCDs3lx0JyjFkCKA-ONYiA!2m2!1d12.90108468331028!2d80.15402560681834!3f292.85207332505297!4f4.9640664715359435!5f0.7820865974627469',
    completedYear: 2025,
    units: 6,
    floors: 3,
  },
  {
    id: 'Sembakkam',
    name: 'Sembakkam Individual House',
    location: 'Sembakkam, Chennai',
    city: 'Chennai',
    type: 'residential',
    propertyKind: 'individual-house',
    status: 'sold-out',
    description:
      'An independent individual house in Sembakkam, built for a family who wanted a home of their own rather than an apartment. Designed and constructed end to end by our team, with generous living spaces, quality finishes and the kind of detailing that only shows up when a house is built one at a time.',
    videos: [
      { label: 'House Walkthrough', url: 'https://youtu.be/gpYMQtgSbYU' },
    ],
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Lookup helpers
// ─────────────────────────────────────────────────────────────────────────────

export function getProjectById(id: string): Project | undefined {
  return projects.find((p) => p.id === id);
}

export function getProjectsByType(type: ProjectType): Project[] {
  return projects.filter((p) => p.type === type);
}

export function getProjectsByStatus(status: ProjectStatus): Project[] {
  return projects.filter((p) => p.status === status);
}
