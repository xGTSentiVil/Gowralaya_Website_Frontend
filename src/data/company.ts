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
  /** Client's name. LEAVE EMPTY until confirmed — empty entries are not rendered. */
  name: string;
  /** Property they purchased, e.g. "Lakshmi Nivas, Madambakkam" */
  property: string;
  /** Their words. LEAVE EMPTY until confirmed — empty entries are not rendered. */
  quote: string;
  /** Photo in /public/images/testimonials */
  photo: string;
  /** Optional video testimonial in /public/videos/testimonials */
  videoUrl?: string;
  /** Links the testimonial to a project id so it shows on that project's page. */
  projectId?: string;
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
  /** Primary number: every "Call Now" button dials this. */
  phone: '+91 63811 84146',
  /** Secondary number: listed after the primary wherever full contact details are shown. */
  phoneSecondary: '+91 98411 37507',
  /** WhatsApp chats open with this number (country code + digits, no spaces). */
  whatsappNumber: '916381184146',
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

  // ───────────────────────────────────────────────────────────────────────────
  // CLIENT TESTIMONIALS
  //
  // Numbering matches the source photos (Client1–6). All six purchased at
  // Lakshmi Nivas, Madambakkam. Clients 3, 4 and 6 also have a video.
  //
  // `name` is intentionally left empty — the card then reads "Home owner".
  // To attribute one, just fill it in:   name: 'Gopalan',
  // Optionally add  rating: 5  (1–5 stars) to any entry.
  //
  // An entry shows once it has a quote OR a video; empty entries stay hidden.
  // ───────────────────────────────────────────────────────────────────────────
  testimonials: [
    {
      name: 'Balaji',
      quote:
        'We are very happy with our decision to choose Gowralaya Builders for our home. From the quality of construction to their customer support, everything has been handled with great care and professionalism. We are truly satisfied with our home and would happily recommend them to others.',
      property: 'Lakshmi Nivas, Madambakkam',
      projectId: 'LakshmiNivas',
      photo: '/images/testimonials/Client1.webp',
    },
    {
      name: 'Nagarajan',
      quote:
        'Buying a home is a very important decision, and we are glad we chose Gowralaya Builders. The construction quality is excellent, and the team has been very supportive and responsive throughout the process. We are extremely happy with our home and the overall experience.',
      property: 'Lakshmi Nivas, Madambakkam',
      projectId: 'LakshmiNivas',
      photo: '/images/testimonials/Client2.webp',
    },
    {
      name: 'Vinoth Kumar',
      quote:
        'We looked at several properties before choosing Gowralaya Builders. What really stood out to us was their building quality, service, support, and maintenance. We were extremely impressed with the overall experience, and that’s what made us choose this home.',
      property: 'Lakshmi Nivas, Madambakkam',
      projectId: 'LakshmiNivas',
      photo: '/images/testimonials/Client3.webp',
      videoUrl: '/videos/testimonials/client3.mp4',
    },
    {
      name: 'Gopalan',
      quote:
        'We are extremely happy to have associated with Gowralaya Builders. We are truly delighted with the entire experience. Their support throughout the process has been excellent, and we would strongly recommend Gowralaya Builders to anyone looking for a quality home.',
      property: 'Lakshmi Nivas, Madambakkam',
      projectId: 'LakshmiNivas',
      photo: '/images/testimonials/Client4.webp',
      videoUrl: '/videos/testimonials/client4.mp4',
    },
    {
      name: 'Rajeshwari',
      quote:
        'Our experience with Gowralaya Builders has been wonderful from start to finish. We really appreciate the quality of construction, attention to detail, and the support provided by their team. We are very happy with our new home and would definitely recommend Gowralaya Builders to anyone looking for a reliable and trustworthy builder.',
      property: 'Lakshmi Nivas, Madambakkam',
      projectId: 'LakshmiNivas',
      photo: '/images/testimonials/Client5.webp',
    },
    {
      name: 'Ganesh Kumar',
      quote:
        'We feel truly blessed to have purchased this home. By God’s grace, everything has been completed beautifully and to our satisfaction. If you are considering buying a home from Gowralaya Builders, we would definitely encourage you to go ahead with confidence. You can trust them to deliver a quality home.',
      property: 'Lakshmi Nivas, Madambakkam',
      projectId: 'LakshmiNivas',
      photo: '/images/testimonials/Client6.webp',
      videoUrl: '/videos/testimonials/client6.mp4',
    },
  ] as Testimonial[],
};

// Backend API URL — update this when deploying
const rawApiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001';
export const API_BASE_URL = rawApiUrl.replace(/\/+$/, '');
