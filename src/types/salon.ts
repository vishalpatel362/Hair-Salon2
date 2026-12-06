export type ConceptVariant = 'concept-a' | 'concept-b';

export interface BusinessHour {
  day: string;
  dayIndex: number; // 0 = Sunday .. 6 = Saturday
  openTime: string; // HH:mm
  closeTime: string; // HH:mm
  breakStart?: string;
  breakEnd?: string;
  isClosed: boolean;
  holidayNote?: string;
}

export interface HeroSettings {
  headline: string;
  subheadline: string;
  announcement: string;
}

export interface AboutStat {
  id: string;
  label: string;
  value: string;
  isDemoPlaceholder: boolean;
}

export interface BusinessSettings {
  salonName: string;
  tagline: string;
  description: string;
  address: string;
  cityCountry: string;
  phone: string;
  email: string;
  whatsapp: string;
  instagram: string;
  facebook: string;
  tiktok: string;
  googleReviewsUrl: string;
  heroConceptA: HeroSettings;
  heroConceptB: HeroSettings;
  about: {
    story: string;
    philosophy: string;
    mission: string;
    experienceNote: string;
    qualityNote: string;
    techniquesNote: string;
    interiorImage: string;
    stats: AboutStat[];
  };
  businessHours: BusinessHour[];
  giftCardDemoEnabled: boolean;
  giftCardAmounts: number[];
  loyaltyDemoEnabled: boolean;
  policies: {
    privacy: string;
    terms: string;
    cancellation: string;
  };
}

export interface ServiceCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  sortOrder: number;
  isActive: boolean;
}

export interface SalonService {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  priceUsd: number;
  durationMinutes: number;
  imageUrl: string;
  isPopular: boolean;
  isActive: boolean;
  isSamplePricing: boolean;
  staffIds: string[];
}

export interface StaffMember {
  id: string;
  name: string;
  role: string;
  bio: string;
  specialization: string;
  experienceYears: number;
  imageUrl: string;
  categoryIds: string[];
  workingDays: number[]; // 0..6
  isActive: boolean;
}

export type BookingStatus = 'confirmed' | 'pending' | 'completed' | 'cancelled';

export interface BookingRecord {
  id: string;
  bookingRef: string;
  serviceId: string;
  serviceName: string;
  categoryId: string;
  categoryName: string;
  staffId: string;
  staffName: string;
  date: string; // YYYY-MM-DD
  timeSlot: string; // HH:mm
  durationMinutes: number;
  priceUsd: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  whatsappNumber?: string;
  specialRequests?: string;
  conceptSource: ConceptVariant;
  status: BookingStatus;
  createdAt: string;
}

export interface OfferPackage {
  id: string;
  title: string;
  badge: string;
  description: string;
  includedServices: string[];
  durationMinutes: number;
  priceUsd: number;
  regularPriceUsd: number;
  validityText: string;
  linkedServiceId?: string;
  isActive: boolean;
}

export interface PortfolioItem {
  id: string;
  title: string;
  category: string;
  caption: string;
  imageUrl: string;
  beforeImageUrl?: string;
  isBeforeAfter?: boolean;
  isIllustrativeDemo: boolean;
  isActive: boolean;
}

export interface ReviewItem {
  id: string;
  customerName: string;
  serviceReceived: string;
  rating: number;
  comment: string;
  reviewDate: string;
  isIllustrativeDemo: boolean;
  isApproved: boolean;
}

export interface MembershipTier {
  id: string;
  name: string;
  billingCycle: 'Monthly' | 'Annual';
  priceUsd: number;
  benefits: string[];
  discountPercent: number;
  pointsMultiplier: string;
  isDemoPreview: boolean;
  isActive: boolean;
}

export interface FacilityItem {
  id: string;
  name: string;
  description: string;
  isOffered: boolean;
}

export interface BrandProduct {
  id: string;
  name: string;
  category: 'Hair Care' | 'Skin Care' | 'Nail Care' | 'Styling';
  brandLabel: string;
  description: string;
  imageUrl: string;
  isActive: boolean;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  sortOrder: number;
  isActive: boolean;
}

export interface ContactInquiry {
  id: string;
  name: string;
  email: string;
  phone?: string;
  message: string;
  conceptSource: ConceptVariant;
  createdAt: string;
}

export interface SalonPublicPayload {
  settings: BusinessSettings;
  categories: ServiceCategory[];
  services: SalonService[];
  staff: StaffMember[];
  offers: OfferPackage[];
  gallery: PortfolioItem[];
  reviews: ReviewItem[];
  memberships: MembershipTier[];
  facilities: FacilityItem[];
  products: BrandProduct[];
  faqs: FaqItem[];
}

export interface AvailabilityResponse {
  date: string;
  isClosed: boolean;
  reason?: string;
  openTime?: string;
  closeTime?: string;
  slots: Array<{
    time: string;
    available: boolean;
    availableStaffIds: string[];
  }>;
}
