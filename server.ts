import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { NextFunction, Request, Response } from 'express';
import type {
  BookingRecord,
  BrandProduct,
  BusinessSettings,
  ContactInquiry,
  FacilityItem,
  FaqItem,
  MembershipTier,
  OfferPackage,
  PortfolioItem,
  ReviewItem,
  SalonService,
  ServiceCategory,
  StaffMember,
} from './src/types/salon';

interface AdminUserRecord {
  id: string;
  email: string;
  name: string;
  role: 'admin';
  passwordSalt: string;
  passwordHash: string;
}

interface SalonDatabase {
  settings: BusinessSettings;
  categories: ServiceCategory[];
  services: SalonService[];
  staff: StaffMember[];
  bookings: BookingRecord[];
  offers: OfferPackage[];
  gallery: PortfolioItem[];
  reviews: ReviewItem[];
  memberships: MembershipTier[];
  facilities: FacilityItem[];
  products: BrandProduct[];
  faqs: FaqItem[];
  inquiries: ContactInquiry[];
  admins: AdminUserRecord[];
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'salon-db.json');
function resolveServerPort(): number {
  const args = process.argv.slice(2);
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg.startsWith('--port=')) {
      const parsed = Number(arg.slice('--port='.length));
      if (Number.isInteger(parsed) && parsed > 0) return parsed;
    } else if (arg === '--port' && i + 1 < args.length) {
      const parsed = Number(args[i + 1]);
      if (Number.isInteger(parsed) && parsed > 0) return parsed;
    }
  }
  const envPort = Number(process.env.PORT);
  const nginxPort = Number(process.env.NGINX_PORT || 8080);
  if (Number.isInteger(envPort) && envPort > 0 && envPort !== nginxPort) {
    return envPort;
  }
  const fallbackPort = Number(process.env.DEFAULT_APP_PORT || 3000);
  return Number.isInteger(fallbackPort) && fallbackPort > 0 ? fallbackPort : 3000;
}

const PORT = resolveServerPort();
const SESSION_COOKIE = 'salon_admin_session';

const SECRET_SEED =
  process.env.SESSION_SECRET ||
  crypto.createHash('sha256').update(`${process.cwd()}:diginest-salon-secret`).digest('hex');

function hashPassword(password: string, salt?: string): { salt: string; hash: string } {
  const usedSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, usedSalt, 64).toString('hex');
  return { salt: usedSalt, hash: derived };
}

function verifyPassword(password: string, salt: string, expectedHash: string): boolean {
  const { hash } = hashPassword(password, salt);
  const bufA = Buffer.from(hash, 'hex');
  const bufB = Buffer.from(expectedHash, 'hex');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function signToken(payload: { sub: string; email: string; role: string; exp: number }): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SECRET_SEED).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token: string): { sub: string; email: string; role: string; exp: number } | null {
  if (!token || !token.includes('.')) return null;
  const [encoded, sig] = token.split('.');
  if (!encoded || !sig) return null;
  const expectedSig = crypto.createHmac('sha256', SECRET_SEED).update(encoded).digest('base64url');
  const bufA = Buffer.from(sig);
  const bufB = Buffer.from(expectedSig);
  if (bufA.length !== bufB.length || !crypto.timingSafeEqual(bufA, bufB)) return null;
  try {
    const data = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!data || typeof data.exp !== 'number' || Date.now() > data.exp) return null;
    return data;
  } catch {
    return null;
  }
}

