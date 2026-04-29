export interface Service {
  id: string;
  title: string;
  description: string;
  icon: string; // lucide-react icon name
  features: string[];
}

export const services: Service[] = [
  {
    id: 'home-construction',
    title: 'Home Construction',
    description:
      'From foundation to finishing, we build your dream home with precision and care. Our expert team ensures every detail meets the highest standards of quality and craftsmanship.',
    icon: 'Home',
    features: [
      'Custom floor plans',
      'Premium materials',
      'Earthquake-resistant structures',
      'Timely delivery',
    ],
  },
  {
    id: 'renovation',
    title: 'Renovation & Remodeling',
    description:
      'Transform your existing space into something extraordinary. Whether it\'s a kitchen upgrade, bathroom remodel, or a complete home makeover, we bring your vision to life.',
    icon: 'Hammer',
    features: [
      'Kitchen & bathroom remodeling',
      'Structural modifications',
      'Modern upgrades',
      'Minimal disruption',
    ],
  },
  {
    id: 'interior-design',
    title: 'Interior Design',
    description:
      'Create stunning interiors that reflect your personality and lifestyle. Our design team combines aesthetics with functionality to deliver spaces that inspire.',
    icon: 'Palette',
    features: [
      'Space planning',
      'Custom furniture',
      'Lighting design',
      'Material selection',
    ],
  },
  {
    id: 'commercial-buildings',
    title: 'Commercial Buildings',
    description:
      'We construct state-of-the-art commercial spaces including offices, retail complexes, and business parks. Built for functionality, designed for impression.',
    icon: 'Building2',
    features: [
      'Office complexes',
      'Retail spaces',
      'Business parks',
      'Smart building systems',
    ],
  },
  {
    id: 'project-planning',
    title: 'Project Planning',
    description:
      'Comprehensive project planning services from concept to completion. We handle permits, timelines, budgets, and coordination to ensure a smooth building process.',
    icon: 'ClipboardList',
    features: [
      'Feasibility studies',
      'Budget estimation',
      'Timeline management',
      'Regulatory compliance',
    ],
  },
  {
    id: 'architecture-consulting',
    title: 'Architecture Consulting',
    description:
      'Expert architectural guidance for residential and commercial projects. We help you make informed decisions about design, materials, and sustainable building practices.',
    icon: 'Compass',
    features: [
      'Design consultation',
      'Structural analysis',
      'Sustainable design',
      'Vastu compliance',
    ],
  },
];
