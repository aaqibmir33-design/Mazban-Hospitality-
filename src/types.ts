export interface SiteSettings {
  id: number;
  businessName: string;
  founderName: string;
  tagline: string;
  heroHeading: string;
  heroSubheading: string;
  introHeading: string;
  introBody: string;
  ctaHeading: string;
  phone: string;
  whatsappNumber: string;
  email: string;
  officeAddress: string;
  businessHours: string;
  instagramUrl: string;
  facebookUrl: string;
  mapLat: string;
  mapLng: string;
  mapLocationLabel: string;
}

export interface ServiceItem {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  highlights: string[];
  imageUrl: string;
  sortOrder: number;
  isActive: boolean;
}

export interface MenuItem {
  id: number;
  name: string;
  category: string;
  description: string;
  samplePrice: string;
  isVegetarian: boolean;
  isSignature: boolean;
  imageUrl: string;
  sortOrder: number;
  isAvailable: boolean;
}

export interface GalleryItem {
  id: number;
  title: string;
  category: string;
  caption: string;
  imageUrl: string;
  sortOrder: number;
}

export interface TestimonialItem {
  id: number;
  clientName: string;
  eventType: string;
  eventLocation: string;
  quote: string;
  isDemo: boolean;
  isPublished: boolean;
}

export interface BookingItem {
  id: number;
  referenceNumber: string;
  customerName: string;
  phone: string;
  email: string;
  eventType: string;
  eventDate: string;
  eventLocation: string;
  guestCount: number;
  preferredCuisine: string;
  estimatedBudget: string;
  additionalRequirements: string;
  status: 'new' | 'pending' | 'confirmed' | 'completed' | 'cancelled' | string;
  adminNotes: string;
  createdAt: string;
}

export interface ContactMessageItem {
  id: number;
  referenceNumber: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: 'unread' | 'read' | 'replied' | string;
  createdAt: string;
}

export interface AppUser {
  id: number;
  uid: string;
  email: string;
  name: string;
  role: 'admin' | 'viewer' | string;
  createdAt?: string;
}

export const MENU_CATEGORIES = [
  'Traditional Kashmiri Wazwan',
  'Kashmiri Vegetarian Dishes',
  'Indian Cuisine',
  'Mughlai Cuisine',
  'Continental Cuisine',
  'Desserts',
  'Beverages',
] as const;

export const GALLERY_CATEGORIES = [
  'Kashmiri Wazwan',
  'Wedding Buffets',
  'Traditional Food Presentation',
  'Luxury Dining Arrangements',
  'Catering Decorations',
  'Live Food Stations',
] as const;
