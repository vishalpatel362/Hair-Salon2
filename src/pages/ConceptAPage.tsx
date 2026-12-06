import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Gift,
  LayoutGrid,
  List,
  MapPin,
  Menu,
  Phone,
  Search,
  Star,
  X,
} from 'lucide-react';
import { useSalon } from '../context/SalonContext';
import { salonApi } from '../lib/api';
import type { PortfolioItem, SalonService } from '../types/salon';
import { BeforeAfterSlider } from '../components/shared/BeforeAfterSlider';
import { BookingModal } from '../components/shared/BookingModal';
import { CanvasErrorBoundary } from '../components/shared/CanvasErrorBoundary';
import { ConceptFloatingSwitcher } from '../components/shared/ConceptFloatingSwitcher';
import { SafeImage } from '../components/shared/SafeImage';
import { ServiceDetailModal } from '../components/shared/ServiceDetailModal';
import { ThemeModeToggle } from '../components/shared/ThemeModeToggle';
import { LuxeSalon3DCanvas } from '../components/three/LuxeSalon3DCanvas';

gsap.registerPlugin(ScrollTrigger);

const NAV_ITEMS = [
  { id: 'about', label: 'About' },
  { id: 'services', label: 'Services' },
  { id: 'work', label: 'Work' },
  { id: 'team', label: 'Team' },
  { id: 'offers', label: 'Offers' },
  { id: 'contact', label: 'Contact' },
];

