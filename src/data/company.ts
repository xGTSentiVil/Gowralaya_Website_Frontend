export const company = {
  name: 'Sri Gowralaya Builders and Promoters',
  shortName: 'Sri Gowralaya',
  tagline: 'Building Dreams, Crafting Legacies',
  heroTagline: 'Build Your Future With Us',
  phone: '+91 98411 37507',
  phoneRaw: '919841137507',
  email: 'sreegowralaya@gmail.com',
  address: '123, Mount Road, T. Nagar, Chennai - 600017, Tamil Nadu, India',
  mapEmbedUrl:
    'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3886.8080692275647!2d80.22929831482168!3d13.045347590775498!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMTPCsDA1JzA3LjMiTiA4MMKwMTInNDIuMCJF!5e0!3m2!1sen!2sin!4v1234567890',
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
};

// Backend API URL — update this when deploying
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
