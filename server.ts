import crypto from 'crypto';
import express from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import multer from 'multer';
import { createServer as createViteServer } from 'vite';
import { and, asc, desc, eq, gte, sql } from 'drizzle-orm';
import * as dotenv from 'dotenv';
import { db } from './src/db/index.ts';
import {
  bookings,
  contactMessages,
  galleryItems,
  menuItems,
  services,
  siteSettings,
  testimonials,
  uploadedImages,
  users,
} from './src/db/schema.ts';
import { ensureSeeded } from './src/db/seed.ts';
import { requireAdmin, requireAuth, type AuthRequest } from './src/middleware/auth.ts';

dotenv.config();

const PORT = 3000;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_BOOKING_STATUSES = new Set([
  'new',
  'pending',
  'confirmed',
  'completed',
  'cancelled',
]);
const ALLOWED_MESSAGE_STATUSES = new Set(['unread', 'read', 'replied']);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB max
  },
  fileFilter: (_req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPEG, PNG, and WebP images are permitted.'));
    }
  },
});

function sanitizeUrl(url: unknown): string {
  if (typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return trimmed;
    }
    return '';
  } catch {
    return '';
  }
}

function generateReferenceNumber(prefix: string): string {
  const year = new Date().getFullYear();
  const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `${prefix}-${year}-${randomPart}`;
}

function normalizePhoneDigits(phone: string): string {
  return phone.replace(/[^0-9+]/g, '');
}

