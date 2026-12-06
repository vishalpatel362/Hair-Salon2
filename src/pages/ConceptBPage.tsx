import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowUpRight,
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
import { AuraCosmos3DCanvas } from '../components/three/AuraCosmos3DCanvas';

gsap.registerPlugin(ScrollTrigger);

const NAV_ITEMS = [
  { id: 'about', label: 'Universe' },
  { id: 'services', label: 'Services' },
  { id: 'work', label: 'Lookbook' },
  { id: 'team', label: 'Collective' },
  { id: 'contact', label: 'Studio' },
];

export const ConceptBPage: React.FC = () => {
  const { data, loading, error, openBooking, refreshData, activeTheme, setActiveSurface } = useSalon();

  const heroRef = useRef<HTMLDivElement | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [pageScrollPct, setPageScrollPct] = useState(0);
  const [activeNav, setActiveNav] = useState('about');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Split-screen service explorer state
  const [activeCategoryId, setActiveCategoryId] = useState<string>('');
  const [serviceQuery, setServiceQuery] = useState('');
  const [serviceViewMode, setServiceViewMode] = useState<'grid' | 'list'>('grid');
  const [detailService, setDetailService] = useState<SalonService | null>(null);

  // Portfolio & lightbox
  const [galleryCategory, setGalleryCategory] = useState('All');
  const [lightboxItem, setLightboxItem] = useState<PortfolioItem | null>(null);

  // Reviews
  const [reviewIdx, setReviewIdx] = useState(0);
  const [revName, setRevName] = useState('');
  const [revService, setRevService] = useState('');
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState('');
  const [revStatus, setRevStatus] = useState<string | null>(null);

  // Gift Card Studio
  const [giftAmount, setGiftAmount] = useState(150);
  const [giftTheme, setGiftTheme] = useState<'plum' | 'rose' | 'pearl'>('plum');
  const [giftRecipient, setGiftRecipient] = useState('');
  const [giftSender, setGiftSender] = useState('');
  const [giftMessage, setGiftMessage] = useState('Step into your creative beauty ritual.');
  const [giftNotice, setGiftNotice] = useState(false);

  // FAQ & Policies
  const [openFaqId, setOpenFaqId] = useState<string | null>('faq-1');
  const [policyModal, setPolicyModal] = useState<'privacy' | 'terms' | 'cancellation' | null>(null);

  // Contact form
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactMsg, setContactMsg] = useState('');
  const [contactFeedback, setContactFeedback] = useState<string | null>(null);

  useEffect(() => {
    setActiveSurface('concept-b');
    document.title = 'Aura Beauty House — Concept B | Futuristic 3D Salon Experience';
  }, [setActiveSurface]);

  useEffect(() => {
    if (data && data.categories.length > 0 && !activeCategoryId) {
      setActiveCategoryId(data.categories[0].id);
    }
  }, [data, activeCategoryId]);

  useEffect(() => {
    if (!heroRef.current) return;
    const trigger = ScrollTrigger.create({
      trigger: heroRef.current,
      start: 'top top',
      end: 'bottom top',
      scrub: true,
      onUpdate: (self) => setScrollProgress(self.progress),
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
      if (q) {
        return (
          srv.name.toLowerCase().includes(q) ||
          srv.description.toLowerCase().includes(q)
        );
      }
      return !activeCategoryId || srv.categoryId === activeCategoryId;
    });
  }, [data, activeCategoryId, serviceQuery]);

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
      <div className="min-h-screen bg-[#FBF8FD] dark:bg-[#0F0812] text-[#1E0F24] dark:text-[#FAF5FF] flex flex-col items-center justify-center p-6">
        <div className="font-aura-serif text-3xl tracking-wide mb-2">Aura Beauty House</div>
        <div className="text-xs text-[#6B3B7D] dark:text-[#E9D5FF]/70">Calibrating iridescent 3D universe...</div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-[#FBF8FD] dark:bg-[#0F0812] text-[#1E0F24] dark:text-[#FAF5FF] flex flex-col items-center justify-center p-6 text-center space-y-3">
        <h1 className="font-aura-serif text-2xl">Unable to load studio universe</h1>
        <p className="text-sm text-[#6B3B7D] dark:text-[#E9D5FF]/70">{error || 'Please refresh.'}</p>
        <button
          type="button"
          onClick={() => refreshData()}
          className="px-5 py-2 rounded-lg bg-[#EC4899] text-white text-sm"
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
      setRevStatus('Thank you—your review is now live in the studio feed.');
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
        conceptSource: 'concept-b',
      });
      setContactName('');
      setContactEmail('');
      setContactPhone('');
      setContactMsg('');
      setContactFeedback('Message delivered to our studio concierge.');
    } catch (err) {
      setContactFeedback(err instanceof Error ? err.message : 'Unable to send inquiry');
    }
  };

  return (
    <div className="min-h-screen bg-[#FBF8FD] dark:bg-[#0F0812] text-[#1E0F24] dark:text-[#FAF5FF] font-aura-body selection:bg-[#EC4899]/30 transition-colors duration-200">
      {/* Scroll progress bar */}
      <div
        className="fixed top-0 left-0 h-0.5 bg-gradient-to-r from-[#DDD6FE] via-[#F472B6] to-[#EC4899] z-50 transition-all duration-150"
        style={{ width: `${pageScrollPct}%` }}
        aria-hidden="true"
      />

      {/* Sticky 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-[#FBF8FD]/95 dark:bg-[#0F0812]/92 border-b border-[#D8B4FE]/40 dark:border-white/10 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#hero"
            className="font-aura-serif text-2xl font-semibold tracking-wide text-[#1E0F24] dark:text-[#FAF5FF] whitespace-nowrap shrink-0"
          >
            Aura · {settings.salonName.split(' ')[0]}
          </a>

          <nav
            className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#4B2358]/80 dark:text-[#E9D5FF]/75"
            aria-label="Primary navigation"
          >
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#1E0F24] dark:hover:text-[#FAF5FF] ${
                  activeNav === item.id
                    ? 'text-[#BE185D] dark:text-[#F9A8D4] underline underline-offset-8 decoration-[#EC4899]'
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
              onClick={() => openBooking({ conceptSource: 'concept-b' })}
              className="hidden sm:inline-flex items-center px-4 py-2 rounded-lg bg-[#EC4899] text-white text-xs font-medium hover:bg-[#DB2777] transition-colors whitespace-nowrap shrink-0"
            >
              Book Appointment
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle mobile menu"
              className="lg:hidden p-2 rounded-lg text-[#1E0F24] dark:text-[#FAF5FF] hover:bg-[#F3EAF8] dark:hover:bg-white/10"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#D8B4FE]/40 dark:border-white/10 bg-[#FBF8FD] dark:bg-[#140919] px-5 py-4 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-[#D8B4FE]/40 dark:border-white/10">
              <span className="text-xs font-medium text-[#4B2358] dark:text-[#E9D5FF]/75">Theme View Mode</span>
              <ThemeModeToggle surface="concept-b" compact />
            </div>
            <div className="grid grid-cols-2 gap-2">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2 rounded-lg text-sm font-medium text-[#1E0F24] dark:text-[#FAF5FF] hover:bg-[#F3EAF8] dark:hover:bg-white/10"
                >
                  {item.label}
                </a>
              ))}
              <a
                href="#offers"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg text-sm font-medium text-[#1E0F24] dark:text-[#FAF5FF] hover:bg-[#F3EAF8] dark:hover:bg-white/10"
              >
                Offers
              </a>
              <Link
                to="/concept-a"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg text-sm font-medium text-[#BE185D] dark:text-[#F9A8D4] hover:bg-[#F3EAF8] dark:hover:bg-white/10"
              >
                View Concept A
              </Link>
              <Link
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg text-sm font-medium text-[#6B3B7D] dark:text-[#C4B5FD] hover:bg-[#F3EAF8] dark:hover:bg-white/10"
              >
                Admin Portal
              </Link>
            </div>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                openBooking({ conceptSource: 'concept-b' });
              }}
              className="w-full py-2.5 rounded-lg bg-[#EC4899] text-white text-sm font-medium"
            >
              Book Appointment
            </button>
          </div>
        )}
      </header>

      {/* FUTURISTIC 3D UNIVERSE HERO */}
      <section
        id="hero"
        ref={heroRef}
        className="relative min-h-[90vh] w-full overflow-hidden bg-[#F5EFF9] dark:bg-[#120716] flex items-center transition-colors duration-200"
      >
        <div className="absolute inset-0">
          <CanvasErrorBoundary
            fallback={
              <div className="w-full h-full bg-gradient-to-br from-[#F3EAF8] via-[#FAF5FF] to-[#FCE7F3] dark:from-[#2B102E] dark:via-[#120716] dark:to-[#3B1230]" />
            }
          >
            <AuraCosmos3DCanvas scrollProgress={scrollProgress} themeMode={activeTheme} />
          </CanvasErrorBoundary>
        </div>

        <div
          className="absolute inset-0 pointer-events-none bg-gradient-to-r from-[#FBF8FD]/94 via-[#FBF8FD]/62 to-transparent dark:from-[#0F0812]/90 dark:via-[#0F0812]/45 dark:to-transparent"
          aria-hidden="true"
        />

        {/* Hero Theme View Mode Switcher */}
        <div className="absolute top-5 right-5 sm:right-8 z-20 hidden sm:flex items-center gap-2.5">
          <ThemeModeToggle surface="concept-b" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto w-full px-5 sm:px-8 py-20 pointer-events-none">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-7 space-y-6 pointer-events-auto">
              {settings.heroConceptB.announcement && (
                <p className="text-xs font-medium tracking-wider uppercase text-[#BE185D] dark:text-[#F9A8D4]">
                  {settings.heroConceptB.announcement}
                </p>
              )}

              <h1 className="font-aura-serif text-5xl sm:text-6xl lg:text-8xl font-semibold tracking-tight text-[#1E0F24] dark:text-[#FAF5FF] text-balance leading-[0.98]">
                {settings.heroConceptB.headline}
              </h1>

              <p className="text-base sm:text-lg text-[#4B2358]/85 dark:text-[#E9D5FF]/85 max-w-xl leading-relaxed">
                {settings.heroConceptB.subheadline}
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <button
                  type="button"
                  onClick={() => openBooking({ conceptSource: 'concept-b' })}
                  className="px-6 py-3 rounded-xl bg-[#EC4899] hover:bg-[#DB2777] text-white text-sm font-semibold transition-transform hover:-translate-y-0.5 shadow-lg shadow-[#EC4899]/25 whitespace-nowrap"
                >
                  Book an Appointment
                </button>
                <a
                  href="#services"
                  className="px-6 py-3 rounded-xl bg-white/90 dark:bg-[#1F0E26] border border-[#D8B4FE]/70 dark:border-white/20 text-[#1E0F24] dark:text-[#FAF5FF] text-sm font-medium hover:border-[#EC4899] dark:hover:border-[#F472B6] transition-colors whitespace-nowrap"
                >
                  Discover Your Style
                </a>
              </div>

              <div className="sm:hidden pt-1">
                <ThemeModeToggle surface="concept-b" compact />
              </div>
            </div>

            {/* Interactive Quick-Launch Category Cards */}
            <div className="lg:col-span-5 hidden lg:grid grid-cols-2 gap-3 pointer-events-auto pb-12">
              {data.categories.slice(0, 4).map((cat) => (
                <a
                  key={cat.id}
                  href="#services"
                  onClick={() => {
                    setActiveCategoryId(cat.id);
                    setServiceQuery('');
                  }}
                  className="group p-4 rounded-2xl bg-white/92 dark:bg-[#1A0B20]/90 border border-[#D8B4FE]/55 dark:border-white/15 hover:border-[#EC4899] dark:hover:border-[#F472B6] transition-all"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-aura-display font-semibold text-sm text-[#1E0F24] dark:text-[#FAF5FF]">
                      {cat.name}
                    </span>
                    <ArrowUpRight className="w-4 h-4 text-[#DB2777] dark:text-[#F472B6] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </div>
                  <p className="text-[11px] text-[#4B2358]/75 dark:text-[#E9D5FF]/65 mt-1.5 line-clamp-2">
                    {cat.description}
                  </p>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* EDITORIAL CATEGORY RIBBON */}
      <div className="border-y border-[#D8B4FE]/40 dark:border-white/10 bg-[#F3EAF8] dark:bg-[#180A1E] py-4 overflow-x-auto">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 flex items-center justify-between gap-8 text-xs font-aura-display tracking-wider uppercase text-[#4B2358] dark:text-[#E9D5FF]/80 min-w-max">
          {data.categories.map((cat) => (
            <a
              key={cat.id}
              href="#services"
              onClick={() => {
                setActiveCategoryId(cat.id);
                setServiceQuery('');
              }}
              className="hover:text-[#DB2777] dark:hover:text-[#F472B6] transition-colors whitespace-nowrap"
            >
              {cat.name}
            </a>
          ))}
        </div>
      </div>

      {/* ABOUT THE HOUSE (ASYMMETRIC EDITORIAL) */}
      <section id="about" className="py-20 sm:py-28 bg-[#FBF8FD] dark:bg-[#120716]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-5">
              <div className="h-full min-h-[380px] rounded-3xl overflow-hidden border border-[#D8B4FE]/50 dark:border-white/15">
                <SafeImage
                  src={settings.about.interiorImage}
                  alt="Salon Sanctuary Interior"
                  className="w-full h-full object-cover"
                  fallbackTone="plum"
                />
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
              <div className="text-xs font-aura-display tracking-widest uppercase text-[#BE185D] dark:text-[#F472B6]">
                01 · The Beauty Universe
              </div>
              <h2 className="font-aura-serif text-4xl sm:text-5xl font-semibold text-[#1E0F24] dark:text-[#FAF5FF] text-balance">
                Where expressive artistry meets restorative ritual.
              </h2>
              <p className="text-[#4B2358]/85 dark:text-[#E9D5FF]/80 leading-relaxed">{settings.about.story}</p>
              <p className="text-[#4B2358]/75 dark:text-[#E9D5FF]/75 leading-relaxed">{settings.about.experienceNote}</p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
                <div className="p-4 rounded-2xl bg-white dark:bg-[#1C0C22] border border-[#D8B4FE]/45 dark:border-white/10">
                  <div className="font-aura-display font-semibold text-sm text-[#BE185D] dark:text-[#F9A8D4]">Philosophy</div>
                  <p className="text-xs text-[#4B2358]/75 dark:text-[#E9D5FF]/70 mt-1.5 leading-relaxed">{settings.about.philosophy}</p>
                </div>
                <div className="p-4 rounded-2xl bg-white dark:bg-[#1C0C22] border border-[#D8B4FE]/45 dark:border-white/10">
                  <div className="font-aura-display font-semibold text-sm text-[#BE185D] dark:text-[#F9A8D4]">Hygiene &amp; Quality</div>
                  <p className="text-xs text-[#4B2358]/75 dark:text-[#E9D5FF]/70 mt-1.5 leading-relaxed">{settings.about.qualityNote}</p>
                </div>
                <div className="p-4 rounded-2xl bg-white dark:bg-[#1C0C22] border border-[#D8B4FE]/45 dark:border-white/10">
                  <div className="font-aura-display font-semibold text-sm text-[#BE185D] dark:text-[#F9A8D4]">Techniques</div>
                  <p className="text-xs text-[#4B2358]/75 dark:text-[#E9D5FF]/70 mt-1.5 leading-relaxed">{settings.about.techniquesNote}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {settings.about.stats.map((st) => (
              <div key={st.id} className="p-5 rounded-2xl bg-white dark:bg-[#1A0B20] border border-[#D8B4FE]/45 dark:border-white/10">
                <div className="font-aura-serif text-3xl sm:text-4xl font-semibold text-[#BE185D] dark:text-[#F9A8D4] tabular-nums">
                  {st.value}
                </div>
                <div className="text-xs text-[#4B2358]/80 dark:text-[#E9D5FF]/75 mt-1">{st.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SPLIT-SCREEN INTERACTIVE SERVICE EXPLORER */}
      <section id="services" className="py-20 sm:py-28 bg-[#F4ECF8] dark:bg-[#17091C] border-t border-[#D8B4FE]/40 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2">
              <div className="text-xs font-aura-display tracking-widest uppercase text-[#BE185D] dark:text-[#F472B6]">
                02 · Interactive Menu
              </div>
              <h2 className="font-aura-serif text-4xl sm:text-5xl font-semibold text-[#1E0F24] dark:text-[#FAF5FF]">
                Explore All {data.services.length} Services
              </h2>
              <p className="text-xs text-[#4B2358]/75 dark:text-[#E9D5FF]/70">
                Sample USD pricing · Every category, rate, and duration syncs live from the Admin Dashboard.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
              <div className="relative flex-1 lg:w-72">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B3B7D]/60 dark:text-[#E9D5FF]/50" />
                <input
                  type="text"
                  value={serviceQuery}
                  onChange={(e) => setServiceQuery(e.target.value)}
                  placeholder="Search across all 9 categories..."
                  aria-label="Search salon services"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-[#0F0812] border border-[#D8B4FE]/60 dark:border-white/15 text-sm text-[#1E0F24] dark:text-[#FAF5FF] placeholder:text-[#6B3B7D]/45 dark:placeholder:text-[#E9D5FF]/40 focus:outline-none focus:border-[#EC4899] dark:focus:border-[#F472B6]"
                />
              </div>
              <div
                role="group"
                aria-label="Catalog View Mode"
                className="inline-flex p-1 rounded-xl bg-white dark:bg-[#100614] border border-[#D8B4FE]/50 dark:border-white/10 shrink-0"
              >
                <button
                  type="button"
                  onClick={() => setServiceViewMode('grid')}
                  aria-pressed={serviceViewMode === 'grid'}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    serviceViewMode === 'grid'
                      ? 'bg-[#EC4899] text-white'
                      : 'text-[#4B2358] dark:text-[#E9D5FF]/75'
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
                      ? 'bg-[#EC4899] text-white'
                      : 'text-[#4B2358] dark:text-[#E9D5FF]/75'
                  }`}
                >
                  <List className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Menu List</span>
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Sticky Category Rail */}
            <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-2">
              {data.categories.map((cat, idx) => {
                const count = data.services.filter((s) => s.categoryId === cat.id).length;
                const active = !serviceQuery && activeCategoryId === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setServiceQuery('');
                      setActiveCategoryId(cat.id);
                    }}
                    className={`w-full text-left p-4 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                      active
                        ? 'bg-[#FCE7F3] dark:bg-[#2C1133] border-[#EC4899] dark:border-[#F472B6] text-[#1E0F24] dark:text-[#FAF5FF]'
                        : 'bg-white/90 dark:bg-[#120716]/70 border-[#D8B4FE]/45 dark:border-white/10 text-[#4B2358] dark:text-[#E9D5FF]/75 hover:border-[#EC4899]/60 dark:hover:border-white/30'
                    }`}
                  >
                    <div>
                      <div className="font-aura-display font-semibold text-sm">
                        0{idx + 1}. {cat.name}
                      </div>
                      <div className="text-[11px] opacity-70 mt-0.5 line-clamp-1">{cat.description}</div>
                    </div>
                    <span className="text-xs font-semibold tabular-nums px-2.5 py-1 rounded-md bg-[#F3EAF8] dark:bg-white/10 shrink-0">
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Right Service Matrix */}
            <div className="lg:col-span-8 space-y-4">
              {filteredServices.length === 0 ? (
                <div className="p-10 rounded-2xl bg-white dark:bg-[#120716] border border-[#D8B4FE]/45 dark:border-white/10 text-center text-sm text-[#4B2358] dark:text-[#E9D5FF]/70">
                  No matching services for &ldquo;{serviceQuery}&rdquo;.
                </div>
              ) : serviceViewMode === 'grid' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {filteredServices.map((srv) => {
                    const catName = data.categories.find((c) => c.id === srv.categoryId)?.name || '';
                    return (
                      <div
                        key={srv.id}
                        className="group p-5 rounded-2xl bg-white dark:bg-[#120716] border border-[#D8B4FE]/45 dark:border-white/10 hover:border-[#EC4899] dark:hover:border-[#F472B6]/70 transition-all flex flex-col justify-between gap-4"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="text-[11px] text-[#BE185D] dark:text-[#F9A8D4] font-medium">
                                {catName} · {srv.durationMinutes} min
                              </div>
                              <h3 className="font-aura-display font-semibold text-base text-[#1E0F24] dark:text-[#FAF5FF] mt-0.5">
                                {srv.name}
                              </h3>
                            </div>
                            <div className="text-right shrink-0">
                              <div className="text-lg font-semibold text-[#1E0F24] dark:text-[#FAF5FF] tabular-nums">
                                ${srv.priceUsd}
                              </div>
                              <div className="text-[10px] text-[#6B3B7D]/60 dark:text-[#E9D5FF]/50">Sample USD</div>
                            </div>
                          </div>
                          <p className="text-xs text-[#4B2358]/80 dark:text-[#E9D5FF]/70 mt-2 leading-relaxed">
                            {srv.description}
                          </p>
                        </div>

                        <div className="flex items-center justify-between pt-3 border-t border-[#D8B4FE]/30 dark:border-white/10 text-xs">
                          <button
                            type="button"
                            onClick={() => setDetailService(srv)}
                            className="text-[#6B3B7D] dark:text-[#DDD6FE] hover:text-[#1E0F24] dark:hover:text-white underline underline-offset-4"
                          >
                            Details
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              openBooking({
                                categoryId: srv.categoryId,
                                serviceId: srv.id,
                                conceptSource: 'concept-b',
                              })
                            }
                            className="px-4 py-1.5 rounded-lg bg-[#EC4899] hover:bg-[#DB2777] text-white font-medium whitespace-nowrap"
                          >
                            Book Now
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="bg-white dark:bg-[#120716] rounded-2xl border border-[#D8B4FE]/45 dark:border-white/10 divide-y divide-[#D8B4FE]/30 dark:divide-white/10 overflow-hidden">
                  {filteredServices.map((srv) => {
                    const catName = data.categories.find((c) => c.id === srv.categoryId)?.name || '';
                    return (
                      <div
                        key={srv.id}
                        className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#FAF5FF] dark:hover:bg-[#1B0C20] transition-colors"
                      >
                        <div className="space-y-0.5 max-w-xl">
                          <div className="text-[11px] text-[#BE185D] dark:text-[#F9A8D4] font-medium">
                            {catName} · {srv.durationMinutes} min
                          </div>
                          <h3 className="font-aura-display font-semibold text-sm text-[#1E0F24] dark:text-[#FAF5FF]">
                            {srv.name}
                          </h3>
                          <p className="text-xs text-[#4B2358]/75 dark:text-[#E9D5FF]/65">{srv.description}</p>
                        </div>
                        <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                          <div className="text-right">
                            <div className="text-base font-semibold tabular-nums text-[#1E0F24] dark:text-[#FAF5FF]">
                              ${srv.priceUsd}
                            </div>
                            <div className="text-[10px] text-[#6B3B7D]/60 dark:text-[#E9D5FF]/50">Sample USD</div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setDetailService(srv)}
                            className="text-xs text-[#6B3B7D] dark:text-[#DDD6FE] hover:underline whitespace-nowrap"
                          >
                            Details
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              openBooking({
                                categoryId: srv.categoryId,
                                serviceId: srv.id,
                                conceptSource: 'concept-b',
                              })
                            }
                            className="px-3.5 py-1.5 rounded-lg bg-[#EC4899] hover:bg-[#DB2777] text-white text-xs font-medium whitespace-nowrap"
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
          </div>
        </div>
      </section>

      {/* LOOKBOOK GALLERY & BEFORE/AFTER */}
      <section id="work" className="py-20 sm:py-28 bg-[#FBF8FD] dark:bg-[#0F0812] border-t border-[#D8B4FE]/40 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="text-xs font-aura-display tracking-widest uppercase text-[#BE185D] dark:text-[#F472B6]">
                03 · Visual Lookbook
              </div>
              <h2 className="font-aura-serif text-4xl sm:text-5xl font-semibold text-[#1E0F24] dark:text-[#FAF5FF] mt-1">
                Transformations &amp; Studio Craft
              </h2>
              <p className="text-xs text-[#4B2358]/70 dark:text-[#E9D5FF]/65 mt-1">
                Illustrative sample portfolio showcasing hair, nails, bridal artistry, barbering, and facial suites.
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
                      ? 'bg-[#EC4899] text-white'
                      : 'bg-white dark:bg-[#1D0C24] text-[#4B2358] dark:text-[#E9D5FF]/80 border border-[#D8B4FE]/50 dark:border-white/10 hover:border-[#EC4899]'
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
              variant="concept-b"
            />
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {filteredGallery.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightboxItem(item)}
                className="group text-left rounded-2xl bg-white dark:bg-[#1A0B20] border border-[#D8B4FE]/45 dark:border-white/10 overflow-hidden hover:border-[#EC4899] dark:hover:border-[#F472B6] transition-all"
              >
                <div className="aspect-[4/3] overflow-hidden">
                  <SafeImage
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    fallbackTone="plum"
                  />
                </div>
                <div className="p-4">
                  <div className="text-[11px] text-[#BE185D] dark:text-[#F9A8D4]">{item.category}</div>
                  <div className="font-aura-display font-semibold text-sm text-[#1E0F24] dark:text-[#FAF5FF] mt-0.5">
                    {item.title}
                  </div>
                  <p className="text-xs text-[#4B2358]/75 dark:text-[#E9D5FF]/65 mt-1 line-clamp-2">{item.caption}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* CREATIVE COLLECTIVE (TEAM) */}
      <section id="team" className="py-20 sm:py-28 bg-[#F4ECF8] dark:bg-[#16091B] border-t border-[#D8B4FE]/40 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-10">
          <div>
            <div className="text-xs font-aura-display tracking-widest uppercase text-[#BE185D] dark:text-[#F472B6]">
              04 · Creative Collective
            </div>
            <h2 className="font-aura-serif text-4xl sm:text-5xl font-semibold text-[#1E0F24] dark:text-[#FAF5FF] mt-1">
              The Artists Behind Aura
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {data.staff.map((member) => (
              <div
                key={member.id}
                className="rounded-2xl bg-white dark:bg-[#100614] border border-[#D8B4FE]/45 dark:border-white/10 overflow-hidden flex flex-col justify-between hover:border-[#EC4899] dark:hover:border-[#F472B6]/60 transition-colors"
              >
                <div>
                  <div className="aspect-square overflow-hidden">
                    <SafeImage
                      src={member.imageUrl}
                      alt={member.name}
                      className="w-full h-full object-cover"
                      fallbackTone="plum"
                    />
                  </div>
                  <div className="p-4 space-y-2">
                    <h3 className="font-aura-display font-semibold text-base text-[#1E0F24] dark:text-[#FAF5FF]">
                      {member.name}
                    </h3>
                    <div className="text-xs text-[#BE185D] dark:text-[#F9A8D4]">
                      {member.role} · {member.experienceYears} yrs
                    </div>
                    <p className="text-xs text-[#4B2358]/80 dark:text-[#E9D5FF]/70 leading-relaxed">{member.bio}</p>
                    <div className="text-[11px] text-[#6B3B7D]/80 dark:text-[#DDD6FE]/70">
                      {member.specialization}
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
                        conceptSource: 'concept-b',
                      })
                    }
                    className="w-full py-2 rounded-lg bg-[#FCE7F3] dark:bg-white/10 hover:bg-[#EC4899] text-[#BE185D] dark:text-white hover:text-white text-xs font-medium transition-colors"
                  >
                    Book With {member.name.split(' ')[0]}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* OFFERS, MEMBERSHIPS & GIFT STUDIO */}
      <section id="offers" className="py-20 sm:py-28 bg-[#FBF8FD] dark:bg-[#0F0812] border-t border-[#D8B4FE]/40 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-16">
          <div className="space-y-8">
            <div>
              <div className="text-xs font-aura-display tracking-widest uppercase text-[#BE185D] dark:text-[#F472B6]">
                05 · Ritual Packages
              </div>
              <h2 className="font-aura-serif text-4xl sm:text-5xl font-semibold text-[#1E0F24] dark:text-[#FAF5FF] mt-1">
                Exclusive Offers &amp; Bundles
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {data.offers.map((offer) => {
                const savings = Math.max(0, offer.regularPriceUsd - offer.priceUsd);
                return (
                  <div
                    key={offer.id}
                    className="p-5 rounded-2xl bg-white dark:bg-gradient-to-b dark:from-[#230E28] dark:to-[#150819] border border-[#D8B4FE]/50 dark:border-white/15 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2.5">
                      <div className="text-[11px] font-medium text-[#BE185D] dark:text-[#F9A8D4]">{offer.badge}</div>
                      <h3 className="font-aura-display font-semibold text-lg text-[#1E0F24] dark:text-[#FAF5FF]">
                        {offer.title}
                      </h3>
                      <p className="text-xs text-[#4B2358]/80 dark:text-[#E9D5FF]/75 leading-relaxed">{offer.description}</p>
                      <ul className="space-y-1 pt-1">
                        {offer.includedServices.map((inc) => (
                          <li key={inc} className="text-xs text-[#4B2358]/90 dark:text-[#E9D5FF]/85 flex items-center gap-1.5">
                            <Check className="w-3.5 h-3.5 text-[#EC4899] dark:text-[#F472B6] shrink-0" aria-hidden="true" />
                            <span>{inc}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-3 border-t border-[#D8B4FE]/35 dark:border-white/10 space-y-3">
                      <div className="flex items-baseline justify-between tabular-nums">
                        <div>
                          <span className="text-xl font-semibold text-[#1E0F24] dark:text-white">${offer.priceUsd}</span>
                          {savings > 0 && (
                            <span className="text-xs text-[#6B3B7D]/50 dark:text-white/40 line-through ml-2">
                              ${offer.regularPriceUsd}
                            </span>
                          )}
                        </div>
                        {savings > 0 && (
                          <span className="text-xs font-semibold text-[#BE185D] dark:text-[#F9A8D4]">Save ${savings}</span>
                        )}
                      </div>
                      <div className="text-[11px] text-[#6B3B7D]/70 dark:text-[#E9D5FF]/60">
                        {offer.durationMinutes} min · {offer.validityText}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          openBooking({
                            serviceId: offer.linkedServiceId,
                            conceptSource: 'concept-b',
                          })
                        }
                        className="w-full py-2 rounded-lg bg-[#EC4899] hover:bg-[#DB2777] text-white text-xs font-medium"
                      >
                        Reserve Offer
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pt-8 border-t border-[#D8B4FE]/40 dark:border-white/10">
            {settings.loyaltyDemoEnabled && (
              <div className="lg:col-span-6 space-y-4">
                <h3 className="font-aura-serif text-3xl font-semibold text-[#1E0F24] dark:text-[#FAF5FF]">
                  Membership Universe (Demo)
                </h3>
                <p className="text-xs text-[#4B2358]/70 dark:text-[#E9D5FF]/65">
                  Configurable monthly and annual memberships · Illustrative preview only.
                </p>
                <div className="space-y-3">
                  {data.memberships.map((tier) => (
                    <div
                      key={tier.id}
                      className="p-5 rounded-2xl bg-white dark:bg-[#190A1F] border border-[#D8B4FE]/45 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="text-xs text-[#BE185D] dark:text-[#F9A8D4]">
                          {tier.billingCycle} · {tier.pointsMultiplier}
                        </div>
                        <div className="font-aura-display font-semibold text-base text-[#1E0F24] dark:text-white">
                          {tier.name}
                        </div>
                        <ul className="text-xs text-[#4B2358]/80 dark:text-[#E9D5FF]/75 space-y-0.5">
                          {tier.benefits.map((b) => (
                            <li key={b}>• {b}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="sm:text-right shrink-0">
                        <div className="text-2xl font-semibold text-[#1E0F24] dark:text-white tabular-nums">
                          ${tier.priceUsd}
                        </div>
                        <div className="text-[11px] text-[#6B3B7D]/65 dark:text-[#E9D5FF]/55">Demo Preview</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {settings.giftCardDemoEnabled && (
              <div className="lg:col-span-6 space-y-4">
                <h3 className="font-aura-serif text-3xl font-semibold text-[#1E0F24] dark:text-[#FAF5FF]">
                  Bespoke Gift Cards
                </h3>
                <p className="text-xs text-[#4B2358]/70 dark:text-[#E9D5FF]/65">
                  Interactive card preview · Payment gateway not connected in demo mode.
                </p>

                <div
                  className={`p-6 rounded-2xl border transition-all ${
                    giftTheme === 'pearl'
                      ? 'bg-gradient-to-br from-[#FAF5FF] to-[#E9D5FF] text-[#1A0B20] border-[#D8B4FE]'
                      : giftTheme === 'rose'
                      ? 'bg-gradient-to-br from-[#6B184B] to-[#2B0C24] text-white border-[#F472B6]/40'
                      : 'bg-gradient-to-br from-[#2B1035] to-[#120716] text-[#FAF5FF] border-white/20'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-aura-serif text-xl font-semibold">Aura Beauty House</span>
                    <Gift className="w-5 h-5 opacity-80" aria-hidden="true" />
                  </div>
                  <div className="mt-6 flex items-baseline justify-between">
                    <div>
                      <div className="text-[11px] uppercase tracking-wider opacity-70">Digital E-Gift</div>
                      <div className="text-sm font-medium mt-0.5">
                        To: {giftRecipient || 'Your Recipient'}
                      </div>
                    </div>
                    <div className="font-aura-serif text-3xl font-semibold tabular-nums">
                      ${giftAmount}
                    </div>
                  </div>
                  <p className="text-xs opacity-80 mt-3 italic">&ldquo;{giftMessage}&rdquo;</p>
                  <div className="text-[11px] opacity-65 mt-3">
                    From: {giftSender || 'Sender'} · Interactive Demo Card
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
                            ? 'bg-[#EC4899] text-white border-[#EC4899]'
                            : 'bg-white dark:bg-[#190A1F] border-[#D8B4FE]/60 dark:border-white/15 text-[#1E0F24] dark:text-[#FAF5FF]'
                        }`}
                      >
                        ${amt}
                      </button>
                    ))}
                    <div className="flex gap-1.5 ml-auto">
                      {(['plum', 'rose', 'pearl'] as const).map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setGiftTheme(t)}
                          className={`px-2.5 py-1.5 rounded-lg border capitalize ${
                            giftTheme === t
                              ? 'border-[#EC4899] dark:border-[#F472B6] text-[#BE185D] dark:text-white font-semibold'
                              : 'border-[#D8B4FE]/50 dark:border-white/15 text-[#4B2358]/70 dark:text-white/65'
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
                    className="px-3 py-2 rounded-lg bg-white dark:bg-[#190A1F] border border-[#D8B4FE]/60 dark:border-white/15 text-[#1E0F24] dark:text-white"
                  />
                  <input
                    type="text"
                    value={giftSender}
                    onChange={(e) => setGiftSender(e.target.value)}
                    placeholder="Sender Name"
                    className="px-3 py-2 rounded-lg bg-white dark:bg-[#190A1F] border border-[#D8B4FE]/60 dark:border-white/15 text-[#1E0F24] dark:text-white"
                  />
                  <input
                    type="text"
                    value={giftMessage}
                    onChange={(e) => setGiftMessage(e.target.value)}
                    placeholder="Personal message"
                    className="sm:col-span-2 px-3 py-2 rounded-lg bg-white dark:bg-[#190A1F] border border-[#D8B4FE]/60 dark:border-white/15 text-[#1E0F24] dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => setGiftNotice(true)}
                    className="sm:col-span-2 py-2.5 rounded-lg bg-[#EC4899] hover:bg-[#DB2777] text-white font-medium"
                  >
                    Preview Gift Purchase (Demo)
                  </button>
                  {giftNotice && (
                    <div className="sm:col-span-2 p-3 rounded-lg bg-[#FCE7F3] dark:bg-[#250F2B] border border-[#EC4899]/40 dark:border-[#F472B6]/40 text-[#9D174D] dark:text-[#F9A8D4]">
                      Demo mode: Payment gateway integration enables live digital gift card issuance.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* FACILITIES & PRODUCTS */}
      <section className="py-20 bg-[#F4ECF8] dark:bg-[#150819] border-t border-[#D8B4FE]/40 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-14">
          <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="text-xs font-aura-display tracking-widest uppercase text-[#BE185D] dark:text-[#F472B6]">
                  06 · Sanctuary Comforts
                </div>
                <h2 className="font-aura-serif text-3xl sm:text-4xl font-semibold text-[#1E0F24] dark:text-[#FAF5FF] mt-1">
                  Confirmed Salon Facilities
                </h2>
              </div>
              <span className="text-xs text-[#6B3B7D]/70 dark:text-[#E9D5FF]/60">Managed in Admin</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {offeredFacilities.map((fac) => (
                <div key={fac.id} className="p-4 rounded-xl bg-white dark:bg-[#100614] border border-[#D8B4FE]/45 dark:border-white/10">
                  <div className="font-aura-display font-semibold text-sm text-[#1E0F24] dark:text-[#FAF5FF]">
                    {fac.name}
                  </div>
                  <p className="text-xs text-[#4B2358]/75 dark:text-[#E9D5FF]/70 mt-1">{fac.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-6 pt-6 border-t border-[#D8B4FE]/40 dark:border-white/10">
            <div>
              <h3 className="font-aura-serif text-3xl font-semibold text-[#1E0F24] dark:text-[#FAF5FF]">
                Studio Care &amp; Formulations
              </h3>
              <p className="text-xs text-[#6B3B7D]/70 dark:text-[#E9D5FF]/60 mt-1">
                Sample inventory managed in Admin · No unverified brand partnerships claimed.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {data.products.map((prod) => (
                <div key={prod.id} className="rounded-2xl bg-white dark:bg-[#100614] border border-[#D8B4FE]/45 dark:border-white/10 overflow-hidden">
                  <div className="aspect-[4/3] overflow-hidden">
                    <SafeImage
                      src={prod.imageUrl}
                      alt={prod.name}
                      className="w-full h-full object-cover"
                      fallbackTone="plum"
                    />
                  </div>
                  <div className="p-4">
                    <div className="text-[11px] text-[#BE185D] dark:text-[#F9A8D4]">
                      {prod.category} · {prod.brandLabel}
                    </div>
                    <div className="font-aura-display font-semibold text-sm text-[#1E0F24] dark:text-white mt-0.5">
                      {prod.name}
                    </div>
                    <p className="text-xs text-[#4B2358]/75 dark:text-[#E9D5FF]/70 mt-1">{prod.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* REVIEWS & FAQ */}
      <section id="reviews" className="py-20 sm:py-28 bg-[#FBF8FD] dark:bg-[#0F0812] border-t border-[#D8B4FE]/40 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-7 space-y-6">
              <div>
                <div className="text-xs font-aura-display tracking-widest uppercase text-[#BE185D] dark:text-[#F472B6]">
                  07 · Client Stories
                </div>
                <h2 className="font-aura-serif text-4xl font-semibold text-[#1E0F24] dark:text-[#FAF5FF] mt-1">
                  Guest Testimonials
                </h2>
                <p className="text-xs text-[#4B2358]/70 dark:text-[#E9D5FF]/65 mt-1">
                  Illustrative demo reviews plus live client review submission.
                </p>
              </div>

              {currentReview && (
                <div className="p-7 rounded-2xl bg-white dark:bg-[#190A1F] border border-[#D8B4FE]/50 dark:border-white/15 space-y-4">
                  <div className="flex items-center gap-1 text-[#EC4899] dark:text-[#F472B6]">
                    {Array.from({ length: currentReview.rating }).map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-current" aria-hidden="true" />
                    ))}
                  </div>
                  <p className="font-aura-serif text-2xl text-[#1E0F24] dark:text-[#FAF5FF] leading-snug">
                    &ldquo;{currentReview.comment}&rdquo;
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4B2358]/80 dark:text-[#E9D5FF]/70">
                    <span>
                      <strong className="text-[#1E0F24] dark:text-white">{currentReview.customerName}</strong> ·{' '}
                      {currentReview.serviceReceived}
                    </span>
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
                    className="p-2 rounded-lg border border-[#D8B4FE]/60 dark:border-white/15 hover:border-[#EC4899] dark:hover:border-[#F472B6]"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next review"
                    onClick={() => setReviewIdx((i) => (i + 1) % data.reviews.length)}
                    className="p-2 rounded-lg border border-[#D8B4FE]/60 dark:border-white/15 hover:border-[#EC4899] dark:hover:border-[#F472B6]"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
                <a
                  href={settings.googleReviewsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-[#BE185D] dark:text-[#F9A8D4] hover:underline"
                >
                  Google Reviews Link Placeholder
                </a>
              </div>
            </div>

            <form
              onSubmit={handleReviewSubmit}
              className="lg:col-span-5 p-6 rounded-2xl bg-white dark:bg-[#190A1F] border border-[#D8B4FE]/50 dark:border-white/15 space-y-3.5"
            >
              <h3 className="font-aura-display font-semibold text-base text-[#1E0F24] dark:text-white">
                Share Your Experience
              </h3>
              <input
                type="text"
                required
                value={revName}
                onChange={(e) => setRevName(e.target.value)}
                placeholder="Your Name"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF5FF] dark:bg-[#0F0812] border border-[#D8B4FE]/60 dark:border-white/15 text-sm text-[#1E0F24] dark:text-white"
              />
              <input
                type="text"
                required
                value={revService}
                onChange={(e) => setRevService(e.target.value)}
                placeholder="Service Received"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF5FF] dark:bg-[#0F0812] border border-[#D8B4FE]/60 dark:border-white/15 text-sm text-[#1E0F24] dark:text-white"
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
                          ? 'bg-[#EC4899] text-white border-[#EC4899]'
                          : 'bg-[#FAF5FF] dark:bg-[#0F0812] border-[#D8B4FE]/60 dark:border-white/15 text-[#1E0F24] dark:text-white'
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
                placeholder="Write a brief review..."
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF5FF] dark:bg-[#0F0812] border border-[#D8B4FE]/60 dark:border-white/15 text-sm text-[#1E0F24] dark:text-white"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-[#EC4899] hover:bg-[#DB2777] text-white text-sm font-medium"
              >
                Submit Review
              </button>
              {revStatus && <div className="text-xs text-[#BE185D] dark:text-[#F9A8D4]">{revStatus}</div>}
            </form>
          </div>

          <div className="space-y-6 pt-8 border-t border-[#D8B4FE]/40 dark:border-white/10">
            <h3 className="font-aura-serif text-3xl font-semibold text-[#1E0F24] dark:text-[#FAF5FF]">
              Frequently Asked Questions
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.faqs.map((faq) => {
                const open = openFaqId === faq.id;
                return (
                  <div
                    key={faq.id}
                    className="rounded-xl border border-[#D8B4FE]/45 dark:border-white/10 bg-white dark:bg-[#170A1D] overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqId(open ? null : faq.id)}
                      className="w-full px-5 py-4 flex items-center justify-between text-left gap-3 font-medium text-sm text-[#1E0F24] dark:text-[#FAF5FF]"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
                      />
                    </button>
                    {open && (
                      <div className="px-5 pb-4 text-xs text-[#4B2358]/80 dark:text-[#E9D5FF]/75 leading-relaxed">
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
      <section id="contact" className="py-20 sm:py-28 bg-[#F4ECF8] dark:bg-[#150819] border-t border-[#D8B4FE]/40 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-6 space-y-6">
            <div>
              <div className="text-xs font-aura-display tracking-widest uppercase text-[#BE185D] dark:text-[#F472B6]">
                08 · Visit &amp; Schedule
              </div>
              <h2 className="font-aura-serif text-4xl font-semibold text-[#1E0F24] dark:text-[#FAF5FF] mt-1">
                Studio Contact &amp; Hours
              </h2>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-[#100614] border border-[#D8B4FE]/45 dark:border-white/10 space-y-3 text-sm">
              <div className="font-aura-display font-semibold text-base text-[#1E0F24] dark:text-white">{settings.salonName}</div>
              <div className="flex items-start gap-2.5 text-[#4B2358]/85 dark:text-[#E9D5FF]/80">
                <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-[#EC4899] dark:text-[#F472B6]" aria-hidden="true" />
                <div>
                  <div>{settings.address}</div>
                  <div className="text-xs text-[#6B3B7D]/65 dark:text-[#E9D5FF]/55">{settings.cityCountry}</div>
                </div>
              </div>
              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href={`tel:${settings.phone}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#EC4899] text-white text-xs font-medium"
                >
                  <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Call Now</span>
                </a>
                <a
                  href={`https://wa.me/${settings.whatsapp.replace(/[^0-9]/g, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#D8B4FE]/70 dark:border-white/20 text-[#1E0F24] dark:text-white text-xs font-medium hover:border-[#EC4899] dark:hover:border-[#F472B6]"
                >
                  <span>WhatsApp Now</span>
                </a>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.address)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#D8B4FE]/70 dark:border-white/20 text-[#1E0F24] dark:text-white text-xs font-medium hover:border-[#EC4899] dark:hover:border-[#F472B6]"
                >
                  <span>Get Directions</span>
                </a>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-[#100614] border border-[#D8B4FE]/45 dark:border-white/10 space-y-2.5">
              <div className="flex items-center gap-2 font-semibold text-sm text-[#1E0F24] dark:text-white">
                <Clock className="w-4 h-4 text-[#EC4899] dark:text-[#F472B6]" aria-hidden="true" />
                <span>Business Hours</span>
              </div>
              <div className="divide-y divide-[#D8B4FE]/30 dark:divide-white/10 text-xs">
                {settings.businessHours.map((bh) => (
                  <div key={bh.day} className="py-2 flex items-center justify-between gap-2 tabular-nums">
                    <span className="font-medium text-[#1E0F24] dark:text-white">{bh.day}</span>
                    <span className="text-[#4B2358]/80 dark:text-[#E9D5FF]/75">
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
            <div className="rounded-2xl overflow-hidden border border-[#D8B4FE]/50 dark:border-white/15 h-64">
              <iframe
                title="Aura Salon Location Map"
                src={`https://maps.google.com/maps?q=${encodeURIComponent(settings.address)}&t=&z=13&ie=UTF8&iwloc=&output=embed`}
                className="w-full h-full border-0"
                loading="lazy"
              />
            </div>

            <form
              onSubmit={handleContactSubmit}
              className="p-6 rounded-2xl bg-white dark:bg-[#100614] border border-[#D8B4FE]/50 dark:border-white/15 space-y-3.5"
            >
              <h3 className="font-aura-display font-semibold text-base text-[#1E0F24] dark:text-white">
                Direct Studio Inquiry
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="Full Name"
                  className="px-3.5 py-2.5 rounded-lg bg-[#FAF5FF] dark:bg-[#1A0B20] border border-[#D8B4FE]/60 dark:border-white/15 text-sm text-[#1E0F24] dark:text-white"
                />
                <input
                  type="email"
                  required
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="Email Address"
                  className="px-3.5 py-2.5 rounded-lg bg-[#FAF5FF] dark:bg-[#1A0B20] border border-[#D8B4FE]/60 dark:border-white/15 text-sm text-[#1E0F24] dark:text-white"
                />
              </div>
              <input
                type="tel"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="Phone (Optional)"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF5FF] dark:bg-[#1A0B20] border border-[#D8B4FE]/60 dark:border-white/15 text-sm text-[#1E0F24] dark:text-white"
              />
              <textarea
                required
                rows={3}
                value={contactMsg}
                onChange={(e) => setContactMsg(e.target.value)}
                placeholder="Tell us about your desired appointment, event, or bridal date..."
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF5FF] dark:bg-[#1A0B20] border border-[#D8B4FE]/60 dark:border-white/15 text-sm text-[#1E0F24] dark:text-white"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-[#EC4899] hover:bg-[#DB2777] text-white text-sm font-medium"
              >
                Send Message
              </button>
              {contactFeedback && <div className="text-xs text-[#BE185D] dark:text-[#F9A8D4]">{contactFeedback}</div>}
            </form>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#1F0B27] dark:bg-[#09040B] text-[#FAF5FF] py-14 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 md:grid-cols-4 gap-8 text-xs">
          <div className="space-y-3">
            <div className="font-aura-serif text-2xl font-semibold">Aura · {settings.salonName}</div>
            <p className="text-[#E9D5FF]/65 leading-relaxed">{settings.tagline}</p>
            <div className="flex gap-3 pt-1 text-[#F9A8D4]">
              <a href={settings.instagram} target="_blank" rel="noreferrer" className="hover:underline">
                Instagram
              </a>
              <a href={settings.facebook} target="_blank" rel="noreferrer" className="hover:underline">
                Facebook
              </a>
              <a href={settings.tiktok} target="_blank" rel="noreferrer" className="hover:underline">
                TikTok
              </a>
            </div>
          </div>

          <div className="space-y-2">
            <div className="font-semibold text-sm">Explore</div>
            <div className="flex flex-col gap-1.5 text-[#E9D5FF]/70">
              <a href="#about" className="hover:text-white">Universe</a>
              <a href="#services" className="hover:text-white">Services</a>
              <a href="#work" className="hover:text-white">Lookbook</a>
              <a href="#team" className="hover:text-white">Collective</a>
              <Link to="/concept-a" className="text-[#F9A8D4] hover:underline">
                Explore Concept A · Luxe Studio
              </Link>
              <Link to="/admin" className="hover:text-white">
                Admin Dashboard
              </Link>
            </div>
          </div>

          <div className="space-y-2">
            <div className="font-semibold text-sm">Categories</div>
            <div className="flex flex-col gap-1.5 text-[#E9D5FF]/70">
              {data.categories.slice(0, 6).map((c) => (
                <a
                  key={c.id}
                  href="#services"
                  onClick={() => {
                    setActiveCategoryId(c.id);
                    setServiceQuery('');
                  }}
                  className="hover:text-white"
                >
                  {c.name}
                </a>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="font-semibold text-sm">Contact &amp; Legal</div>
            <div className="text-[#E9D5FF]/70 space-y-1">
              <div>{settings.phone}</div>
              <div>{settings.email}</div>
              <div>{settings.address}</div>
            </div>
            <div className="flex flex-wrap gap-3 pt-2 text-[#F9A8D4]">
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

        <div className="max-w-7xl mx-auto px-5 sm:px-8 mt-10 pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs text-[#E9D5FF]/55">
          <span>© {new Date().getFullYear()} {settings.salonName}. All rights reserved.</span>
          <span>Crafted by DigiNest</span>
        </div>
      </footer>

      {/* Mobile Sticky CTA (<= 15% vh) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#FBF8FD]/95 dark:bg-[#140819]/95 border-t border-[#D8B4FE]/40 dark:border-white/15 px-4 py-2.5 flex items-center justify-between gap-3">
        <div className="text-xs">
          <div className="font-semibold text-[#1E0F24] dark:text-white">Aura Booking</div>
          <div className="text-[#6B3B7D] dark:text-[#E9D5FF]/70">Real-time slots open</div>
        </div>
        <button
          type="button"
          onClick={() => openBooking({ conceptSource: 'concept-b' })}
          className="px-4 py-2 rounded-lg bg-[#EC4899] text-white text-xs font-medium whitespace-nowrap"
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
            className="max-w-3xl w-full bg-white dark:bg-[#190A1F] border border-[#D8B4FE]/50 dark:border-white/15 rounded-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/10]">
              <SafeImage
                src={lightboxItem.imageUrl}
                alt={lightboxItem.title}
                className="w-full h-full object-cover"
                fallbackTone="plum"
              />
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                className="absolute top-3 right-3 p-2 rounded-full bg-white dark:bg-black/70 text-[#1E0F24] dark:text-white"
                aria-label="Close image preview"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5">
              <div className="text-xs text-[#BE185D] dark:text-[#F9A8D4]">{lightboxItem.category}</div>
              <div className="text-lg font-semibold text-[#1E0F24] dark:text-white">{lightboxItem.title}</div>
              <p className="text-xs text-[#4B2358]/80 dark:text-[#E9D5FF]/75 mt-1">{lightboxItem.caption}</p>
            </div>
          </div>
        </div>
      )}

      {/* Policy Modal */}
      {policyModal && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          onClick={() => setPolicyModal(null)}
        >
          <div
            className="max-w-lg w-full bg-white dark:bg-[#190A1F] text-[#1E0F24] dark:text-[#FAF5FF] border border-[#D8B4FE]/50 dark:border-white/15 rounded-2xl p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-aura-serif text-2xl font-semibold capitalize">
                {policyModal} Policy
              </h3>
              <button type="button" onClick={() => setPolicyModal(null)} aria-label="Close policy">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-[#4B2358]/85 dark:text-[#E9D5FF]/80 leading-relaxed">{settings.policies[policyModal]}</p>
          </div>
        </div>
      )}

      <ServiceDetailModal
        service={detailService}
        variant="concept-b"
        onClose={() => setDetailService(null)}
        onSelectRelated={(srv) => setDetailService(srv)}
      />
      <BookingModal variant="concept-b" />
      <ConceptFloatingSwitcher current="concept-b" />
    </div>
  );
};