async function createInitialDb(): Promise<SalonDatabase> {
  const {
    SEED_CATEGORIES,
    SEED_FACILITIES,
    SEED_FAQS,
    SEED_GALLERY,
    SEED_MEMBERSHIPS,
    SEED_OFFERS,
    SEED_PRODUCTS,
    SEED_REVIEWS,
    SEED_SERVICES,
    SEED_SETTINGS,
    SEED_STAFF,
  } = await import('./src/data/seedSalonData');

  const adminEmail = process.env.ADMIN_EMAIL || 'admin@diginestsalon.demo';
  const adminPass = process.env.ADMIN_PASSWORD || 'SalonAdmin2026!';
  const { salt, hash } = hashPassword(adminPass);

  return {
    settings: SEED_SETTINGS,
    categories: SEED_CATEGORIES,
    services: SEED_SERVICES,
    staff: SEED_STAFF,
    bookings: [
      {
        id: 'bk-seed-1',
        bookingRef: 'DN-2041',
        serviceId: 'srv-balayage',
        serviceName: 'Balayage',
        categoryId: 'cat-hair',
        categoryName: 'Hair Services',
        staffId: 'staff-olivia',
        staffName: 'Olivia Bennett',
        date: new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10),
        timeSlot: '11:00',
        durationMinutes: 150,
        priceUsd: 240,
        customerName: 'Victoria Sterling (Sample Booking)',
        customerEmail: 'victoria.sample@example.com',
        customerPhone: '+1 (555) 201-4400',
        specialRequests: 'Warm caramel tones for autumn.',
        conceptSource: 'concept-a',
        status: 'confirmed',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'bk-seed-2',
        bookingRef: 'DN-2042',
        serviceId: 'srv-haircut-beard-combo',
        serviceName: 'Haircut + Beard Combo',
        categoryId: 'cat-barber',
        categoryName: 'Barber and Grooming',
        staffId: 'staff-james',
        staffName: 'James Anderson',
        date: new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 10),
        timeSlot: '15:00',
        durationMinutes: 60,
        priceUsd: 80,
        customerName: 'Daniel Mercer (Sample Booking)',
        customerEmail: 'daniel.sample@example.com',
        customerPhone: '+1 (555) 390-1820',
        conceptSource: 'concept-b',
        status: 'pending',
        createdAt: new Date().toISOString(),
      },
    ],
    offers: SEED_OFFERS,
    gallery: SEED_GALLERY,
    reviews: SEED_REVIEWS,
    memberships: SEED_MEMBERSHIPS,
    facilities: SEED_FACILITIES,
    products: SEED_PRODUCTS,
    faqs: SEED_FAQS,
    inquiries: [],
    admins: [
      {
        id: 'admin-1',
        email: adminEmail,
        name: 'Salon Director',
        role: 'admin',
        passwordSalt: salt,
        passwordHash: hash,
      },
    ],
  };
}

async function loadDb(): Promise<SalonDatabase> {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const initial = await createInitialDb();
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(raw) as SalonDatabase;
  } catch {
    const initial = await createInitialDb();
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
}

let db: SalonDatabase;

function saveDb() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf8');
}

function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

function minutesToTime(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function getDayAvailability(dateStr: string, serviceId?: string, staffId?: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return { date: dateStr, isClosed: true, reason: 'Invalid date format', slots: [] };
  }
  const todayStr = new Date().toISOString().slice(0, 10);
  if (dateStr < todayStr) {
    return { date: dateStr, isClosed: true, reason: 'Past dates cannot be booked', slots: [] };
  }

  const parsedDate = new Date(`${dateStr}T12:00:00Z`);
  const dayOfWeek = parsedDate.getUTCDay();
  const hourCfg = db.settings.businessHours.find((h) => h.dayIndex === dayOfWeek);

  if (!hourCfg || hourCfg.isClosed) {
    return { date: dateStr, isClosed: true, reason: 'Salon is closed on this day', slots: [] };
  }

  const service = serviceId ? db.services.find((s) => s.id === serviceId && s.isActive) : undefined;
  const duration = service ? service.durationMinutes : 45;

  // Determine eligible staff
  let eligibleStaff = db.staff.filter((st) => st.isActive && st.workingDays.includes(dayOfWeek));
  if (service) {
    const catStaff = eligibleStaff.filter(
      (st) => st.categoryIds.includes(service.categoryId) || service.staffIds.includes(st.id),
    );
    if (catStaff.length > 0) {
      eligibleStaff = catStaff;
    }
  }
  if (staffId && staffId !== 'any') {
    eligibleStaff = eligibleStaff.filter((st) => st.id === staffId);
  }

  const openMin = timeToMinutes(hourCfg.openTime);
  const closeMin = timeToMinutes(hourCfg.closeTime);
  const breakStartMin = hourCfg.breakStart ? timeToMinutes(hourCfg.breakStart) : -1;
  const breakEndMin = hourCfg.breakEnd ? timeToMinutes(hourCfg.breakEnd) : -1;

  const dayBookings = db.bookings.filter(
    (b) => b.date === dateStr && b.status !== 'cancelled',
  );

  const now = new Date();
  const isToday = dateStr === todayStr;
  const currentMin = now.getHours() * 60 + now.getMinutes() + 30;

  const slots: Array<{ time: string; available: boolean; availableStaffIds: string[] }> = [];

  for (let start = openMin; start + duration <= closeMin; start += 30) {
    const end = start + duration;

    // Check break overlap
    if (breakStartMin >= 0 && breakEndMin > breakStartMin) {
      if (start < breakEndMin && end > breakStartMin) {
        continue;
      }
    }

    if (isToday && start < currentMin) {
      slots.push({ time: minutesToTime(start), available: false, availableStaffIds: [] });
      continue;
    }

    const freeStaff = eligibleStaff.filter((st) => {
      const staffBookings = dayBookings.filter((b) => b.staffId === st.id);
      return !staffBookings.some((b) => {
        const bStart = timeToMinutes(b.timeSlot);
        const bEnd = bStart + b.durationMinutes;
        return start < bEnd && end > bStart;
      });
    });

    slots.push({
      time: minutesToTime(start),
      available: freeStaff.length > 0,
      availableStaffIds: freeStaff.map((s) => s.id),
    });
  }

  return {
    date: dateStr,
    isClosed: false,
    openTime: hourCfg.openTime,
    closeTime: hourCfg.closeTime,
    slots,
  };
}