function isValidPhone(phone: string): boolean {
  const digitsOnly = phone.replace(/\D/g, '');
  return digitsOnly.length >= 7 && digitsOnly.length <= 15;
}

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '2mb' }));

  // SEO robots.txt & sitemap.xml
  app.get('/robots.txt', (req, res) => {
    const baseUrl =
      process.env['APP_URL'] || `${req.protocol}://${req.get('host') ?? 'localhost:3000'}`;
    res.type('text/plain');
    res.send(
      `User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${baseUrl}/sitemap.xml\n`
    );
  });

  app.get('/sitemap.xml', (req, res) => {
    const baseUrl =
      process.env['APP_URL'] || `${req.protocol}://${req.get('host') ?? 'localhost:3000'}`;
    const routes = [
      '/',
      '/about',
      '/services',
      '/wazwan',
      '/menu',
      '/gallery',
      '/book',
      '/contact',
      '/privacy-policy',
      '/privacy-policy.html',
      '/terms',
      '/terms-and-conditions.html',
    ];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes
      .map(
        (route) =>
          `  <url>\n    <loc>${baseUrl}${route}</loc>\n    <changefreq>weekly</changefreq>\n  </url>`
      )
      .join('\n')}\n</urlset>`;
    res.type('application/xml');
    res.send(xml);
  });

  // Public bootstrap endpoint
  app.get('/api/bootstrap', async (_req, res) => {
    try {
      await ensureSeeded();
      const [settingsRows, serviceRows, menuRows, galleryRows, testimonialRows] =
        await Promise.all([
          db.select().from(siteSettings).orderBy(asc(siteSettings.id)).limit(1),
          db
            .select()
            .from(services)
            .where(eq(services.isActive, true))
            .orderBy(asc(services.sortOrder), asc(services.id)),
          db
            .select()
            .from(menuItems)
            .where(eq(menuItems.isAvailable, true))
            .orderBy(asc(menuItems.sortOrder), asc(menuItems.id)),
          db
            .select()
            .from(galleryItems)
            .orderBy(asc(galleryItems.sortOrder), asc(galleryItems.id)),
          db
            .select()
            .from(testimonials)
            .where(eq(testimonials.isPublished, true))
            .orderBy(asc(testimonials.id)),
        ]);

      res.json({
        settings: settingsRows[0] ?? null,
        services: serviceRows,
        menuItems: menuRows,
        galleryItems: galleryRows,
        testimonials: testimonialRows,
      });
    } catch (error) {
      console.error('Failed to load bootstrap data:', error);
      res.status(500).json({ error: 'Unable to load hospitality data at this moment.' });
    }
  });

  // Serve persistent uploaded images from PostgreSQL
  app.get('/api/uploads/:id', async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid image ID' });
      return;
    }
    try {
      const rows = await db
        .select()
        .from(uploadedImages)
        .where(eq(uploadedImages.id, id))
        .limit(1);
      if (rows.length === 0) {
        res.status(404).json({ error: 'Image not found' });
        return;
      }
      const img = rows[0];
      const buffer = Buffer.from(img.dataBase64, 'base64');
      res.setHeader('Content-Type', img.mimeType);
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      res.send(buffer);
    } catch (error) {
      console.error('Error serving uploaded image:', error);
      res.status(500).json({ error: 'Unable to retrieve image' });
    }
  });

  // Public booking / catering enquiry submission
  app.post('/api/bookings', async (req, res) => {
    try {
      const body = req.body ?? {};
      const customerName = String(body.customerName ?? '').trim();
      const phone = String(body.phone ?? '').trim();
      const email = String(body.email ?? '').trim().toLowerCase();
      const eventType = String(body.eventType ?? '').trim();
      const eventDate = String(body.eventDate ?? '').trim();
      const eventLocation = String(body.eventLocation ?? '').trim();
      const guestCount = Number(body.guestCount);
      const preferredCuisine = String(body.preferredCuisine ?? '').trim();
      const estimatedBudget = String(body.estimatedBudget ?? '').trim();
      const additionalRequirements = String(body.additionalRequirements ?? '').trim();

      if (
        !customerName ||
        !phone ||
        !email ||
        !eventType ||
        !eventDate ||
        !eventLocation ||
        !preferredCuisine ||
        !estimatedBudget
      ) {
        res.status(400).json({ error: 'Please complete all required enquiry fields.' });
        return;
      }

      if (!isValidPhone(phone)) {
        res
          .status(400)
          .json({ error: 'Please enter a valid contact phone number (7 to 15 digits).' });
        return;
      }

      if (!EMAIL_REGEX.test(email)) {
        res.status(400).json({ error: 'Please enter a valid email address.' });
        return;
      }

      if (!Number.isInteger(guestCount) || guestCount < 10 || guestCount > 50000) {
        res
          .status(400)
          .json({ error: 'Number of guests must be a whole number between 10 and 50,000.' });
        return;
      }

      // Duplicate submission protection within 24 hours
      const dedupeHash = crypto
        .createHash('sha256')
        .update(`${email}|${eventDate}|${eventType.toLowerCase()}|${normalizePhoneDigits(phone)}`)
        .digest('hex');

      const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000);
      const recentDuplicates = await db
        .select()
        .from(bookings)
        .where(and(eq(bookings.dedupeHash, dedupeHash), gte(bookings.createdAt, cutoff)))
        .limit(1);

      if (recentDuplicates.length > 0) {
        res.status(409).json({
          error: `An enquiry for this event date and contact already exists (Reference: ${recentDuplicates[0].referenceNumber}).`,
          referenceNumber: recentDuplicates[0].referenceNumber,
        });
        return;
      }

      const referenceNumber = generateReferenceNumber('ZAF');
      const inserted = await db
        .insert(bookings)
        .values({
          referenceNumber,
          customerName,
          phone,
          email,
          eventType,
          eventDate,
          eventLocation,
          guestCount,
          preferredCuisine,
          estimatedBudget,
          additionalRequirements,
          status: 'new',
          dedupeHash,
        })
        .returning();

      res.status(201).json({
        booking: inserted[0],
        message: 'Your catering enquiry has been recorded.',
      });
    } catch (error) {
      console.error('Failed to submit booking enquiry:', error);
      res.status(500).json({ error: 'Unable to submit your catering enquiry right now.' });
    }
  });

  // Public contact message submission
  app.post('/api/contact', async (req, res) => {
    try {
      const body = req.body ?? {};
      const name = String(body.name ?? '').trim();
      const email = String(body.email ?? '').trim().toLowerCase();
      const phone = String(body.phone ?? '').trim();
      const subject = String(body.subject ?? '').trim();
      const message = String(body.message ?? '').trim();

      if (!name || !email || !phone || !subject || !message) {
        res.status(400).json({ error: 'Please complete all required contact fields.' });
        return;
      }

      if (!EMAIL_REGEX.test(email)) {
        res.status(400).json({ error: 'Please enter a valid email address.' });
        return;
      }

      if (!isValidPhone(phone)) {
        res.status(400).json({ error: 'Please enter a valid phone number.' });
        return;
      }

      const referenceNumber = generateReferenceNumber('ZAF-MSG');
      const inserted = await db
        .insert(contactMessages)
        .values({
          referenceNumber,
          name,
          email,
          phone,
          subject,
          message,
          status: 'unread',
        })
        .returning();

      res.status(201).json({
        contactMessage: inserted[0],
        message: 'Your message has been received by our hospitality desk.',
      });
    } catch (error) {
      console.error('Failed to save contact message:', error);
      res.status(500).json({ error: 'Unable to submit your message right now.' });
    }
  });

  // Auth user profile endpoint
  app.get('/api/auth/me', requireAuth, async (req: AuthRequest, res) => {
    res.json({ user: req.appUser });
  });

  // Admin overview & full CRUD endpoints
  app.get('/api/admin/overview', requireAuth, requireAdmin, async (_req, res) => {
    try {
      await ensureSeeded();
      const [
        allBookings,
        allMessages,
        allServices,
        allMenu,
        allGallery,
        allTestimonials,
        settingsRows,
        allUsers,
      ] = await Promise.all([
        db.select().from(bookings).orderBy(desc(bookings.createdAt)),
        db.select().from(contactMessages).orderBy(desc(contactMessages.createdAt)),
        db.select().from(services).orderBy(asc(services.sortOrder), asc(services.id)),
        db.select().from(menuItems).orderBy(asc(menuItems.sortOrder), asc(menuItems.id)),
        db.select().from(galleryItems).orderBy(asc(galleryItems.sortOrder), asc(galleryItems.id)),
        db.select().from(testimonials).orderBy(asc(testimonials.id)),
        db.select().from(siteSettings).orderBy(asc(siteSettings.id)).limit(1),
        db
          .select({
            id: users.id,
            uid: users.uid,
            email: users.email,
            name: users.name,
            role: users.role,
            createdAt: users.createdAt,
          })
          .from(users)
          .orderBy(asc(users.id)),
      ]);

      const stats = {
        totalEnquiries: allBookings.length,
        newBookings: allBookings.filter((b) => b.status === 'new').length,
        confirmedBookings: allBookings.filter((b) => b.status === 'confirmed').length,
        pendingEnquiries: allBookings.filter((b) => b.status === 'pending').length,
        unreadMessages: allMessages.filter((m) => m.status === 'unread').length,
      };

      res.json({
        stats,
        bookings: allBookings,
        messages: allMessages,
        services: allServices,
        menuItems: allMenu,
        galleryItems: allGallery,
        testimonials: allTestimonials,
        settings: settingsRows[0] ?? null,
        users: allUsers,
      });
    } catch (error) {
      console.error('Admin overview failed:', error);
      res.status(500).json({ error: 'Unable to load admin dashboard data.' });
    }
  });

  // Image upload endpoint
  app.post('/api/admin/upload', requireAuth, requireAdmin, (req: AuthRequest, res) => {
    upload.single('image')(req, res, async (err) => {
      if (err) {
        res.status(400).json({ error: err.message || 'Invalid image upload' });
        return;
      }
      if (!req.file) {
        res.status(400).json({ error: 'No image file provided.' });
        return;
      }
      try {
        const base64 = req.file.buffer.toString('base64');
        const safeName = path.basename(req.file.originalname || 'upload.jpg').slice(0, 120);
        const inserted = await db
          .insert(uploadedImages)
          .values({
            filename: safeName,
            mimeType: req.file.mimetype,
            dataBase64: base64,
            sizeBytes: req.file.size,
            uploadedByUid: req.appUser!.uid,
          })
          .returning({ id: uploadedImages.id, filename: uploadedImages.filename });

        const id = inserted[0].id;
        res.status(201).json({
          id,
          url: `/api/uploads/${id}`,
          filename: inserted[0].filename,
        });
      } catch (dbErr) {
        console.error('Failed to store uploaded image:', dbErr);
        res.status(500).json({ error: 'Failed to store uploaded image.' });
      }
    });
  });

  function escapeCsvCell(raw: unknown): string {
    const str = String(raw ?? '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
    return `"${safe.replace(/"/g, '""')}"`;
  }

  // Export customer catering booking enquiries to CSV
  app.get('/api/admin/bookings/export.csv', requireAuth, requireAdmin, async (req, res) => {
    try {
      const statusFilter = String(req.query.status ?? 'all').trim().toLowerCase();
      const searchQuery = String(req.query.q ?? '').trim().toLowerCase();

      const rows = await db.select().from(bookings).orderBy(desc(bookings.createdAt));

      const filtered = rows.filter((b) => {
        if (statusFilter !== 'all' && ALLOWED_BOOKING_STATUSES.has(statusFilter)) {
          if (b.status.toLowerCase() !== statusFilter) return false;
        }
        if (searchQuery) {
          const matches =
            b.customerName.toLowerCase().includes(searchQuery) ||
            b.referenceNumber.toLowerCase().includes(searchQuery) ||
            b.email.toLowerCase().includes(searchQuery) ||
            b.eventLocation.toLowerCase().includes(searchQuery) ||
            b.eventType.toLowerCase().includes(searchQuery);
          if (!matches) return false;
        }
        return true;
      });

      const headers = [
        'Reference Number',
        'Status',
        'Customer Name',
        'Phone Number',
        'Email Address',
        'Event Type',
        'Event Date',
        'Event Location',
        'Guest Count',
        'Preferred Cuisine',
        'Estimated Budget',
        'Additional Requirements',
        'Admin Notes',
        'Submitted At (UTC)',
      ];

      const csvLines = [
        headers.map(escapeCsvCell).join(','),
        ...filtered.map((b) =>
          [
            b.referenceNumber,
            b.status.toUpperCase(),
            b.customerName,
            b.phone,
            b.email,
            b.eventType,
            b.eventDate,
            b.eventLocation,
            b.guestCount,
            b.preferredCuisine,
            b.estimatedBudget,
            b.additionalRequirements,
            b.adminNotes,
            b.createdAt instanceof Date ? b.createdAt.toISOString() : String(b.createdAt ?? ''),
          ]
            .map(escapeCsvCell)
            .join(',')
        ),
      ];

      const dateSlug = new Date().toISOString().split('T')[0];
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="zaffran-hospitality-bookings-${dateSlug}.csv"`
      );
      res.send(`\uFEFF${csvLines.join('\r\n')}`);
    } catch (error) {
      console.error('Failed to export bookings CSV:', error);
      res.status(500).json({ error: 'Unable to export booking enquiries.' });
    }
  });

  // Booking status & notes management
  app.patch('/api/admin/bookings/:id', requireAuth, requireAdmin, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid booking ID.' });
      return;
    }
    const status = String(req.body?.status ?? '').trim();
    const adminNotes = String(req.body?.adminNotes ?? '').trim();

    if (!ALLOWED_BOOKING_STATUSES.has(status)) {
      res.status(400).json({ error: 'Invalid booking status value.' });
      return;
    }

    try {
      const updated = await db
        .update(bookings)
        .set({ status, adminNotes, updatedAt: new Date() })
        .where(eq(bookings.id, id))
        .returning();
      if (updated.length === 0) {
        res.status(404).json({ error: 'Booking not found.' });
        return;
      }
      res.json({ booking: updated[0] });
    } catch (error) {
      console.error('Failed to update booking:', error);
      res.status(500).json({ error: 'Unable to update booking.' });
    }
  });

  app.delete('/api/admin/bookings/:id', requireAuth, requireAdmin, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid booking ID.' });
      return;
    }
    try {
      const deleted = await db.delete(bookings).where(eq(bookings.id, id)).returning();
      if (deleted.length === 0) {
        res.status(404).json({ error: 'Booking not found.' });
        return;
      }
      res.json({ deletedId: id });
    } catch (error) {
      console.error('Failed to delete booking:', error);
      res.status(500).json({ error: 'Unable to delete booking.' });
    }
  });

  // Contact messages management
  app.patch('/api/admin/messages/:id', requireAuth, requireAdmin, async (req, res) => {
    const id = Number(req.params.id);
    const status = String(req.body?.status ?? '').trim();
    if (!Number.isInteger(id) || id <= 0 || !ALLOWED_MESSAGE_STATUSES.has(status)) {
      res.status(400).json({ error: 'Invalid message ID or status.' });
      return;
    }
    try {
      const updated = await db
        .update(contactMessages)
        .set({ status })
        .where(eq(contactMessages.id, id))
        .returning();
      if (updated.length === 0) {
        res.status(404).json({ error: 'Message not found.' });
        return;
      }
      res.json({ message: updated[0] });
    } catch (error) {
      console.error('Failed to update contact message:', error);
      res.status(500).json({ error: 'Unable to update message.' });
    }
  });

  app.delete('/api/admin/messages/:id', requireAuth, requireAdmin, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid message ID.' });
      return;
    }
    try {
      const deleted = await db
        .delete(contactMessages)
        .where(eq(contactMessages.id, id))
        .returning();
      if (deleted.length === 0) {
        res.status(404).json({ error: 'Message not found.' });
        return;
      }
      res.json({ deletedId: id });
    } catch (error) {
      console.error('Failed to delete contact message:', error);
      res.status(500).json({ error: 'Unable to delete message.' });
    }
  });

  // Menu CRUD
  app.post('/api/admin/menu', requireAuth, requireAdmin, async (req, res) => {
    try {
      const b = req.body ?? {};
      const name = String(b.name ?? '').trim();
      const category = String(b.category ?? '').trim();
      const description = String(b.description ?? '').trim();
      const samplePrice = String(b.samplePrice ?? '').trim();
      const imageUrl = sanitizeUrl(b.imageUrl);
      const isVegetarian = Boolean(b.isVegetarian);
      const isSignature = Boolean(b.isSignature);
      const isAvailable = b.isAvailable === undefined ? true : Boolean(b.isAvailable);

      if (!name || !category || !description) {
        res.status(400).json({ error: 'Dish name, category, and description are required.' });
        return;
      }

      const inserted = await db
        .insert(menuItems)
        .values({
          name,
          category,
          description,
          samplePrice,
          imageUrl,
          isVegetarian,
          isSignature,
          isAvailable,
          sortOrder: Number(b.sortOrder ?? 0) || 0,
        })
        .returning();
      res.status(201).json({ item: inserted[0] });
    } catch (error) {
      console.error('Failed to create menu item:', error);
      res.status(500).json({ error: 'Unable to create menu item.' });
    }
  });

  app.patch('/api/admin/menu/:id', requireAuth, requireAdmin, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid menu item ID.' });
      return;
    }
    try {
      const b = req.body ?? {};
      const name = String(b.name ?? '').trim();
      const category = String(b.category ?? '').trim();
      const description = String(b.description ?? '').trim();
      const samplePrice = String(b.samplePrice ?? '').trim();
      const imageUrl = sanitizeUrl(b.imageUrl);
      const isVegetarian = Boolean(b.isVegetarian);
      const isSignature = Boolean(b.isSignature);
      const isAvailable = b.isAvailable === undefined ? true : Boolean(b.isAvailable);

      if (!name || !category || !description) {
        res.status(400).json({ error: 'Dish name, category, and description are required.' });
        return;
      }

      const updated = await db
        .update(menuItems)
        .set({
          name,
          category,
          description,
          samplePrice,
          imageUrl,
          isVegetarian,
          isSignature,
          isAvailable,
        })
        .where(eq(menuItems.id, id))
        .returning();

      if (updated.length === 0) {
        res.status(404).json({ error: 'Menu item not found.' });
        return;
      }
      res.json({ item: updated[0] });
    } catch (error) {
      console.error('Failed to update menu item:', error);
      res.status(500).json({ error: 'Unable to update menu item.' });
    }
  });

  app.delete('/api/admin/menu/:id', requireAuth, requireAdmin, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid menu item ID.' });
      return;
    }
    try {
      const deleted = await db.delete(menuItems).where(eq(menuItems.id, id)).returning();
      if (deleted.length === 0) {
        res.status(404).json({ error: 'Menu item not found.' });
        return;
      }
      res.json({ deletedId: id });
    } catch (error) {
      console.error('Failed to delete menu item:', error);
      res.status(500).json({ error: 'Unable to delete menu item.' });
    }
  });

  // Gallery CRUD
  app.post('/api/admin/gallery', requireAuth, requireAdmin, async (req, res) => {
    try {
      const b = req.body ?? {};
      const title = String(b.title ?? '').trim();
      const category = String(b.category ?? '').trim();
      const caption = String(b.caption ?? '').trim();
      const imageUrl = sanitizeUrl(b.imageUrl);

      if (!title || !category || !imageUrl) {
        res.status(400).json({ error: 'Title, category, and image are required.' });
        return;
      }

      const inserted = await db
        .insert(galleryItems)
        .values({
          title,
          category,
          caption: caption || title,
          imageUrl,
          sortOrder: Number(b.sortOrder ?? 0) || 0,
        })
        .returning();
      res.status(201).json({ item: inserted[0] });
    } catch (error) {
      console.error('Failed to add gallery item:', error);
      res.status(500).json({ error: 'Unable to add gallery photograph.' });
    }
  });

  app.patch('/api/admin/gallery/:id', requireAuth, requireAdmin, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid gallery item ID.' });
      return;
    }
    try {
      const b = req.body ?? {};
      const title = String(b.title ?? '').trim();
      const category = String(b.category ?? '').trim();
      const caption = String(b.caption ?? '').trim();
      const imageUrl = sanitizeUrl(b.imageUrl);

      if (!title || !category || !imageUrl) {
        res.status(400).json({ error: 'Title, category, and image are required.' });
        return;
      }

      const updated = await db
        .update(galleryItems)
        .set({ title, category, caption, imageUrl })
        .where(eq(galleryItems.id, id))
        .returning();

      if (updated.length === 0) {
        res.status(404).json({ error: 'Gallery item not found.' });
        return;
      }
      res.json({ item: updated[0] });
    } catch (error) {
      console.error('Failed to update gallery item:', error);
      res.status(500).json({ error: 'Unable to update gallery item.' });
    }
  });

  app.delete('/api/admin/gallery/:id', requireAuth, requireAdmin, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid gallery item ID.' });
      return;
    }
    try {
      const deleted = await db
        .delete(galleryItems)
        .where(eq(galleryItems.id, id))
        .returning();
      if (deleted.length === 0) {
        res.status(404).json({ error: 'Gallery item not found.' });
        return;
      }
      res.json({ deletedId: id });
    } catch (error) {
      console.error('Failed to delete gallery item:', error);
      res.status(500).json({ error: 'Unable to delete gallery item.' });
    }
  });

  // Testimonials CRUD
  app.post('/api/admin/testimonials', requireAuth, requireAdmin, async (req, res) => {
    try {
      const b = req.body ?? {};
      const clientName = String(b.clientName ?? '').trim();
      const eventType = String(b.eventType ?? '').trim();
      const eventLocation = String(b.eventLocation ?? '').trim();
      const quote = String(b.quote ?? '').trim();
      const isDemo = b.isDemo === undefined ? false : Boolean(b.isDemo);
      const isPublished = b.isPublished === undefined ? true : Boolean(b.isPublished);

      if (!clientName || !eventType || !eventLocation || !quote) {
        res.status(400).json({ error: 'All testimonial fields are required.' });
        return;
      }

      const inserted = await db
        .insert(testimonials)
        .values({
          clientName,
          eventType,
          eventLocation,
          quote,
          isDemo,
          isPublished,
        })
        .returning();
      res.status(201).json({ item: inserted[0] });
    } catch (error) {
      console.error('Failed to create testimonial:', error);
      res.status(500).json({ error: 'Unable to add testimonial.' });
    }
  });

  app.patch('/api/admin/testimonials/:id', requireAuth, requireAdmin, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid testimonial ID.' });
      return;
    }
    try {
      const b = req.body ?? {};
      const clientName = String(b.clientName ?? '').trim();
      const eventType = String(b.eventType ?? '').trim();
      const eventLocation = String(b.eventLocation ?? '').trim();
      const quote = String(b.quote ?? '').trim();
      const isDemo = Boolean(b.isDemo);
      const isPublished = Boolean(b.isPublished);

      if (!clientName || !eventType || !eventLocation || !quote) {
        res.status(400).json({ error: 'All testimonial fields are required.' });
        return;
      }

      const updated = await db
        .update(testimonials)
        .set({ clientName, eventType, eventLocation, quote, isDemo, isPublished })
        .where(eq(testimonials.id, id))
        .returning();
      if (updated.length === 0) {
        res.status(404).json({ error: 'Testimonial not found.' });
        return;
      }
      res.json({ item: updated[0] });
    } catch (error) {
      console.error('Failed to update testimonial:', error);
      res.status(500).json({ error: 'Unable to update testimonial.' });
    }
  });

  app.delete('/api/admin/testimonials/:id', requireAuth, requireAdmin, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid testimonial ID.' });
      return;
    }
    try {
      const deleted = await db
        .delete(testimonials)
        .where(eq(testimonials.id, id))
        .returning();
      if (deleted.length === 0) {
        res.status(404).json({ error: 'Testimonial not found.' });
        return;
      }
      res.json({ deletedId: id });
    } catch (error) {
      console.error('Failed to delete testimonial:', error);
      res.status(500).json({ error: 'Unable to delete testimonial.' });
    }
  });

  // Services update
  app.patch('/api/admin/services/:id', requireAuth, requireAdmin, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid service ID.' });
      return;
    }
    try {
      const b = req.body ?? {};
      const title = String(b.title ?? '').trim();
      const subtitle = String(b.subtitle ?? '').trim();
      const description = String(b.description ?? '').trim();
      const imageUrl = sanitizeUrl(b.imageUrl);
      const highlights = Array.isArray(b.highlights)
        ? b.highlights.map((h: unknown) => String(h).trim()).filter(Boolean)
        : [];
      const isActive = b.isActive === undefined ? true : Boolean(b.isActive);

      if (!title || !subtitle || !description || !imageUrl) {
        res.status(400).json({ error: 'Service title, subtitle, description, and image are required.' });
        return;
      }

      const updated = await db
        .update(services)
        .set({
          title,
          subtitle,
          description,
          highlights,
          imageUrl,
          isActive,
          updatedAt: new Date(),
        })
        .where(eq(services.id, id))
        .returning();

      if (updated.length === 0) {
        res.status(404).json({ error: 'Service not found.' });
        return;
      }
      res.json({ service: updated[0] });
    } catch (error) {
      console.error('Failed to update service:', error);
      res.status(500).json({ error: 'Unable to update service.' });
    }
  });

  // Website content & contact settings update
  app.patch('/api/admin/settings', requireAuth, requireAdmin, async (req, res) => {
    try {
      await ensureSeeded();
      const b = req.body ?? {};
      const existing = await db
        .select()
        .from(siteSettings)
        .orderBy(asc(siteSettings.id))
        .limit(1);

      if (existing.length === 0) {
        res.status(404).json({ error: 'Site settings record not found.' });
        return;
      }

      const current = existing[0];
      const updated = await db
        .update(siteSettings)
        .set({
          businessName: String(b.businessName ?? current.businessName).trim() || current.businessName,
          founderName: String(b.founderName ?? current.founderName).trim() || current.founderName,
          tagline: String(b.tagline ?? current.tagline).trim() || current.tagline,
          heroHeading: String(b.heroHeading ?? current.heroHeading).trim() || current.heroHeading,
          heroSubheading:
            String(b.heroSubheading ?? current.heroSubheading).trim() || current.heroSubheading,
          introHeading:
            String(b.introHeading ?? current.introHeading).trim() || current.introHeading,
          introBody: String(b.introBody ?? current.introBody).trim() || current.introBody,
          ctaHeading: String(b.ctaHeading ?? current.ctaHeading).trim() || current.ctaHeading,
          phone: String(b.phone ?? current.phone).trim(),
          whatsappNumber: String(b.whatsappNumber ?? current.whatsappNumber).trim(),
          email: String(b.email ?? current.email).trim(),
          officeAddress: String(b.officeAddress ?? current.officeAddress).trim(),
          businessHours: String(b.businessHours ?? current.businessHours).trim(),
          instagramUrl: sanitizeUrl(b.instagramUrl ?? current.instagramUrl),
          facebookUrl: sanitizeUrl(b.facebookUrl ?? current.facebookUrl),
          mapLat: String(b.mapLat ?? current.mapLat).trim() || '34.1656',
          mapLng: String(b.mapLng ?? current.mapLng).trim() || '74.5582',
          mapLocationLabel:
            String(b.mapLocationLabel ?? current.mapLocationLabel).trim() ||
            'Zaffran Hospitality · Singhpora, Pattan, Jammu & Kashmir',
          updatedAt: new Date(),
        })
        .where(eq(siteSettings.id, current.id))
        .returning();

      res.json({ settings: updated[0] });
    } catch (error) {
      console.error('Failed to update site settings:', error);
      res.status(500).json({ error: 'Unable to update website settings.' });
    }
  });

  // Admin role management
  app.patch('/api/admin/users/:id/role', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
    const id = Number(req.params.id);
    const role = String(req.body?.role ?? '').trim();
    if (!Number.isInteger(id) || id <= 0 || !['admin', 'viewer'].includes(role)) {
      res.status(400).json({ error: 'Invalid user ID or role.' });
      return;
    }
    try {
      if (req.appUser?.id === id && role !== 'admin') {
        const adminCountRes = await db
          .select({ count: sql<number>`count(*)::int` })
          .from(users)
          .where(eq(users.role, 'admin'));
        if ((adminCountRes[0]?.count ?? 0) <= 1) {
          res.status(400).json({ error: 'At least one administrator must remain active.' });
          return;
        }
      }
      const updated = await db
        .update(users)
        .set({ role })
        .where(eq(users.id, id))
        .returning();
      if (updated.length === 0) {
        res.status(404).json({ error: 'User not found.' });
        return;
      }
      res.json({ user: updated[0] });
    } catch (error) {
      console.error('Failed to update user role:', error);
      res.status(500).json({ error: 'Unable to update user role.' });
    }
  });

  // Vite dev middleware or static production server
  if (process.env['NODE_ENV'] !== 'production') {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Zaffran Hospitality server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
