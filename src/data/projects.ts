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
  type: ProjectType;
  status: ProjectStatus;
  description: string;
  youtubeUrl?: string;
  model3dUrl?: string;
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

/** Brochure PDF: convention is /brochures/<id>.pdf */
export function getProjectBrochureUrl(project: Project): string {
  return `/brochures/${project.id}.pdf`;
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
    type: 'residential',
    status: 'ongoing',
    description:
      'Kamakotiagam is an elegant residential project in the heart of Velachery, offering spacious 2 and 3 BHK apartments designed with quality craftsmanship. Each unit features modern interiors, premium fittings, and thoughtful layouts that maximise natural light and ventilation.',
    youtubeUrl: 'https://www.youtube.com/watch?v=hMHTfNGn9a0',
    mapEmbedUrl:
      'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3888.0080692275647!2d80.21929831482168!3d13.005347590775498!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMTPCsDA1JzA3LjMiTiA4MMKwMTInNDIuMCJF!5e0!3m2!1sen!2sin!4v1234567890',
    completedYear: 2026,
    units: 36,
    floors: 9,
  },
  {
    id: 'Thirumalai',
    name: 'Thirumalai Apartments',
    location: 'Guduvanchery, Chennai',
    city: 'Chennai',
    type: 'residential',
    status: 'completed',
    description:
      'A premium residential complex featuring luxury apartments spread across multiple floors. Thirumalai Apartments offers world-class amenities, spacious layouts, premium fittings, and a serene living environment in the fast-growing Guduvanchery corridor.',
    mapEmbedUrl:
      'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3886.0080692275647!2d80.20929831482168!3d13.085347590775498!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMTPCsDA1JzA3LjMiTiA4MMKwMTInNDIuMCJF!5e0!3m2!1sen!2sin!4v1234567890',
    completedYear: 2023,
    units: 48,
    floors: 12,
  },
  {
    id: 'Madambakkam',
    name: 'Madambakkam Residency',
    location: 'Madambakkam, Chennai',
    city: 'Chennai',
    type: 'residential',
    status: 'completed',
    description:
      'A well-designed residential development in the growing Madambakkam locality. The project offers comfortable apartments with modern amenities, convenient connectivity, and a peaceful neighbourhood for families.',
    mapEmbedUrl:
      'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3889.0080692275647!2d80.16929831482168!3d12.945347590775498!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMTPCsDA1JzA3LjMiTiA4MMKwMTInNDIuMCJF!5e0!3m2!1sen!2sin!4v1234567890',
    completedYear: 2022,
    units: 24,
    floors: 6,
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