export const ConceptAPage: React.FC = () => {
  const { data, loading, error, openBooking, refreshData, activeTheme, setActiveSurface } = useSalon();

  const heroContainerRef = useRef<HTMLDivElement | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [pageScrollPct, setPageScrollPct] = useState(0);
  const [activeNav, setActiveNav] = useState('about');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Services discovery & view mode state
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');
  const [serviceQuery, setServiceQuery] = useState('');
  const [serviceViewMode, setServiceViewMode] = useState<'grid' | 'list'>('grid');
  const [detailService, setDetailService] = useState<SalonService | null>(null);

  // Gallery & lightbox state
  const [galleryCategory, setGalleryCategory] = useState('All');
  const [lightboxItem, setLightboxItem] = useState<PortfolioItem | null>(null);

  // Reviews carousel & submission state
  const [reviewIdx, setReviewIdx] = useState(0);
  const [revName, setRevName] = useState('');
  const [revService, setRevService] = useState('');
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState('');
  const [revStatus, setRevStatus] = useState<string | null>(null);

  // Gift card interactive demo state
  const [giftAmount, setGiftAmount] = useState(150);
  const [giftTheme, setGiftTheme] = useState<'ivory' | 'champagne' | 'charcoal'>('ivory');
  const [giftRecipient, setGiftRecipient] = useState('');
  const [giftSender, setGiftSender] = useState('');
  const [giftMessage, setGiftMessage] = useState('Wishing you a calm, radiant studio ritual.');
  const [giftNotice, setGiftNotice] = useState(false);

  // FAQ & Policy modals
  const [openFaqId, setOpenFaqId] = useState<string | null>('faq-1');
  const [policyModal, setPolicyModal] = useState<'privacy' | 'terms' | 'cancellation' | null>(null);

  // Contact form
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactMsg, setContactMsg] = useState('');
  const [contactFeedback, setContactFeedback] = useState<string | null>(null);

  useEffect(() => {
    setActiveSurface('concept-a');
    document.title = 'Luxe Studio — Concept A | Interactive 3D Luxury Salon';
  }, [setActiveSurface]);

  // ScrollTrigger for 3D camera + page progress & active section
  useEffect(() => {
    if (!heroContainerRef.current) return;
    const trigger = ScrollTrigger.create({
      trigger: heroContainerRef.current,
      start: 'top top',
      end: 'bottom top',
      scrub: true,
      onUpdate: (self) => {
        setScrollProgress(self.progress);
      },
    });

    const onScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight > 0) {
        setPageScrollPct(Math.min(100, Math.round((window.scrollY / docHeight) * 100)));
      }
      const ids = ['about', 'services', 'work', 'team', 'offers', 'reviews', 'contact'];
      for (let i = ids.length - 1; i >= 0; i--) {
        const el = document.getElementById(ids[i]);
        if (el && el.getBoundingClientRect().top <= 160) {
          setActiveNav(ids[i]);
          break;
        }
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      trigger.kill();
      window.removeEventListener('scroll', onScroll);
    };
  }, [loading]);

  const filteredServices = useMemo(() => {
    if (!data) return [];
    const q = serviceQuery.trim().toLowerCase();
    return data.services.filter((srv) => {
      const catMatch = selectedCategoryId === 'all' || srv.categoryId === selectedCategoryId;
      const queryMatch =
        !q ||
        srv.name.toLowerCase().includes(q) ||
        srv.description.toLowerCase().includes(q);
      return catMatch && queryMatch;
    });
  }, [data, selectedCategoryId, serviceQuery]);

  const popularServices = useMemo(() => {
    if (!data) return [];
    return data.services.filter((s) => s.isPopular).slice(0, 6);
  }, [data]);

  const galleryCategories = useMemo(() => {
    if (!data) return ['All'];
    return ['All', ...Array.from(new Set(data.gallery.map((g) => g.category)))];
  }, [data]);

  const filteredGallery = useMemo(() => {
    if (!data) return [];
    if (galleryCategory === 'All') return data.gallery;
    return data.gallery.filter((g) => g.category === galleryCategory);
  }, [data, galleryCategory]);

  const beforeAfterItem = useMemo(() => {
    return data?.gallery.find((g) => g.isBeforeAfter && g.beforeImageUrl) || null;
  }, [data]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] dark:bg-[#12100E] text-stone-900 dark:text-[#F5EFE6] flex flex-col items-center justify-center p-6">
        <div className="font-luxe-serif text-3xl tracking-tight mb-2">Luxe Studio</div>
        <div className="text-xs text-stone-500 dark:text-stone-400">Preparing architectural atelier...</div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] dark:bg-[#12100E] text-stone-900 dark:text-[#F5EFE6] flex flex-col items-center justify-center p-6 text-center space-y-3">
        <h1 className="font-luxe-serif text-2xl">Unable to load salon studio</h1>
        <p className="text-sm text-stone-600 dark:text-stone-400">{error || 'Please try refreshing.'}</p>
        <button
          type="button"
          onClick={() => refreshData()}
          className="px-5 py-2 rounded-lg bg-stone-900 dark:bg-[#C9A86A] text-white dark:text-[#14110F] text-sm font-medium"
        >
          Retry
        </button>
      </div>
    );
  }

  const { settings } = data;
  const offeredFacilities = data.facilities.filter((f) => f.isOffered);
  const currentReview = data.reviews[reviewIdx % Math.max(1, data.reviews.length)];

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRevStatus(null);
    try {
      await salonApi.submitReview({
        customerName: revName,
        serviceReceived: revService,
        rating: revRating,
        comment: revComment,
      });
      setRevName('');
      setRevService('');
      setRevComment('');
      setRevStatus('Thank you—your review has been published.');
      await refreshData();
    } catch (err) {
      setRevStatus(err instanceof Error ? err.message : 'Unable to submit review');
    }
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactFeedback(null);
    try {
      await salonApi.submitInquiry({
        name: contactName,
        email: contactEmail,
        phone: contactPhone,
        message: contactMsg,
        conceptSource: 'concept-a',
      });
      setContactName('');
      setContactEmail('');
      setContactPhone('');
      setContactMsg('');
      setContactFeedback('Inquiry received and saved. Our concierge will respond shortly.');
    } catch (err) {
      setContactFeedback(err instanceof Error ? err.message : 'Unable to send inquiry');
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] dark:bg-[#12100E] text-[#181615] dark:text-[#F5EFE6] font-luxe-sans selection:bg-[#C9A86A]/30 transition-colors duration-200">
      {/* Scroll progress hairline */}
      <div
        className="fixed top-0 left-0 h-0.5 bg-[#B5945B] dark:bg-[#D4B47C] z-50 transition-all duration-150"
        style={{ width: `${pageScrollPct}%` }}
        aria-hidden="true"
      />

      {/* Sticky 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-[#FAF8F5]/95 dark:bg-[#12100E]/95 border-b border-stone-200/80 dark:border-white/10 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#hero"
            className="font-luxe-serif text-2xl font-semibold tracking-tight text-stone-900 dark:text-[#FAF5EE] whitespace-nowrap shrink-0"
          >
            {settings.salonName}
          </a>

          <nav
            className="hidden lg:flex items-center gap-7 text-sm font-medium text-stone-600 dark:text-stone-300"
            aria-label="Primary navigation"
          >
            {NAV_ITEMS.slice(0, 5).map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={`whitespace-nowrap shrink-0 transition-colors hover:text-stone-900 dark:hover:text-white ${
                  activeNav === item.id
                    ? 'text-stone-900 dark:text-white underline underline-offset-8 decoration-[#B5945B] dark:decoration-[#D4B47C]'
                    : ''
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => openBooking({ conceptSource: 'concept-a' })}
              className="hidden sm:inline-flex items-center px-4 py-2 rounded-lg bg-stone-900 dark:bg-[#C9A86A] text-[#FAF8F5] dark:text-[#14110F] text-xs font-medium dark:font-semibold hover:bg-stone-800 dark:hover:bg-[#D4B47C] transition-colors whitespace-nowrap shrink-0"
            >
              Book Appointment
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle mobile menu"
              className="lg:hidden p-2 rounded-lg text-stone-800 dark:text-stone-200 hover:bg-stone-200/60 dark:hover:bg-white/10"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-stone-200 dark:border-white/10 bg-[#FAF8F5] dark:bg-[#171411] px-5 py-4 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-stone-200 dark:border-white/10">
              <span className="text-xs font-medium text-stone-600 dark:text-stone-400">Theme View Mode</span>
              <ThemeModeToggle surface="concept-a" compact />
            </div>
            <div className="grid grid-cols-2 gap-2">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2 rounded-lg text-sm font-medium text-stone-800 dark:text-stone-200 hover:bg-stone-200/50 dark:hover:bg-white/10"
                >
                  {item.label}
                </a>
              ))}
              <a
                href="#reviews"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg text-sm font-medium text-stone-800 dark:text-stone-200 hover:bg-stone-200/50 dark:hover:bg-white/10"
              >
                Reviews
              </a>
              <Link
                to="/concept-b"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg text-sm font-medium text-[#8C6D3F] dark:text-[#D4B47C] hover:bg-stone-200/50 dark:hover:bg-white/10"
              >
                View Concept B
              </Link>
              <Link
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg text-sm font-medium text-stone-700 dark:text-stone-300 hover:bg-stone-200/50 dark:hover:bg-white/10"
              >
                Admin Portal
              </Link>
            </div>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                openBooking({ conceptSource: 'concept-a' });
              }}
              className="w-full py-2.5 rounded-lg bg-stone-900 dark:bg-[#C9A86A] text-white dark:text-[#14110F] text-sm font-medium"
            >
              Book Appointment
            </button>
          </div>
        )}
      </header>

      {/* HERO SECTION WITH FULL-SCREEN INTERACTIVE 3D SALON ENVIRONMENT */}
      <section
        id="hero"
        ref={heroContainerRef}
        className="relative h-[88vh] min-h-[620px] max-h-[920px] w-full overflow-hidden bg-[#F3EFEA] dark:bg-[#14110F] transition-colors duration-200"
      >
        <div className="absolute inset-0">
          <CanvasErrorBoundary
            fallback={
              <SafeImage
                src={settings.about.interiorImage}
                alt="Luxe Studio Salon Interior"
                className="w-full h-full object-cover"
                loading="eager"
              />
            }
          >
            <LuxeSalon3DCanvas scrollProgress={scrollProgress} themeMode={activeTheme} />
          </CanvasErrorBoundary>
        </div>

        {/* Soft readable gradient veil for editorial copy */}
        <div
          className="absolute inset-0 pointer-events-none bg-gradient-to-r from-[#FAF8F5]/92 via-[#FAF8F5]/55 to-transparent dark:from-[#12100E]/92 dark:via-[#12100E]/60 dark:to-transparent"
          aria-hidden="true"
        />

        {/* Hero Theme View Selector positioned cleanly inside Hero canvas */}
        <div className="absolute top-5 right-5 sm:right-8 z-20 hidden sm:flex items-center gap-2.5">
          <ThemeModeToggle surface="concept-a" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto h-full px-5 sm:px-8 flex flex-col justify-center pointer-events-none">
          <div className="max-w-xl space-y-5 pointer-events-auto">
            {settings.heroConceptA.announcement && (
              <p className="text-xs font-medium tracking-wide text-[#8C6D3F] dark:text-[#D4B47C]">
                {settings.heroConceptA.announcement}
              </p>
            )}

            <h1 className="font-luxe-serif text-5xl sm:text-6xl lg:text-7xl font-medium tracking-tight text-stone-900 dark:text-[#FAF5EE] text-balance leading-[1.03]">
              {settings.heroConceptA.headline}
            </h1>

            <p className="text-base sm:text-lg text-stone-700 dark:text-stone-300 leading-relaxed max-w-lg">
              {settings.heroConceptA.subheadline}
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <button
                type="button"
                onClick={() => openBooking({ conceptSource: 'concept-a' })}
                className="px-6 py-3 rounded-lg bg-stone-900 dark:bg-[#C9A86A] text-[#FAF8F5] dark:text-[#14110F] text-sm font-medium dark:font-semibold hover:bg-stone-800 dark:hover:bg-[#D4B47C] transition-transform hover:-translate-y-0.5 shadow-sm whitespace-nowrap"
              >
                Book Your Experience
              </button>
              <a
                href="#services"
                className="px-6 py-3 rounded-lg bg-white/90 dark:bg-[#1C1815]/90 text-stone-900 dark:text-[#FAF5EE] border border-stone-300 dark:border-white/20 text-sm font-medium hover:border-stone-900 dark:hover:border-[#D4B47C] transition-colors whitespace-nowrap"
              >
                Explore Our Services
              </a>
            </div>

            <div className="sm:hidden pt-1">
              <ThemeModeToggle surface="concept-a" compact />
            </div>

            <div className="pt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-stone-600 dark:text-stone-300">
              <span>9 Service Categories</span>
              <span aria-hidden="true">·</span>
              <span>Live Time-Slot Availability</span>
              <span aria-hidden="true">·</span>
              <span>Drag 3D Space to Orbit</span>
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT THE SALON */}
      <section id="about" className="py-20 sm:py-28 border-t border-stone-200/80 dark:border-white/10 bg-white dark:bg-[#181512]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
            <div className="lg:col-span-6 space-y-6 flex flex-col justify-center">
              <div className="text-xs font-medium tracking-wider uppercase text-[#8C6D3F] dark:text-[#D4B47C]">
                01. The Atelier Philosophy
              </div>
              <h2 className="font-luxe-serif text-3xl sm:text-5xl font-medium tracking-tight text-stone-900 dark:text-[#FAF5EE] text-balance">
                Architectural calm meets tailored beauty craft.
              </h2>
              <p className="text-stone-600 dark:text-stone-300 leading-relaxed">{settings.about.story}</p>
              <p className="text-stone-600 dark:text-stone-300 leading-relaxed">{settings.about.philosophy}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-stone-200 dark:border-white/10">
                <div>
                  <h3 className="text-sm font-semibold text-stone-900 dark:text-[#FAF5EE]">Mission &amp; Personal Care</h3>
                  <p className="text-xs text-stone-600 dark:text-stone-300 mt-1.5 leading-relaxed">{settings.about.mission}</p>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-stone-900 dark:text-[#FAF5EE]">Standards &amp; Formulations</h3>
                  <p className="text-xs text-stone-600 dark:text-stone-300 mt-1.5 leading-relaxed">{settings.about.qualityNote}</p>
                </div>
                <div className="sm:col-span-2">
                  <h3 className="text-sm font-semibold text-stone-900 dark:text-[#FAF5EE]">Techniques &amp; Craft</h3>
                  <p className="text-xs text-stone-600 dark:text-stone-300 mt-1.5 leading-relaxed">{settings.about.techniquesNote}</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[380px] rounded-2xl overflow-hidden border border-stone-200 dark:border-white/15">
                <SafeImage
                  src={settings.about.interiorImage}
                  alt="Sunlit salon interior with arched travertine mirrors"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* 4-column studio summary strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mt-14 pt-10 border-t border-stone-200 dark:border-white/10">
            {settings.about.stats.map((st) => (
              <div key={st.id}>
                <div className="font-luxe-serif text-3xl sm:text-4xl font-semibold text-stone-900 dark:text-[#D4B47C] tabular-nums">
                  {st.value}
                </div>
                <div className="text-xs text-stone-600 dark:text-stone-300 mt-1">{st.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* COMPLETE SEARCHABLE & FILTERABLE SALON SERVICES CATALOG */}
      <section id="services" className="py-20 sm:py-28 bg-[#FAF8F5] dark:bg-[#12100E] border-t border-stone-200/80 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <div className="text-xs font-medium tracking-wider uppercase text-[#8C6D3F] dark:text-[#D4B47C]">
                02. Service Menu
              </div>
              <h2 className="font-luxe-serif text-3xl sm:text-5xl font-medium tracking-tight text-stone-900 dark:text-[#FAF5EE]">
                Complete Salon Services
              </h2>
              <p className="text-sm text-stone-600 dark:text-stone-300">
                Browse {data.categories.length} active categories and {data.services.length} curated treatments. Prices shown are editable USD sample rates.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
              <div className="relative flex-1 lg:w-72">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" aria-hidden="true" />
                <input
                  type="text"
                  value={serviceQuery}
                  onChange={(e) => setServiceQuery(e.target.value)}
                  placeholder="Search haircuts, balayage, facials..."
                  aria-label="Search salon services"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-[#1B1815] border border-stone-300 dark:border-white/15 text-sm text-stone-900 dark:text-[#FAF5EE] placeholder:text-stone-400 dark:placeholder:text-stone-500 focus:outline-none focus:border-stone-900 dark:focus:border-[#D4B47C]"
                />
              </div>
              <div
                role="group"
                aria-label="Catalog View Mode"
                className="inline-flex p-1 rounded-xl bg-[#EFEAE2] dark:bg-[#1F1B17] border border-stone-200 dark:border-white/10 shrink-0"
              >
                <button
                  type="button"
                  onClick={() => setServiceViewMode('grid')}
                  aria-pressed={serviceViewMode === 'grid'}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    serviceViewMode === 'grid'
                      ? 'bg-white dark:bg-[#C9A86A] text-stone-900 dark:text-[#14110F] shadow-sm'
                      : 'text-stone-600 dark:text-stone-300'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Grid</span>
                </button>
                <button
                  type="button"
                  onClick={() => setServiceViewMode('list')}
                  aria-pressed={serviceViewMode === 'list'}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    serviceViewMode === 'list'
                      ? 'bg-white dark:bg-[#C9A86A] text-stone-900 dark:text-[#14110F] shadow-sm'
                      : 'text-stone-600 dark:text-stone-300'
                  }`}
                >
                  <List className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Menu List</span>
                </button>
              </div>
            </div>
          </div>

          {/* Popular Highlights */}
          {!serviceQuery && selectedCategoryId === 'all' && popularServices.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-stone-900 dark:text-[#FAF5EE]">Signature &amp; Most Requested</h3>
                <span className="text-xs text-stone-500 dark:text-stone-400">Sample USD Pricing</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {popularServices.map((srv) => (
                  <div
                    key={srv.id}
                    className="group bg-white dark:bg-[#1B1815] rounded-2xl border border-stone-200 dark:border-white/10 overflow-hidden hover:border-stone-400 dark:hover:border-[#D4B47C] transition-all flex flex-col"
                  >
                    <div className="aspect-[16/10] overflow-hidden bg-stone-100 dark:bg-[#24201C]">
                      <SafeImage
                        src={srv.imageUrl}
                        alt={srv.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        <div className="flex items-baseline justify-between gap-2">
                          <h4 className="font-semibold text-base text-stone-900 dark:text-[#FAF5EE]">{srv.name}</h4>
                          <span className="font-semibold text-base tabular-nums text-stone-900 dark:text-[#D4B47C]">
                            ${srv.priceUsd}
                          </span>
                        </div>
                        <p className="text-xs text-stone-600 dark:text-stone-300 mt-1.5 leading-relaxed">{srv.description}</p>
                      </div>
                      <div className="flex items-center justify-between pt-3 border-t border-stone-100 dark:border-white/10">
                        <span className="text-xs text-stone-500 dark:text-stone-400 tabular-nums">{srv.durationMinutes} min</span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setDetailService(srv)}
                            className="text-xs font-medium text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white px-2.5 py-1.5"
                          >
                            Details
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              openBooking({
                                categoryId: srv.categoryId,
                                serviceId: srv.id,
                                conceptSource: 'concept-a',
                              })
                            }
                            className="px-3.5 py-1.5 rounded-lg bg-stone-900 dark:bg-[#C9A86A] text-white dark:text-[#14110F] text-xs font-medium dark:font-semibold hover:bg-stone-800 dark:hover:bg-[#D4B47C] whitespace-nowrap"
                          >
                            Book Now
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Category Filter Tabs */}
          <div className="flex flex-wrap items-center gap-2 p-1.5 bg-[#EFEAE2] dark:bg-[#1F1B17] rounded-xl">
            <button
              type="button"
              onClick={() => setSelectedCategoryId('all')}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                selectedCategoryId === 'all'
                  ? 'bg-white dark:bg-[#C9A86A] text-stone-900 dark:text-[#14110F] shadow-sm'
                  : 'text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white'
              }`}
            >
              All Categories ({data.services.length})
            </button>
            {data.categories.map((cat) => {
              const count = data.services.filter((s) => s.categoryId === cat.id).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategoryId(cat.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    selectedCategoryId === cat.id
                      ? 'bg-white dark:bg-[#C9A86A] text-stone-900 dark:text-[#14110F] shadow-sm'
                      : 'text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white'
                  }`}
                >
                  {cat.name} ({count})
                </button>
              );
            })}
          </div>

          {/* Filtered Service Directory */}
          {filteredServices.length === 0 ? (
            <div className="p-10 text-center bg-white dark:bg-[#1B1815] rounded-2xl border border-stone-200 dark:border-white/10 text-sm text-stone-600 dark:text-stone-300">
              No treatments matched &ldquo;{serviceQuery}&rdquo;. Try clearing your search filter.
            </div>
          ) : serviceViewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredServices.map((srv) => {
                const catName = data.categories.find((c) => c.id === srv.categoryId)?.name || '';
                return (
                  <div
                    key={srv.id}
                    className="p-5 bg-white dark:bg-[#1B1815] rounded-2xl border border-stone-200 dark:border-white/10 hover:border-stone-400 dark:hover:border-[#D4B47C] transition-colors flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="text-[11px] text-[#8C6D3F] dark:text-[#D4B47C] font-medium">
                          {catName} · {srv.durationMinutes} min
                        </div>
                        <h4 className="text-base font-semibold text-stone-900 dark:text-[#FAF5EE] mt-0.5">{srv.name}</h4>
                        <p className="text-xs text-stone-600 dark:text-stone-300 mt-1 leading-relaxed">{srv.description}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-base font-semibold tabular-nums text-stone-900 dark:text-[#FAF5EE]">${srv.priceUsd}</div>
                        <div className="text-[11px] text-stone-400 dark:text-stone-500">Sample USD</div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2.5 border-t border-stone-100 dark:border-white/10 text-xs">
                      <button
                        type="button"
                        onClick={() => setDetailService(srv)}
                        className="font-medium text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white underline underline-offset-4"
                      >
                        View details &amp; specialists
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          openBooking({
                            categoryId: srv.categoryId,
                            serviceId: srv.id,
                            conceptSource: 'concept-a',
                          })
                        }
                        className="px-4 py-1.5 rounded-lg bg-stone-900 dark:bg-[#C9A86A] text-white dark:text-[#14110F] font-medium dark:font-semibold hover:bg-stone-800 dark:hover:bg-[#D4B47C] whitespace-nowrap"
                      >
                        Book Now
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-white dark:bg-[#1B1815] rounded-2xl border border-stone-200 dark:border-white/10 divide-y divide-stone-200/80 dark:divide-white/10 overflow-hidden">
              {filteredServices.map((srv) => {
                const catName = data.categories.find((c) => c.id === srv.categoryId)?.name || '';
                return (
                  <div
                    key={srv.id}
                    className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#FAF8F5] dark:hover:bg-[#221D19] transition-colors"
                  >
                    <div className="space-y-0.5 max-w-2xl">
                      <div className="text-[11px] text-[#8C6D3F] dark:text-[#D4B47C] font-medium">
                        {catName} · {srv.durationMinutes} min
                      </div>
                      <h4 className="text-sm font-semibold text-stone-900 dark:text-[#FAF5EE]">{srv.name}</h4>
                      <p className="text-xs text-stone-600 dark:text-stone-400">{srv.description}</p>
                    </div>
                    <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                      <div className="text-right">
                        <div className="text-base font-semibold tabular-nums text-stone-900 dark:text-[#FAF5EE]">${srv.priceUsd}</div>
                        <div className="text-[10px] text-stone-400 dark:text-stone-500">Sample USD</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setDetailService(srv)}
                        className="text-xs font-medium text-stone-600 dark:text-stone-300 hover:underline whitespace-nowrap"
                      >
                        Details
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          openBooking({
                            categoryId: srv.categoryId,
                            serviceId: srv.id,
                            conceptSource: 'concept-a',
                          })
                        }
                        className="px-3.5 py-1.5 rounded-lg bg-stone-900 dark:bg-[#C9A86A] text-white dark:text-[#14110F] text-xs font-medium dark:font-semibold hover:bg-stone-800 whitespace-nowrap"
                      >
                        Book
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* OUR WORK / PORTFOLIO GALLERY & BEFORE/AFTER SLIDER */}
      <section id="work" className="py-20 sm:py-28 bg-white dark:bg-[#181512] border-t border-stone-200/80 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <div className="text-xs font-medium tracking-wider uppercase text-[#8C6D3F] dark:text-[#D4B47C]">
                03. Portfolio Lookbook
              </div>
              <h2 className="font-luxe-serif text-3xl sm:text-5xl font-medium tracking-tight text-stone-900 dark:text-[#FAF5EE]">
                Our Work &amp; Transformations
              </h2>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                Illustrative studio photography demonstrating gallery layouts, category filtering, and comparison sliders.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {galleryCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setGalleryCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    galleryCategory === cat
                      ? 'bg-stone-900 dark:bg-[#C9A86A] text-white dark:text-[#14110F]'
                      : 'bg-stone-100 dark:bg-[#24201C] text-stone-700 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-white/15'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {beforeAfterItem && beforeAfterItem.beforeImageUrl && (
            <BeforeAfterSlider
              beforeSrc={beforeAfterItem.beforeImageUrl}
              afterSrc={beforeAfterItem.imageUrl}
              title={beforeAfterItem.title}
              variant="concept-a"
            />
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {filteredGallery.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightboxItem(item)}
                className="group text-left bg-[#FAF8F5] dark:bg-[#1F1B17] rounded-2xl border border-stone-200 dark:border-white/10 overflow-hidden hover:border-stone-400 dark:hover:border-[#D4B47C] transition-all"
              >
                <div className="aspect-[4/3] overflow-hidden">
                  <SafeImage
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-4">
                  <div className="text-[11px] text-[#8C6D3F] dark:text-[#D4B47C] font-medium">{item.category}</div>
                  <div className="font-semibold text-sm text-stone-900 dark:text-[#FAF5EE] mt-0.5">{item.title}</div>
                  <p className="text-xs text-stone-500 dark:text-stone-400 mt-1 line-clamp-2">{item.caption}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* OUR PROFESSIONAL TEAM */}
      <section id="team" className="py-20 sm:py-28 bg-[#FAF8F5] dark:bg-[#12100E] border-t border-stone-200/80 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-10">
          <div className="max-w-2xl space-y-2">
            <div className="text-xs font-medium tracking-wider uppercase text-[#8C6D3F] dark:text-[#D4B47C]">
              04. Artisans &amp; Specialists
            </div>
            <h2 className="font-luxe-serif text-3xl sm:text-5xl font-medium tracking-tight text-stone-900 dark:text-[#FAF5EE]">
              Meet Our Collective
            </h2>
            <p className="text-sm text-stone-600 dark:text-stone-300">
              Sample specialist profiles—completely editable and assignable inside the Admin Dashboard.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {data.staff.map((member) => (
              <div
                key={member.id}
                className="bg-white dark:bg-[#1B1815] rounded-2xl border border-stone-200 dark:border-white/10 overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[4/4] overflow-hidden bg-stone-100 dark:bg-[#24201C]">
                    <SafeImage
                      src={member.imageUrl}
                      alt={`${member.name} — ${member.role}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-4 space-y-2">
                    <div>
                      <h3 className="font-semibold text-base text-stone-900 dark:text-[#FAF5EE]">{member.name}</h3>
                      <div className="text-xs text-[#8C6D3F] dark:text-[#D4B47C] font-medium">
                        {member.role} · {member.experienceYears} yrs
                      </div>
                    </div>
                    <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed">{member.bio}</p>
                    <div className="text-[11px] text-stone-500 dark:text-stone-400 pt-1">
                      Focus: {member.specialization}
                    </div>
                  </div>
                </div>
                <div className="p-4 pt-0">
                  <button
                    type="button"
                    onClick={() =>
                      openBooking({
                        staffId: member.id,
                        categoryId: member.categoryIds[0],
                        conceptSource: 'concept-a',
                      })
                    }
                    className="w-full py-2 rounded-lg border border-stone-900 dark:border-[#D4B47C] text-stone-900 dark:text-[#D4B47C] text-xs font-medium hover:bg-stone-900 hover:text-white dark:hover:bg-[#C9A86A] dark:hover:text-[#14110F] transition-colors"
                  >
                    Book With {member.name.split(' ')[0]}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* OFFERS, MEMBERSHIPS & GIFT CARDS */}
      <section id="offers" className="py-20 sm:py-28 bg-white dark:bg-[#181512] border-t border-stone-200/80 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-16">
          <div className="space-y-8">
            <div className="max-w-2xl space-y-2">
              <div className="text-xs font-medium tracking-wider uppercase text-[#8C6D3F] dark:text-[#D4B47C]">
                05. Curated Privileges
              </div>
              <h2 className="font-luxe-serif text-3xl sm:text-5xl font-medium tracking-tight text-stone-900 dark:text-[#FAF5EE]">
                Offers &amp; Special Packages
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {data.offers.map((offer) => {
                const savings = Math.max(0, offer.regularPriceUsd - offer.priceUsd);
                return (
                  <div
                    key={offer.id}
                    className="p-5 rounded-2xl bg-[#FAF8F5] dark:bg-[#201C18] border border-stone-200 dark:border-white/10 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2.5">
                      <div className="text-[11px] font-medium text-[#8C6D3F] dark:text-[#D4B47C]">{offer.badge}</div>
                      <h3 className="font-semibold text-lg text-stone-900 dark:text-[#FAF5EE]">{offer.title}</h3>
                      <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed">{offer.description}</p>
                      <ul className="space-y-1 pt-1">
                        {offer.includedServices.map((inc) => (
                          <li key={inc} className="text-xs text-stone-700 dark:text-stone-300 flex items-center gap-1.5">
                            <Check className="w-3.5 h-3.5 text-[#8C6D3F] dark:text-[#D4B47C] shrink-0" aria-hidden="true" />
                            <span>{inc}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-3 border-t border-stone-200 dark:border-white/10 space-y-3">
                      <div className="flex items-baseline justify-between tabular-nums">
                        <div>
                          <span className="text-xl font-semibold text-stone-900 dark:text-[#FAF5EE]">${offer.priceUsd}</span>
                          {savings > 0 && (
                            <span className="text-xs text-stone-400 dark:text-stone-500 line-through ml-2">
                              ${offer.regularPriceUsd}
                            </span>
                          )}
                        </div>
                        {savings > 0 && (
                          <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                            Save ${savings}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-stone-500 dark:text-stone-400">
                        {offer.durationMinutes} min · {offer.validityText}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          openBooking({
                            serviceId: offer.linkedServiceId,
                            conceptSource: 'concept-a',
                          })
                        }
                        className="w-full py-2 rounded-lg bg-stone-900 dark:bg-[#C9A86A] text-white dark:text-[#14110F] text-xs font-medium dark:font-semibold hover:bg-stone-800 dark:hover:bg-[#D4B47C]"
                      >
                        Book Package
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Membership & Gift Card Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pt-8 border-t border-stone-200 dark:border-white/10">
            {settings.loyaltyDemoEnabled && (
              <div className="lg:col-span-6 space-y-5">
                <div>
                  <h3 className="font-luxe-serif text-3xl font-medium text-stone-900 dark:text-[#FAF5EE]">
                    Membership &amp; Loyalty Club
                  </h3>
                  <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
                    Configurable tier structure · Illustrative preview (online billing disabled until gateway setup).
                  </p>
                </div>
                <div className="space-y-3">
                  {data.memberships.map((tier) => (
                    <div
                      key={tier.id}
                      className="p-5 rounded-2xl border border-stone-200 dark:border-white/10 bg-[#FAF8F5] dark:bg-[#201C18] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2 text-xs text-[#8C6D3F] dark:text-[#D4B47C] font-medium">
                          <span>{tier.billingCycle}</span>
                          <span aria-hidden="true">·</span>
                          <span>{tier.pointsMultiplier}</span>
                        </div>
                        <div className="font-semibold text-base text-stone-900 dark:text-[#FAF5EE]">{tier.name}</div>
                        <ul className="text-xs text-stone-600 dark:text-stone-300 space-y-0.5">
                          {tier.benefits.map((b) => (
                            <li key={b}>• {b}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="text-left sm:text-right shrink-0">
                        <div className="text-2xl font-semibold tabular-nums text-stone-900 dark:text-[#D4B47C]">
                          ${tier.priceUsd}
                        </div>
                        <div className="text-[11px] text-stone-500 dark:text-stone-400">Demo Preview</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {settings.giftCardDemoEnabled && (
              <div className="lg:col-span-6 space-y-5">
                <div>
                  <h3 className="font-luxe-serif text-3xl font-medium text-stone-900 dark:text-[#FAF5EE]">
                    Digital Gift Cards
                  </h3>
                  <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
                    Interactive card composer · Demo preview only (no live payment gateway connected).
                  </p>
                </div>

                {/* Live Gift Card Preview */}
                <div
                  className={`p-6 rounded-2xl border shadow-sm transition-colors ${
                    giftTheme === 'charcoal'
                      ? 'bg-stone-900 text-[#FAF8F5] border-stone-700'
                      : giftTheme === 'champagne'
                      ? 'bg-[#EAE0CF] text-stone-900 border-[#D4C2A3]'
                      : 'bg-[#FAF8F5] text-stone-900 border-stone-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-luxe-serif text-xl font-semibold">{settings.salonName}</span>
                    <Gift className="w-5 h-5 opacity-70" aria-hidden="true" />
                  </div>
                  <div className="mt-6 flex items-baseline justify-between">
                    <div>
                      <div className="text-[11px] uppercase tracking-wider opacity-65">Gift Privilege</div>
                      <div className="text-sm font-medium mt-0.5">
                        For {giftRecipient || 'Valued Guest'}
                      </div>
                    </div>
                    <div className="font-luxe-serif text-3xl font-semibold tabular-nums">
                      ${giftAmount}
                    </div>
                  </div>
                  <p className="text-xs opacity-75 mt-3 italic">&ldquo;{giftMessage}&rdquo;</p>
                  <div className="text-[11px] opacity-60 mt-3">
                    From: {giftSender || 'Your Host'} · Sample Preview
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="sm:col-span-2 flex flex-wrap gap-2">
                    {settings.giftCardAmounts.map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setGiftAmount(amt)}
                        className={`px-3.5 py-1.5 rounded-lg font-medium tabular-nums border ${
                          giftAmount === amt
                            ? 'bg-stone-900 dark:bg-[#C9A86A] text-white dark:text-[#14110F] border-stone-900 dark:border-[#C9A86A]'
                            : 'bg-white dark:bg-[#201C18] border-stone-300 dark:border-white/15 text-stone-800 dark:text-stone-200'
                        }`}
                      >
                        ${amt}
                      </button>
                    ))}
                    <div className="flex gap-1.5 ml-auto">
                      {(['ivory', 'champagne', 'charcoal'] as const).map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setGiftTheme(t)}
                          className={`px-2.5 py-1.5 rounded-lg border capitalize ${
                            giftTheme === t
                              ? 'border-stone-900 dark:border-[#D4B47C] font-semibold text-stone-900 dark:text-[#D4B47C]'
                              : 'border-stone-200 dark:border-white/15 text-stone-600 dark:text-stone-300'
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>
                  <input
                    type="text"
                    value={giftRecipient}
                    onChange={(e) => setGiftRecipient(e.target.value)}
                    placeholder="Recipient Name"
                    className="px-3 py-2 rounded-lg border border-stone-300 dark:border-white/15 bg-white dark:bg-[#14110F] text-stone-900 dark:text-[#FAF5EE]"
                  />
                  <input
                    type="text"
                    value={giftSender}
                    onChange={(e) => setGiftSender(e.target.value)}
                    placeholder="Sender Name"
                    className="px-3 py-2 rounded-lg border border-stone-300 dark:border-white/15 bg-white dark:bg-[#14110F] text-stone-900 dark:text-[#FAF5EE]"
                  />
                  <input
                    type="text"
                    value={giftMessage}
                    onChange={(e) => setGiftMessage(e.target.value)}
                    placeholder="Personal message"
                    className="sm:col-span-2 px-3 py-2 rounded-lg border border-stone-300 dark:border-white/15 bg-white dark:bg-[#14110F] text-stone-900 dark:text-[#FAF5EE]"
                  />
                  <button
                    type="button"
                    onClick={() => setGiftNotice(true)}
                    className="sm:col-span-2 py-2.5 rounded-lg bg-stone-900 dark:bg-[#C9A86A] text-white dark:text-[#14110F] font-medium dark:font-semibold hover:bg-stone-800 dark:hover:bg-[#D4B47C]"
                  >
                    Preview Gift Card Checkout (Demo)
                  </button>
                  {giftNotice && (
                    <div className="sm:col-span-2 p-3 rounded-lg bg-stone-100 dark:bg-[#24201C] border border-stone-200 dark:border-white/10 text-stone-700 dark:text-stone-200">
                      Demo notice: Online gift card checkout activates once a Stripe or Square payment gateway is connected.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* FACILITIES & PRODUCTS */}
      <section className="py-20 bg-[#FAF8F5] dark:bg-[#12100E] border-t border-stone-200/80 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-14">
          <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="text-xs font-medium tracking-wider uppercase text-[#8C6D3F] dark:text-[#D4B47C]">
                  06. Studio Amenities
                </div>
                <h2 className="font-luxe-serif text-3xl sm:text-4xl font-medium text-stone-900 dark:text-[#FAF5EE] mt-1">
                  Confirmed Facilities &amp; Guest Comfort
                </h2>
              </div>
              <span className="text-xs text-stone-500 dark:text-stone-400">Configurable per salon location in Admin</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {offeredFacilities.map((fac) => (
                <div key={fac.id} className="p-4 rounded-xl bg-white dark:bg-[#1B1815] border border-stone-200 dark:border-white/10">
                  <div className="font-semibold text-sm text-stone-900 dark:text-[#FAF5EE]">{fac.name}</div>
                  <p className="text-xs text-stone-600 dark:text-stone-300 mt-1">{fac.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-6 pt-6 border-t border-stone-200 dark:border-white/10">
            <div>
              <h3 className="font-luxe-serif text-3xl font-medium text-stone-900 dark:text-[#FAF5EE]">
                Curated Studio Formulations &amp; Care
              </h3>
              <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
                Sample care inventory managed in Admin · No unverified brand partnerships claimed.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {data.products.map((prod) => (
                <div key={prod.id} className="bg-white dark:bg-[#1B1815] rounded-2xl border border-stone-200 dark:border-white/10 overflow-hidden">
                  <div className="aspect-[4/3] overflow-hidden">
                    <SafeImage src={prod.imageUrl} alt={prod.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="p-4">
                    <div className="text-[11px] text-[#8C6D3F] dark:text-[#D4B47C] font-medium">
                      {prod.category} · {prod.brandLabel}
                    </div>
                    <div className="font-semibold text-sm text-stone-900 dark:text-[#FAF5EE] mt-0.5">{prod.name}</div>
                    <p className="text-xs text-stone-600 dark:text-stone-300 mt-1">{prod.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* REVIEWS CAROUSEL & SUBMISSION + FAQ */}
      <section id="reviews" className="py-20 sm:py-28 bg-white dark:bg-[#181512] border-t border-stone-200/80 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-7 space-y-6">
              <div>
                <div className="text-xs font-medium tracking-wider uppercase text-[#8C6D3F] dark:text-[#D4B47C]">
                  07. Guest Impressions
                </div>
                <h2 className="font-luxe-serif text-3xl sm:text-4xl font-medium text-stone-900 dark:text-[#FAF5EE] mt-1">
                  Client Testimonials
                </h2>
                <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
                  Illustrative demo testimonials paired with a live guest review submission workflow.
                </p>
              </div>

              {currentReview && (
                <div className="p-7 rounded-2xl bg-[#FAF8F5] dark:bg-[#201C18] border border-stone-200 dark:border-white/10 space-y-4">
                  <div className="flex items-center gap-1 text-[#B5945B] dark:text-[#D4B47C]">
                    {Array.from({ length: currentReview.rating }).map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-current" aria-hidden="true" />
                    ))}
                  </div>
                  <p className="font-luxe-serif text-2xl text-stone-900 dark:text-[#FAF5EE] leading-snug">
                    &ldquo;{currentReview.comment}&rdquo;
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs text-stone-600 dark:text-stone-300">
                    <div>
                      <span className="font-semibold text-stone-900 dark:text-[#FAF5EE]">{currentReview.customerName}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{currentReview.serviceReceived}</span>
                    </div>
                    <span className="tabular-nums">{currentReview.reviewDate}</span>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Previous review"
                    onClick={() =>
                      setReviewIdx((i) => (i - 1 + data.reviews.length) % data.reviews.length)
                    }
                    className="p-2 rounded-lg border border-stone-300 dark:border-white/20 hover:border-stone-900 dark:hover:border-[#D4B47C]"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next review"
                    onClick={() => setReviewIdx((i) => (i + 1) % data.reviews.length)}
                    className="p-2 rounded-lg border border-stone-300 dark:border-white/20 hover:border-stone-900 dark:hover:border-[#D4B47C]"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
                <a
                  href={settings.googleReviewsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-medium text-stone-700 dark:text-[#D4B47C] hover:text-stone-900 dark:hover:underline underline underline-offset-4"
                >
                  Google Reviews Link Placeholder
                </a>
              </div>
            </div>

            <form
              onSubmit={handleReviewSubmit}
              className="lg:col-span-5 p-6 rounded-2xl bg-[#FAF8F5] dark:bg-[#201C18] border border-stone-200 dark:border-white/10 space-y-3.5"
            >
              <h3 className="font-semibold text-base text-stone-900 dark:text-[#FAF5EE]">Leave a Studio Review</h3>
              <input
                type="text"
                required
                value={revName}
                onChange={(e) => setRevName(e.target.value)}
                placeholder="Your Name"
                className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-[#14110F] border border-stone-300 dark:border-white/15 text-sm text-stone-900 dark:text-[#FAF5EE]"
              />
              <input
                type="text"
                required
                value={revService}
                onChange={(e) => setRevService(e.target.value)}
                placeholder="Service Received (e.g. Balayage)"
                className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-[#14110F] border border-stone-300 dark:border-white/15 text-sm text-stone-900 dark:text-[#FAF5EE]"
              />
              <div className="flex items-center justify-between text-xs">
                <span>Rating</span>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setRevRating(n)}
                      className={`px-2.5 py-1 rounded border ${
                        revRating === n
                          ? 'bg-stone-900 dark:bg-[#C9A86A] text-white dark:text-[#14110F] border-stone-900 dark:border-[#C9A86A]'
                          : 'bg-white dark:bg-[#14110F] border-stone-300 dark:border-white/15 text-stone-800 dark:text-stone-200'
                      }`}
                    >
                      {n}★
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                required
                rows={3}
                value={revComment}
                onChange={(e) => setRevComment(e.target.value)}
                placeholder="Share your experience..."
                className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-[#14110F] border border-stone-300 dark:border-white/15 text-sm text-stone-900 dark:text-[#FAF5EE]"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-stone-900 dark:bg-[#C9A86A] text-white dark:text-[#14110F] text-sm font-medium dark:font-semibold hover:bg-stone-800 dark:hover:bg-[#D4B47C]"
              >
                Publish Review
              </button>
              {revStatus && <div className="text-xs text-emerald-700 dark:text-emerald-400">{revStatus}</div>}
            </form>
          </div>

          {/* FAQ Accordion */}
          <div className="space-y-6 pt-8 border-t border-stone-200 dark:border-white/10">
            <h3 className="font-luxe-serif text-3xl font-medium text-stone-900 dark:text-[#FAF5EE]">
              Frequently Asked Questions
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.faqs.map((faq) => {
                const open = openFaqId === faq.id;
                return (
                  <div key={faq.id} className="rounded-xl border border-stone-200 dark:border-white/10 bg-[#FAF8F5] dark:bg-[#201C18] overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setOpenFaqId(open ? null : faq.id)}
                      className="w-full px-5 py-4 flex items-center justify-between text-left gap-3 font-medium text-sm text-stone-900 dark:text-[#FAF5EE]"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
                      />
                    </button>
                    {open && (
                      <div className="px-5 pb-4 text-xs text-stone-600 dark:text-stone-300 leading-relaxed">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* CONTACT, HOURS & MAP */}
      <section id="contact" className="py-20 sm:py-28 bg-[#FAF8F5] dark:bg-[#12100E] border-t border-stone-200/80 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-6 space-y-6">
            <div>
              <div className="text-xs font-medium tracking-wider uppercase text-[#8C6D3F] dark:text-[#D4B47C]">
                08. Visit &amp; Hours
              </div>
              <h2 className="font-luxe-serif text-3xl sm:text-4xl font-medium text-stone-900 dark:text-[#FAF5EE] mt-1">
                Location &amp; Studio Schedule
              </h2>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-[#1B1815] border border-stone-200 dark:border-white/10 space-y-3 text-sm">
              <div className="font-semibold text-base text-stone-900 dark:text-[#FAF5EE]">{settings.salonName}</div>
              <div className="flex items-start gap-2.5 text-stone-600 dark:text-stone-300">
                <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-[#8C6D3F] dark:text-[#D4B47C]" aria-hidden="true" />
                <div>
                  <div>{settings.address}</div>
                  <div className="text-xs text-stone-500 dark:text-stone-400">{settings.cityCountry}</div>
                </div>
              </div>
              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href={`tel:${settings.phone}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-stone-900 dark:bg-[#C9A86A] text-white dark:text-[#14110F] text-xs font-medium dark:font-semibold"
                >
                  <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Call Now</span>
                </a>
                <a
                  href={`https://wa.me/${settings.whatsapp.replace(/[^0-9]/g, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-stone-300 dark:border-white/15 bg-white dark:bg-[#24201C] text-stone-900 dark:text-[#FAF5EE] text-xs font-medium hover:border-stone-900 dark:hover:border-[#D4B47C]"
                >
                  <span>WhatsApp Now</span>
                </a>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.address)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-stone-300 dark:border-white/15 bg-white dark:bg-[#24201C] text-stone-900 dark:text-[#FAF5EE] text-xs font-medium hover:border-stone-900 dark:hover:border-[#D4B47C]"
                >
                  <span>Get Directions</span>
                </a>
              </div>
            </div>

            {/* Weekly Hours */}
            <div className="p-6 rounded-2xl bg-white dark:bg-[#1B1815] border border-stone-200 dark:border-white/10 space-y-2.5">
              <div className="flex items-center gap-2 font-semibold text-sm text-stone-900 dark:text-[#FAF5EE]">
                <Clock className="w-4 h-4 text-[#8C6D3F] dark:text-[#D4B47C]" aria-hidden="true" />
                <span>Business Hours (Editable in Admin)</span>
              </div>
              <div className="divide-y divide-stone-100 dark:divide-white/10 text-xs">
                {settings.businessHours.map((bh) => (
                  <div key={bh.day} className="py-2 flex items-center justify-between gap-2 tabular-nums">
                    <span className="font-medium text-stone-800 dark:text-stone-200">{bh.day}</span>
                    <span className="text-stone-600 dark:text-stone-400">
                      {bh.isClosed
                        ? 'Closed'
                        : `${bh.openTime} – ${bh.closeTime}${
                            bh.breakStart ? ` (Break ${bh.breakStart}–${bh.breakEnd})` : ''
                          }`}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-6">
            {/* Embedded Map Card */}
            <div className="rounded-2xl overflow-hidden border border-stone-200 dark:border-white/10 bg-white dark:bg-[#1B1815] h-64">
              <iframe
                title="Salon Location Map"
                src={`https://maps.google.com/maps?q=${encodeURIComponent(settings.address)}&t=&z=13&ie=UTF8&iwloc=&output=embed`}
                className="w-full h-full border-0"
                loading="lazy"
              />
            </div>

            <form
              onSubmit={handleContactSubmit}
              className="p-6 rounded-2xl bg-white dark:bg-[#1B1815] border border-stone-200 dark:border-white/10 space-y-3.5"
            >
              <h3 className="font-semibold text-base text-stone-900 dark:text-[#FAF5EE]">Concierge Inquiry</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="Full Name"
                  className="px-3.5 py-2.5 rounded-lg bg-white dark:bg-[#14110F] border border-stone-300 dark:border-white/15 text-sm text-stone-900 dark:text-[#FAF5EE]"
                />
                <input
                  type="email"
                  required
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="Email Address"
                  className="px-3.5 py-2.5 rounded-lg bg-white dark:bg-[#14110F] border border-stone-300 dark:border-white/15 text-sm text-stone-900 dark:text-[#FAF5EE]"
                />
              </div>
              <input
                type="tel"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="Phone (Optional)"
                className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-[#14110F] border border-stone-300 dark:border-white/15 text-sm text-stone-900 dark:text-[#FAF5EE]"
              />
              <textarea
                required
                rows={3}
                value={contactMsg}
                onChange={(e) => setContactMsg(e.target.value)}
                placeholder="Bridal party questions, group bookings, or consultation inquiries..."
                className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-[#14110F] border border-stone-300 dark:border-white/15 text-sm text-stone-900 dark:text-[#FAF5EE]"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-stone-900 dark:bg-[#C9A86A] text-white dark:text-[#14110F] text-sm font-medium dark:font-semibold hover:bg-stone-800 dark:hover:bg-[#D4B47C]"
              >
                Send Inquiry
              </button>
              {contactFeedback && <div className="text-xs text-emerald-700 dark:text-emerald-400">{contactFeedback}</div>}
            </form>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-stone-900 dark:bg-[#0B0A09] text-[#FAF8F5] py-14 border-t border-stone-800 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 md:grid-cols-4 gap-8 text-xs">
          <div className="space-y-3">
            <div className="font-luxe-serif text-2xl font-semibold">{settings.salonName}</div>
            <p className="text-stone-400 leading-relaxed">{settings.tagline}</p>
            <div className="flex gap-3 pt-1 text-stone-300">
              <a href={settings.instagram} target="_blank" rel="noreferrer" className="hover:text-white">
                Instagram
              </a>
              <a href={settings.facebook} target="_blank" rel="noreferrer" className="hover:text-white">
                Facebook
              </a>
              <a href={settings.tiktok} target="_blank" rel="noreferrer" className="hover:text-white">
                TikTok
              </a>
            </div>
          </div>

          <div className="space-y-2">
            <div className="font-semibold text-sm">Quick Links</div>
            <div className="flex flex-col gap-1.5 text-stone-400">
              <a href="#about" className="hover:text-white">About Us</a>
              <a href="#services" className="hover:text-white">Service Menu</a>
              <a href="#work" className="hover:text-white">Our Work</a>
              <a href="#team" className="hover:text-white">Our Team</a>
              <a href="#offers" className="hover:text-white">Offers &amp; Packages</a>
              <Link to="/concept-b" className="text-[#D4B47C] hover:underline">
                Explore Concept B · Aura Cosmos
              </Link>
              <Link to="/admin" className="text-stone-300 hover:text-white">
                Admin Dashboard
              </Link>
            </div>
          </div>

          <div className="space-y-2">
            <div className="font-semibold text-sm">Service Categories</div>
            <div className="flex flex-col gap-1.5 text-stone-400">
              {data.categories.slice(0, 6).map((c) => (
                <a
                  key={c.id}
                  href="#services"
                  onClick={() => setSelectedCategoryId(c.id)}
                  className="hover:text-white"
                >
                  {c.name}
                </a>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="font-semibold text-sm">Contact &amp; Policies</div>
            <div className="text-stone-400 space-y-1">
              <div>{settings.phone}</div>
              <div>{settings.email}</div>
              <div>{settings.address}</div>
            </div>
            <div className="flex flex-wrap gap-3 pt-2 text-stone-300">
              <button type="button" onClick={() => setPolicyModal('privacy')} className="hover:underline">
                Privacy Policy
              </button>
              <button type="button" onClick={() => setPolicyModal('terms')} className="hover:underline">
                Terms
              </button>
              <button type="button" onClick={() => setPolicyModal('cancellation')} className="hover:underline">
                Cancellation Policy
              </button>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-5 sm:px-8 mt-10 pt-6 border-t border-stone-800 flex flex-wrap items-center justify-between gap-3 text-xs text-stone-400">
          <span>© {new Date().getFullYear()} {settings.salonName}. All rights reserved.</span>
          <span>Designed &amp; Engineered by DigiNest</span>
        </div>
      </footer>

      {/* Mobile Sticky CTA (Compact <= 15% vh) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#FAF8F5]/95 dark:bg-[#171411]/95 border-t border-stone-200 dark:border-white/10 px-4 py-2.5 flex items-center justify-between gap-3">
        <div className="text-xs">
          <div className="font-semibold text-stone-900 dark:text-[#FAF5EE]">Ready to visit?</div>
          <div className="text-stone-500 dark:text-stone-400">Live slot availability</div>
        </div>
        <button
          type="button"
          onClick={() => openBooking({ conceptSource: 'concept-a' })}
          className="px-4 py-2 rounded-lg bg-stone-900 dark:bg-[#C9A86A] text-white dark:text-[#14110F] text-xs font-medium dark:font-semibold whitespace-nowrap"
        >
          Book Now
        </button>
      </div>

      {/* Lightbox Viewer */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="max-w-3xl w-full bg-white dark:bg-[#1B1815] rounded-2xl overflow-hidden border border-stone-200 dark:border-white/15"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/10] bg-stone-100 dark:bg-[#24201C]">
              <SafeImage src={lightboxItem.imageUrl} alt={lightboxItem.title} className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                className="absolute top-3 right-3 p-2 rounded-full bg-white dark:bg-black/80 text-stone-900 dark:text-white"
                aria-label="Close image preview"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5">
              <div className="text-xs text-[#8C6D3F] dark:text-[#D4B47C] font-medium">{lightboxItem.category}</div>
              <div className="text-lg font-semibold text-stone-900 dark:text-[#FAF5EE]">{lightboxItem.title}</div>
              <p className="text-xs text-stone-600 dark:text-stone-300 mt-1">{lightboxItem.caption}</p>
            </div>
          </div>
        </div>
      )}

      {/* Policy Modal */}
      {policyModal && (
        <div
          className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4"
          onClick={() => setPolicyModal(null)}
        >
          <div
            className="max-w-lg w-full bg-white dark:bg-[#1B1815] text-stone-900 dark:text-[#FAF5EE] border border-stone-200 dark:border-white/15 rounded-2xl p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-luxe-serif text-2xl font-semibold capitalize">
                {policyModal} Policy
              </h3>
              <button type="button" onClick={() => setPolicyModal(null)} aria-label="Close policy">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed">{settings.policies[policyModal]}</p>
          </div>
        </div>
      )}

      <ServiceDetailModal
        service={detailService}
        variant="concept-a"
        onClose={() => setDetailService(null)}
        onSelectRelated={(srv) => setDetailService(srv)}
      />
      <BookingModal variant="concept-a" />
      <ConceptFloatingSwitcher current="concept-a" />
    </div>
  );
};