function parseCookies(cookieHeader?: string): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  cookieHeader.split(';').forEach((part) => {
    const idx = part.indexOf('=');
    if (idx > 0) {
      const k = part.slice(0, idx).trim();
      const v = part.slice(idx + 1).trim();
      out[k] = decodeURIComponent(v);
    }
  });
  return out;
}

function extractAuthUser(req: Request) {
  const authHeader = req.headers.authorization;
  let token = '';
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.slice(7).trim();
  } else {
    const cookies = parseCookies(req.headers.cookie);
    token = cookies[SESSION_COOKIE] || '';
  }
  return verifyToken(token);
}

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const user = extractAuthUser(req);
  if (!user || user.role !== 'admin') {
    res.status(401).json({ error: 'Unauthorized. Please sign in as salon administrator.' });
    return;
  }
  (req as Request & { adminUser?: typeof user }).adminUser = user;
  next();
}

async function startServer() {
  db = await loadDb();
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  // Public salon catalog & configuration
  app.get('/api/salon-data', (_req, res) => {
    const activeCatIds = new Set(db.categories.filter((c) => c.isActive).map((c) => c.id));
    res.json({
      settings: db.settings,
      categories: db.categories.filter((c) => c.isActive).sort((a, b) => a.sortOrder - b.sortOrder),
      services: db.services.filter((s) => s.isActive && activeCatIds.has(s.categoryId)),
      staff: db.staff.filter((st) => st.isActive),
      offers: db.offers.filter((o) => o.isActive),
      gallery: db.gallery.filter((g) => g.isActive),
      reviews: db.reviews.filter((r) => r.isApproved),
      memberships: db.memberships.filter((m) => m.isActive),
      facilities: db.facilities,
      products: db.products.filter((p) => p.isActive),
      faqs: db.faqs.filter((f) => f.isActive).sort((a, b) => a.sortOrder - b.sortOrder),
    });
  });

  // Real-time slot availability
  app.get('/api/availability', (req, res) => {
    const date = String(req.query.date || '');
    const serviceId = req.query.serviceId ? String(req.query.serviceId) : undefined;
    const staffId = req.query.staffId ? String(req.query.staffId) : undefined;
    res.json(getDayAvailability(date, serviceId, staffId));
  });

  // Create real booking with server validation & duplicate prevention
  app.post('/api/bookings', (req, res) => {
    const {
      serviceId,
      staffId = 'any',
      date,
      timeSlot,
      customerName,
      customerEmail,
      customerPhone,
      whatsappNumber,
      specialRequests,
      conceptSource = 'concept-a',
    } = req.body || {};

    if (!serviceId || !date || !timeSlot || !customerName || !customerEmail || !customerPhone) {
      res.status(400).json({ error: 'Please complete all required booking and contact fields.' });
      return;
    }

    const emailClean = String(customerEmail).trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailClean)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }

    const service = db.services.find((s) => s.id === serviceId && s.isActive);
    if (!service) {
      res.status(404).json({ error: 'Selected service is unavailable.' });
      return;
    }

    const category = db.categories.find((c) => c.id === service.categoryId && c.isActive);
    if (!category) {
      res.status(404).json({ error: 'Selected service category is unavailable.' });
      return;
    }

    const availability = getDayAvailability(String(date), service.id, String(staffId));
    if (availability.isClosed) {
      res.status(400).json({ error: availability.reason || 'Selected date is closed.' });
      return;
    }

    const matchingSlot = availability.slots.find((sl) => sl.time === timeSlot);
    if (!matchingSlot || !matchingSlot.available || matchingSlot.availableStaffIds.length === 0) {
      res.status(409).json({
        error: 'That time slot was just reserved or is unavailable. Please select another open time.',
      });
      return;
    }

    // Prevent exact duplicate submission by same customer/service/date/time
    const duplicate = db.bookings.find(
      (b) =>
        b.status !== 'cancelled' &&
        b.customerEmail.toLowerCase() === emailClean &&
        b.date === date &&
        b.timeSlot === timeSlot &&
        b.serviceId === service.id,
    );
    if (duplicate) {
      res.status(409).json({
        error: `An active booking (${duplicate.bookingRef}) already exists for this exact date, time, and service.`,
      });
      return;
    }

    const assignedStaffId =
      staffId && staffId !== 'any' && matchingSlot.availableStaffIds.includes(staffId)
        ? staffId
        : matchingSlot.availableStaffIds[0];
    const assignedStaff = db.staff.find((st) => st.id === assignedStaffId);

    const bookingRef = `DN-${crypto.randomInt(1000, 9999)}`;
    const record: BookingRecord = {
      id: `bk-${crypto.randomUUID().slice(0, 8)}`,
      bookingRef,
      serviceId: service.id,
      serviceName: service.name,
      categoryId: category.id,
      categoryName: category.name,
      staffId: assignedStaff ? assignedStaff.id : 'any',
      staffName: assignedStaff ? assignedStaff.name : 'Assigned Specialist',
      date: String(date),
      timeSlot: String(timeSlot),
      durationMinutes: service.durationMinutes,
      priceUsd: service.priceUsd,
      customerName: String(customerName).trim(),
      customerEmail: emailClean,
      customerPhone: String(customerPhone).trim(),
      whatsappNumber: whatsappNumber ? String(whatsappNumber).trim() : undefined,
      specialRequests: specialRequests ? String(specialRequests).trim() : undefined,
      conceptSource: conceptSource === 'concept-b' ? 'concept-b' : 'concept-a',
      status: 'confirmed',
      createdAt: new Date().toISOString(),
    };

    db.bookings.unshift(record);
    saveDb();
    res.status(201).json({ booking: record });
  });

  // Customer booking lookup
  app.get('/api/bookings/lookup', (req, res) => {
    const ref = String(req.query.ref || '').trim().toUpperCase();
    const email = String(req.query.email || '').trim().toLowerCase();
    if (!ref || !email) {
      res.status(400).json({ error: 'Booking reference and email are required.' });
      return;
    }
    const found = db.bookings.find(
      (b) => b.bookingRef.toUpperCase() === ref && b.customerEmail.toLowerCase() === email,
    );
    if (!found) {
      res.status(404).json({ error: 'No matching reservation was found.' });
      return;
    }
    res.json({ booking: found });
  });

  // Customer reschedule or cancel
  app.patch('/api/bookings/manage', (req, res) => {
    const { bookingRef, customerEmail, action, newDate, newTimeSlot } = req.body || {};
    const ref = String(bookingRef || '').trim().toUpperCase();
    const email = String(customerEmail || '').trim().toLowerCase();
    const idx = db.bookings.findIndex(
      (b) => b.bookingRef.toUpperCase() === ref && b.customerEmail.toLowerCase() === email,
    );
    if (idx === -1) {
      res.status(404).json({ error: 'Reservation not found for the provided reference and email.' });
      return;
    }
    const target = db.bookings[idx];

    if (action === 'cancel') {
      target.status = 'cancelled';
      saveDb();
      res.json({ booking: target });
      return;
    }

    if (action === 'reschedule') {
      if (!newDate || !newTimeSlot) {
        res.status(400).json({ error: 'Select a new date and time slot to reschedule.' });
        return;
      }
      const avail = getDayAvailability(String(newDate), target.serviceId, target.staffId);
      const slot = avail.slots.find((s) => s.time === newTimeSlot);
      if (avail.isClosed || !slot || !slot.available) {
        res.status(409).json({ error: 'The requested reschedule slot is unavailable.' });
        return;
      }
      target.date = String(newDate);
      target.timeSlot = String(newTimeSlot);
      target.status = 'confirmed';
      saveDb();
      res.json({ booking: target });
      return;
    }

    res.status(400).json({ error: 'Invalid booking management action.' });
  });

  // Public review submission
  app.post('/api/reviews', (req, res) => {
    const { customerName, serviceReceived, rating, comment } = req.body || {};
    if (!customerName || !serviceReceived || !comment) {
      res.status(400).json({ error: 'Please complete your name, service received, and review.' });
      return;
    }
    const numRating = Math.max(1, Math.min(5, Number(rating) || 5));
    const item: ReviewItem = {
      id: `rev-${crypto.randomUUID().slice(0, 8)}`,
      customerName: String(customerName).trim(),
      serviceReceived: String(serviceReceived).trim(),
      rating: numRating,
      comment: String(comment).trim(),
      reviewDate: new Date().toISOString().slice(0, 10),
      isIllustrativeDemo: false,
      isApproved: true,
    };
    db.reviews.unshift(item);
    saveDb();
    res.status(201).json({ review: item });
  });

  // Public contact inquiry
  app.post('/api/inquiries', (req, res) => {
    const { name, email, phone, message, conceptSource = 'concept-a' } = req.body || {};
    if (!name || !email || !message) {
      res.status(400).json({ error: 'Name, email, and message are required.' });
      return;
    }
    const item: ContactInquiry = {
      id: `inq-${crypto.randomUUID().slice(0, 8)}`,
      name: String(name).trim(),
      email: String(email).trim(),
      phone: phone ? String(phone).trim() : undefined,
      message: String(message).trim(),
      conceptSource: conceptSource === 'concept-b' ? 'concept-b' : 'concept-a',
      createdAt: new Date().toISOString(),
    };
    db.inquiries.unshift(item);
    saveDb();
    res.status(201).json({ inquiry: item });
  });

  // Admin authentication
  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body || {};
    const emailClean = String(email || '').trim().toLowerCase();
    const admin = db.admins.find((a) => a.email.toLowerCase() === emailClean);
    if (!admin || !verifyPassword(String(password || ''), admin.passwordSalt, admin.passwordHash)) {
      res.status(401).json({ error: 'Invalid administrator email or password.' });
      return;
    }
    const token = signToken({
      sub: admin.id,
      email: admin.email,
      role: admin.role,
      exp: Date.now() + 1000 * 60 * 60 * 12,
    });
    res.setHeader(
      'Set-Cookie',
      `${SESSION_COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=43200`,
    );
    res.json({
      token,
      user: { id: admin.id, email: admin.email, name: admin.name, role: admin.role },
    });
  });

  app.post('/api/auth/logout', (_req, res) => {
    res.setHeader('Set-Cookie', `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`);
    res.json({ ok: true });
  });

  app.get('/api/auth/me', (req, res) => {
    const user = extractAuthUser(req);
    if (!user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }
    const admin = db.admins.find((a) => a.id === user.sub);
    if (!admin) {
      res.status(401).json({ error: 'Account not found' });
      return;
    }
    res.json({ user: { id: admin.id, email: admin.email, name: admin.name, role: admin.role } });
  });

  // Protected Admin CRUD APIs
  app.get('/api/admin/state', requireAdmin, (_req, res) => {
    res.json({
      settings: db.settings,
      categories: db.categories.sort((a, b) => a.sortOrder - b.sortOrder),
      services: db.services,
      staff: db.staff,
      bookings: db.bookings,
      offers: db.offers,
      gallery: db.gallery,
      reviews: db.reviews,
      memberships: db.memberships,
      facilities: db.facilities,
      products: db.products,
      faqs: db.faqs.sort((a, b) => a.sortOrder - b.sortOrder),
      inquiries: db.inquiries,
    });
  });

  app.put('/api/admin/settings', requireAdmin, (req, res) => {
    db.settings = { ...db.settings, ...req.body };
    saveDb();
    res.json({ settings: db.settings });
  });

  app.post('/api/admin/categories', requireAdmin, (req, res) => {
    const { name, description, imageUrl } = req.body || {};
    if (!name) {
      res.status(400).json({ error: 'Category name is required.' });
      return;
    }
    const cat: ServiceCategory = {
      id: `cat-${crypto.randomUUID().slice(0, 6)}`,
      name: String(name).trim(),
      slug: String(name).trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      description: String(description || ''),
      imageUrl: String(imageUrl || db.settings.about.interiorImage),
      sortOrder: db.categories.length + 1,
      isActive: true,
    };
    db.categories.push(cat);
    saveDb();
    res.status(201).json({ category: cat });
  });

  app.patch('/api/admin/categories/:id', requireAdmin, (req, res) => {
    const idx = db.categories.findIndex((c) => c.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Category not found.' });
      return;
    }
    db.categories[idx] = { ...db.categories[idx], ...req.body };
    saveDb();
    res.json({ category: db.categories[idx] });
  });

  app.post('/api/admin/services', requireAdmin, (req, res) => {
    const { categoryId, name, description, priceUsd, durationMinutes, imageUrl, isPopular, staffIds } = req.body || {};
    if (!categoryId || !name) {
      res.status(400).json({ error: 'Service name and category are required.' });
      return;
    }
    const srv: SalonService = {
      id: `srv-${crypto.randomUUID().slice(0, 8)}`,
      categoryId: String(categoryId),
      name: String(name).trim(),
      description: String(description || ''),
      priceUsd: Number(priceUsd) || 60,
      durationMinutes: Number(durationMinutes) || 45,
      imageUrl: String(imageUrl || db.settings.about.interiorImage),
      isPopular: Boolean(isPopular),
      isActive: true,
      isSamplePricing: true,
      staffIds: Array.isArray(staffIds) ? staffIds : [],
    };
    db.services.unshift(srv);
    saveDb();
    res.status(201).json({ service: srv });
  });

  app.patch('/api/admin/services/:id', requireAdmin, (req, res) => {
    const idx = db.services.findIndex((s) => s.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Service not found.' });
      return;
    }
    db.services[idx] = { ...db.services[idx], ...req.body };
    saveDb();
    res.json({ service: db.services[idx] });
  });

  app.delete('/api/admin/services/:id', requireAdmin, (req, res) => {
    db.services = db.services.filter((s) => s.id !== req.params.id);
    saveDb();
    res.json({ ok: true });
  });

  app.post('/api/admin/staff', requireAdmin, (req, res) => {
    const { name, role, bio, specialization, experienceYears, imageUrl, categoryIds, workingDays } = req.body || {};
    if (!name || !role) {
      res.status(400).json({ error: 'Staff name and job title are required.' });
      return;
    }
    const member: StaffMember = {
      id: `staff-${crypto.randomUUID().slice(0, 8)}`,
      name: String(name).trim(),
      role: String(role).trim(),
      bio: String(bio || ''),
      specialization: String(specialization || ''),
      experienceYears: Number(experienceYears) || 5,
      imageUrl: String(imageUrl || db.settings.about.interiorImage),
      categoryIds: Array.isArray(categoryIds) ? categoryIds : ['cat-hair'],
      workingDays: Array.isArray(workingDays) ? workingDays : [1, 2, 3, 4, 5, 6],
      isActive: true,
    };
    db.staff.push(member);
    saveDb();
    res.status(201).json({ staff: member });
  });

  app.patch('/api/admin/staff/:id', requireAdmin, (req, res) => {
    const idx = db.staff.findIndex((st) => st.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Staff member not found.' });
      return;
    }
    db.staff[idx] = { ...db.staff[idx], ...req.body };
    saveDb();
    res.json({ staff: db.staff[idx] });
  });

  app.delete('/api/admin/staff/:id', requireAdmin, (req, res) => {
    db.staff = db.staff.filter((st) => st.id !== req.params.id);
    saveDb();
    res.json({ ok: true });
  });

  app.patch('/api/admin/bookings/:id', requireAdmin, (req, res) => {
    const idx = db.bookings.findIndex((b) => b.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Booking not found.' });
      return;
    }
    db.bookings[idx] = { ...db.bookings[idx], ...req.body };
    saveDb();
    res.json({ booking: db.bookings[idx] });
  });

  app.delete('/api/admin/bookings/:id', requireAdmin, (req, res) => {
    db.bookings = db.bookings.filter((b) => b.id !== req.params.id);
    saveDb();
    res.json({ ok: true });
  });

  app.post('/api/admin/offers', requireAdmin, (req, res) => {
    const { title, badge, description, includedServices, durationMinutes, priceUsd, regularPriceUsd, validityText } =
      req.body || {};
    if (!title) {
      res.status(400).json({ error: 'Offer title is required.' });
      return;
    }
    const offer: OfferPackage = {
      id: `offer-${crypto.randomUUID().slice(0, 8)}`,
      title: String(title).trim(),
      badge: String(badge || 'Special Offer'),
      description: String(description || ''),
      includedServices: Array.isArray(includedServices) ? includedServices : [],
      durationMinutes: Number(durationMinutes) || 60,
      priceUsd: Number(priceUsd) || 99,
      regularPriceUsd: Number(regularPriceUsd) || 120,
      validityText: String(validityText || 'Limited Offer'),
      isActive: true,
    };
    db.offers.unshift(offer);
    saveDb();
    res.status(201).json({ offer });
  });

  app.patch('/api/admin/offers/:id', requireAdmin, (req, res) => {
    const idx = db.offers.findIndex((o) => o.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Offer not found.' });
      return;
    }
    db.offers[idx] = { ...db.offers[idx], ...req.body };
    saveDb();
    res.json({ offer: db.offers[idx] });
  });

  app.delete('/api/admin/offers/:id', requireAdmin, (req, res) => {
    db.offers = db.offers.filter((o) => o.id !== req.params.id);
    saveDb();
    res.json({ ok: true });
  });

  app.post('/api/admin/gallery', requireAdmin, (req, res) => {
    const { title, category, caption, imageUrl } = req.body || {};
    if (!title) {
      res.status(400).json({ error: 'Gallery title is required.' });
      return;
    }
    const item: PortfolioItem = {
      id: `gal-${crypto.randomUUID().slice(0, 8)}`,
      title: String(title).trim(),
      category: String(category || 'Hair Transformations'),
      caption: String(caption || ''),
      imageUrl: String(imageUrl || db.settings.about.interiorImage),
      isIllustrativeDemo: true,
      isActive: true,
    };
    db.gallery.unshift(item);
    saveDb();
    res.status(201).json({ item });
  });

  app.patch('/api/admin/gallery/:id', requireAdmin, (req, res) => {
    const idx = db.gallery.findIndex((g) => g.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Gallery item not found.' });
      return;
    }
    db.gallery[idx] = { ...db.gallery[idx], ...req.body };
    saveDb();
    res.json({ item: db.gallery[idx] });
  });

  app.delete('/api/admin/gallery/:id', requireAdmin, (req, res) => {
    db.gallery = db.gallery.filter((g) => g.id !== req.params.id);
    saveDb();
    res.json({ ok: true });
  });

  app.patch('/api/admin/reviews/:id', requireAdmin, (req, res) => {
    const idx = db.reviews.findIndex((r) => r.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Review not found.' });
      return;
    }
    db.reviews[idx] = { ...db.reviews[idx], ...req.body };
    saveDb();
    res.json({ review: db.reviews[idx] });
  });

  app.delete('/api/admin/reviews/:id', requireAdmin, (req, res) => {
    db.reviews = db.reviews.filter((r) => r.id !== req.params.id);
    saveDb();
    res.json({ ok: true });
  });

  app.post('/api/admin/faqs', requireAdmin, (req, res) => {
    const { question, answer } = req.body || {};
    if (!question || !answer) {
      res.status(400).json({ error: 'Question and answer are required.' });
      return;
    }
    const item: FaqItem = {
      id: `faq-${crypto.randomUUID().slice(0, 8)}`,
      question: String(question).trim(),
      answer: String(answer).trim(),
      sortOrder: db.faqs.length + 1,
      isActive: true,
    };
    db.faqs.push(item);
    saveDb();
    res.status(201).json({ faq: item });
  });

  app.patch('/api/admin/faqs/:id', requireAdmin, (req, res) => {
    const idx = db.faqs.findIndex((f) => f.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'FAQ not found.' });
      return;
    }
    db.faqs[idx] = { ...db.faqs[idx], ...req.body };
    saveDb();
    res.json({ faq: db.faqs[idx] });
  });

  app.delete('/api/admin/faqs/:id', requireAdmin, (req, res) => {
    db.faqs = db.faqs.filter((f) => f.id !== req.params.id);
    saveDb();
    res.json({ ok: true });
  });

  app.patch('/api/admin/facilities/:id', requireAdmin, (req, res) => {
    const idx = db.facilities.findIndex((f) => f.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Facility not found.' });
      return;
    }
    db.facilities[idx] = { ...db.facilities[idx], ...req.body };
    saveDb();
    res.json({ facility: db.facilities[idx] });
  });

  app.post('/api/admin/products', requireAdmin, (req, res) => {
    const { name, category, brandLabel, description, imageUrl } = req.body || {};
    if (!name) {
      res.status(400).json({ error: 'Product name is required.' });
      return;
    }
    const prod: BrandProduct = {
      id: `prod-${crypto.randomUUID().slice(0, 8)}`,
      name: String(name).trim(),
      category: category || 'Hair Care',
      brandLabel: String(brandLabel || 'Sample Studio Formulation'),
      description: String(description || ''),
      imageUrl: String(imageUrl || db.settings.about.interiorImage),
      isActive: true,
    };
    db.products.push(prod);
    saveDb();
    res.status(201).json({ product: prod });
  });

  app.patch('/api/admin/products/:id', requireAdmin, (req, res) => {
    const idx = db.products.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    db.products[idx] = { ...db.products[idx], ...req.body };
    saveDb();
    res.json({ product: db.products[idx] });
  });

  app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
    db.products = db.products.filter((p) => p.id !== req.params.id);
    saveDb();
    res.json({ ok: true });
  });

  app.patch('/api/admin/memberships/:id', requireAdmin, (req, res) => {
    const idx = db.memberships.findIndex((m) => m.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Membership not found.' });
      return;
    }
    db.memberships[idx] = { ...db.memberships[idx], ...req.body };
    saveDb();
    res.json({ membership: db.memberships[idx] });
  });

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', port: PORT });
  });

  let viteInstance: { middlewares: express.RequestHandler; close: () => Promise<void> } | null = null;
  let vitePromise: Promise<{ middlewares: express.RequestHandler; close: () => Promise<void> }> | null = null;

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    app.use(async (req, res, next) => {
      try {
        if (!vitePromise) {
          return next(new Error('Vite dev middleware not initialized'));
        }
        const vite = await vitePromise;
        vite.middlewares(req, res, next);
      } catch (err) {
        next(err);
      }
    });
  }

  const httpServer = app.listen(PORT, '0.0.0.0', () => {
    console.log(`DigiNest Salon Server running on http://0.0.0.0:${PORT}`);
  });
  httpServer.on('error', (err) => {
    console.error(`Server failed to listen on 0.0.0.0:${PORT}:`, err);
    process.exit(1);
  });

  if (process.env.NODE_ENV !== 'production') {
    const disableHmr = process.env.DISABLE_HMR === 'true';
    vitePromise = import('vite')
      .then(({ createServer: createViteServer }) =>
        createViteServer({
          server: {
            middlewareMode: true,
            hmr: !disableHmr,
            ...(disableHmr ? { ws: false as const } : {}),
          },
          appType: 'spa',
        }),
      )
      .then((vite) => {
        viteInstance = vite;
        return vite;
      });
    vitePromise.catch((err) => {
      console.error('Failed to initialize Vite dev middleware:', err);
    });
  }

  const shutdown = () => {
    httpServer.close(() => {
      if (viteInstance) {
        viteInstance.close().finally(() => process.exit(0));
      } else {
        process.exit(0);
      }
    });
    setTimeout(() => process.exit(0), 500).unref();
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
