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
    address: 'NO - 12, Srinivasa Nagar, 2ND Main Road, Velachery, Chennai-600042 (Near Rarm nagar north ext)',
    type: 'residential',
    status: 'available',
    description:
      'Kamakotiagam is an elegant residential project in the heart of Velachery, offering spacious 2 and 3 BHK apartments designed with quality craftsmanship. Each unit features modern interiors, premium fittings, and thoughtful layouts that maximise natural light and ventilation.',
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
