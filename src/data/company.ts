// ─────────────────────────────────────────────────────────────────────────────
// TRUST CONTENT — structure only, no claims shipped by default.
//   The arrays below (approvals, certifications, materials, testimonials,
//   trustHighlights) are intentionally EMPTY. The UI components that read them
//   (TrustStrip, MaterialSpecs, Testimonials) render NOTHING while empty, so no
//   unverified claim ever goes live.
//   ▶ To publish: fill an array with REAL, verified facts only. Example shapes
//     are shown in comments beside each array.
// ─────────────────────────────────────────────────────────────────────────────

export interface Testimonial {
  name: string;
  location: string;   // e.g. "Owner, Kamakotiagam"
  quote: string;
  rating?: number;    // 1–5
}

export interface MaterialSpec {
  label: string;      // e.g. "Concrete"
  value: string;      // e.g. "M25 ready-mix" — VERIFY before publishing
  icon: string;       // lucide-react icon name
}

export interface TrustHighlight {
  label: string;      // e.g. "CMDA Approved" — VERIFY before publishing
  icon: string;       // lucide-react icon name
}

export const company = {
  name: 'Sri Gowralaya Builders and Promoters',
  shortName: 'Sri Gowralaya',
  tagline: 'Building Dreams, Crafting Legacies',
  heroTagline: 'Build Your Future With Us',
  phone: '+91 98411 37507',
  phoneRaw: '919841137507',
  email: 'sreegowralaya@gmail.com',
  // Office location — same as the Lakshmi Nivas project (Madambakkam).
  address: 'Plot No, 11. Parasuvanath Avenue, Gandhi Street, ALS Nagar Main Road, Madambakkam, Chennai - 600 126',
  whatsappDefaultMsg: "Hello, I'm interested in your projects. Please share details.",
  // Map — same as the Lakshmi Nivas project (Madambakkam).
  mapEmbedUrl:
    'https://www.google.com/maps/embed?pb=!3m2!1sen!2sin!4v1781419735143!5m2!1sen!2sin!6m8!1m7!1sgCDs3lx0JyjFkCKA-ONYiA!2m2!1d12.90108468331028!2d80.15402560681834!3f292.85207332505297!4f4.9640664715359435!5f0.7820865974627469',
  social: {
    youtube: 'https://www.youtube.com/@SriGowralaya',
    instagram: 'https://www.instagram.com/srigowralaya_housing/',
    facebook: 'https://www.facebook.com/profile.php?id=61580513601484',
  },
  stats: [
    { value: '29+', label: 'Years of Experience', icon: 'Award' },
    { value: '300+', label: 'Happy Families', icon: 'Users' },
    { value: '50+', label: 'Buildings Completed', icon: 'Building' },
    { value: '4', label: 'Cities', icon: 'MapPin' },
  ],
  aboutDescription: [
    'Sri Gowralaya Builders and Promoters has been a trusted name in the construction industry for over 29 years. Founded with a vision to create living spaces that stand the test of time, we have grown from a small construction firm into one of the most respected builders in Chennai.',
    'We are committed to delivering high-quality construction with a strong focus on timely completion and customer satisfaction, and we take pride in our proven track record of reliability. We also offer thoughtfully designed interior solutions tailored to our clients’ needs, creating spaces that are functional, elegant, and built to last.',
    'Our commitment to quality, transparency, and customer satisfaction has earned us the trust of over 300 families. Every project we undertake reflects our dedication to excellence—from the selection of premium materials to meticulous attention to architectural detail.',
    'With a presence in four major cities and over 50 completed projects, our team of experienced architects, engineers, and craftsmen continues to set new benchmarks by delivering projects that consistently exceed expectations.',
  ],
  owner: {
    name: 'Shanmuga Sundaram',
    title: 'Founder & Engineer',
    image: '/images/CEO2.jpg',
    sgimage: '/images/CEO.jpg',
  },

  // ── Trust scaffolding (EMPTY by default — fill with verified facts only) ──

  // Short trust badges shown in the hero trust strip + footer.
  // e.g. { label: 'CMDA Approved', icon: 'BadgeCheck' }
  trustHighlights: [] as TrustHighlight[],

  // Regulatory / quality approvals (TrustStrip on Home & About).
  // e.g. { label: 'DTCP Approved Layouts', icon: 'ShieldCheck' }
  approvals: [] as TrustHighlight[],

  // Professional certifications / memberships.
  // e.g. { label: 'ISO 9001:2015', icon: 'Award' }
  certifications: [] as TrustHighlight[],

  // "What goes into your home" spec list (MaterialSpecs section).
  // e.g. { label: 'Concrete', value: 'M25 ready-mix', icon: 'Layers' }
  //      { label: 'Doors', value: 'Seasoned teak wood', icon: 'DoorOpen' }
  materials: [] as MaterialSpec[],

  // Client testimonials (Testimonials section).
  // e.g. { name: 'R. Kumar', location: 'Owner, Madambakkam', quote: '…', rating: 5 }
  testimonials: [] as Testimonial[],
};

// Backend API URL — update this when deploying
const rawApiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001';
export const API_BASE_URL = rawApiUrl.replace(/\/+$/, '');
