import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  name: text('name').notNull().default(''),
  role: text('role').notNull().default('viewer'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const siteSettings = pgTable('site_settings', {
  id: serial('id').primaryKey(),
  businessName: text('business_name').notNull().default('ZAFFRAN HOSPITALITY'),
  founderName: text('founder_name').notNull().default('Aaqib Ahmad Mir'),
  tagline: text('tagline').notNull().default('Where Every Celebration Becomes a Feast.'),
  heroHeading: text('hero_heading').notNull().default('EXPERIENCE THE ART OF FINE HOSPITALITY'),
  heroSubheading: text('hero_subheading')
    .notNull()
    .default(
      'From royal Kashmiri Wazwan to unforgettable wedding celebrations, we bring exceptional flavours and hospitality to every occasion.'
    ),
  introHeading: text('intro_heading')
    .notNull()
    .default('A Tradition of Taste. A Passion for Hospitality.'),
  introBody: text('intro_body')
    .notNull()
    .default(
      'Rooted in the culinary heritage of the Kashmir Valley, Zaffran Hospitality brings ceremonial Wazwan craftsmanship, refined multi-cuisine kitchens, and attentive five-star service to milestone weddings, corporate summits, and private gatherings across Jammu & Kashmir.'
    ),
  ctaHeading: text('cta_heading')
    .notNull()
    .default('LET US MAKE YOUR CELEBRATION UNFORGETTABLE.'),
  phone: text('phone').notNull().default('+91 7006770665'),
  whatsappNumber: text('whatsapp_number').notNull().default('+91 7006770665'),
  email: text('email').notNull().default(''),
  officeAddress: text('office_address')
    .notNull()
    .default('Singhpora, Pattan, Jammu & Kashmir, India.'),
  businessHours: text('business_hours').notNull().default('Monday – Sunday · 9:00 AM – 9:00 PM IST'),
  instagramUrl: text('instagram_url').notNull().default(''),
  facebookUrl: text('facebook_url').notNull().default(''),
  mapLat: text('map_lat').notNull().default('34.1656'),
  mapLng: text('map_lng').notNull().default('74.5582'),
  mapLocationLabel: text('map_location_label')
    .notNull()
    .default('Zaffran Hospitality · Singhpora, Pattan, Jammu & Kashmir'),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const services = pgTable('services', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  subtitle: text('subtitle').notNull(),
  description: text('description').notNull(),
  highlights: jsonb('highlights').$type<string[]>().notNull().default([]),
  imageUrl: text('image_url').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
  isActive: boolean('is_active').notNull().default(true),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const menuItems = pgTable('menu_items', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  category: text('category').notNull(),
  description: text('description').notNull(),
  samplePrice: text('sample_price').notNull().default(''),
  isVegetarian: boolean('is_vegetarian').notNull().default(false),
  isSignature: boolean('is_signature').notNull().default(false),
  imageUrl: text('image_url').notNull().default(''),
  sortOrder: integer('sort_order').notNull().default(0),
  isAvailable: boolean('is_available').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const galleryItems = pgTable('gallery_items', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  category: text('category').notNull(),
  caption: text('caption').notNull(),
  imageUrl: text('image_url').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const testimonials = pgTable('testimonials', {
  id: serial('id').primaryKey(),
  clientName: text('client_name').notNull(),
  eventType: text('event_type').notNull(),
  eventLocation: text('event_location').notNull(),
  quote: text('quote').notNull(),
  isDemo: boolean('is_demo').notNull().default(true),
  isPublished: boolean('is_published').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const bookings = pgTable('bookings', {
  id: serial('id').primaryKey(),
  referenceNumber: text('reference_number').notNull().unique(),
  customerName: text('customer_name').notNull(),
  phone: text('phone').notNull(),
  email: text('email').notNull(),
  eventType: text('event_type').notNull(),
  eventDate: text('event_date').notNull(),
  eventLocation: text('event_location').notNull(),
  guestCount: integer('guest_count').notNull(),
  preferredCuisine: text('preferred_cuisine').notNull(),
  estimatedBudget: text('estimated_budget').notNull(),
  additionalRequirements: text('additional_requirements').notNull().default(''),
  status: text('status').notNull().default('new'),
  adminNotes: text('admin_notes').notNull().default(''),
  dedupeHash: text('dedupe_hash').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const contactMessages = pgTable('contact_messages', {
  id: serial('id').primaryKey(),
  referenceNumber: text('reference_number').notNull().unique(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  phone: text('phone').notNull(),
  subject: text('subject').notNull(),
  message: text('message').notNull(),
  status: text('status').notNull().default('unread'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const uploadedImages = pgTable('uploaded_images', {
  id: serial('id').primaryKey(),
  filename: text('filename').notNull(),
  mimeType: text('mime_type').notNull(),
  dataBase64: text('data_base64').notNull(),
  sizeBytes: integer('size_bytes').notNull(),
  uploadedByUid: text('uploaded_by_uid').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
