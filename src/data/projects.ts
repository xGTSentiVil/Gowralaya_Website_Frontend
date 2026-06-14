// ─────────────────────────────────────────────────────────────────────────────
// HOW TO ADD A NEW PROJECT
// ─────────────────────────────────────────────────────────────────────────────
// 1. Add an entry to `projects` below (name, location, description, etc.)
// 2. Create:  public/images/projects/<id>/
// 3. Put images inside that folder:
//      • Rename your cover photo  ThumbNail.<ext>  → shown on the card & hero
//      • All other images         any name          → gallery (sorted A–Z)
// 4. Optionally add a brochure:  public/brochures/<id>.pdf
//
// That's it — zero code changes needed for images.
// Images are auto-discovered by the Vite plugin in vite.config.ts.
// ─────────────────────────────────────────────────────────────────────────────

import projectImages from 'virtual:project-images';

export type ProjectType   = 'residential' | 'commercial';
export type ProjectStatus = 'completed'   | 'ongoing';

export interface Project {
  id: string;
  name: string;
  location: string;
  city: string;
  address:string;
  type: ProjectType;
  status: ProjectStatus;
  description: string;
  youtubeUrl?: string;
  model3dUrl?: string;
  /** Brochure PDF filename in /public/brochures. Falls back to `<id>.pdf` when omitted. */
  brochureFile?: string;
  mapEmbedUrl: string;
  completedYear: number;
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

/** Gallery images — everything in the folder except ThumbNail.*, sorted A–Z. */
export function getProjectGallery(project: Project): string[] {
  return projectImages[project.id]?.gallery ?? [];
}

/** Brochure PDF — uses the project's `brochureFile`, falling back to `<id>.pdf`. */
export function getProjectBrochureUrl(project: Project): string {
  const file = project.brochureFile ?? `${project.id}.pdf`;
  return `/brochures/${encodeURIComponent(file)}`;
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
    address:'NO - 12, Srinivasa Nagar, 2ND Main Road, Velachery, Chennai-600042 (Near Rarm nagar north ext)',
    type: 'residential',
    status: 'ongoing',
    description:
      'Kamakotiagam is an elegant residential project in the heart of Velachery, offering spacious 2 and 3 BHK apartments designed with quality craftsmanship. Each unit features modern interiors, premium fittings, and thoughtful layouts that maximise natural light and ventilation.',
    youtubeUrl: 'https://www.youtube.com/watch?v=hMHTfNGn9a0',
    brochureFile: 'SriGowralaya_Kamakotiagam_Velachery_Brochure.pdf',
    mapEmbedUrl:
      "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3887.9680366346565!2d80.21454!3d12.973896199999999!2m3!1f0!2f0!3f0!3m2!1i1024!1i768!4f13.1!3m3!1m2!1s0x3a525d93c5744d97%3A0x8b9d1eaae1e68b6c!2s12%2C%20Srinivasa%20Nagar%202nd%20St%2C%20Srinivasa%20Nagar%20Extension%2C%20Murugu%20Nagar%2C%20Velachery%2C%20Chennai%2C%20Tamil%20Nadu%20600042!5e0!3m2!1sen!2sin!4v1781417534576!5m2!1sen!2sin",
    completedYear: 2026,
    units: 6,
    floors: 3,
  },
  {
    id: 'Thirumalai',
    name: 'Thirumalai Apartments',
    location: 'Guduvanchery, Chennai',
    city: 'Chennai',
    address:'No - 9, Sri Ram Nagar Main Road, Guduvanchery, Madambakkam, Chennai - 603 202',
    type: 'residential',
    status: 'ongoing',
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
    id: 'LakshmiNivas',
    name: 'Lakshmi Nivas',
    location: 'Madambakkam, Chennai',
    city: 'Chennai',
    address:'Plot No, 11. Parasuvanath Avenue, Gandhi Street, ALS Nagar Main Road, Madambakkam, Chennai - 600 126',
    type: 'residential',
    status: 'completed',
    youtubeUrl: 'https://www.youtube.com/watch?v=xt_fmmGEVRQ',
    brochureFile: 'SriGowralaya_LakshmiNivas_Madambakkam_Brochure.pdf',
    description:
      'A well-designed residential development in the growing Madambakkam locality. The project offers comfortable apartments with modern amenities, convenient connectivity, and a peaceful neighbourhood for families.',
    mapEmbedUrl:
      'https://www.google.com/maps/embed?pb=!3m2!1sen!2sin!4v1781419735143!5m2!1sen!2sin!6m8!1m7!1sgCDs3lx0JyjFkCKA-ONYiA!2m2!1d12.90108468331028!2d80.15402560681834!3f292.85207332505297!4f4.9640664715359435!5f0.7820865974627469',
    completedYear: 2025,
    units: 6,
    floors: 3,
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
