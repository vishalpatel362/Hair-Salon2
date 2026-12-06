import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Layers, ShieldCheck, Sparkles } from 'lucide-react';
import { useSalon } from '../context/SalonContext';
import { IMG_BRIDAL, IMG_INTERIOR } from '../data/seedSalonData';
import { SafeImage } from '../components/shared/SafeImage';
import { ThemeModeToggle } from '../components/shared/ThemeModeToggle';

export const ShowcaseHubPage: React.FC = () => {
  const { data, activeTheme, setActiveSurface } = useSalon();
  const isDark = activeTheme === 'dark';

  useEffect(() => {
    setActiveSurface('hub');
    document.title = 'DigiNest 3D Salon Showcase — Luxe Studio & Aura Beauty House';
  }, [setActiveSurface]);

  const serviceCount = data?.services.length ?? 108;
  const categoryCount = data?.categories.length ?? 9;

  return (
    <div
      className={`min-h-screen font-luxe-sans transition-colors duration-200 ${
        isDark ? 'bg-[#111010] text-[#FAF8F5]' : 'bg-[#FAF8F5] text-stone-900'
      }`}
    >
      {/* 3-Zone Top Bar */}
      <header
        className={`border-b sticky top-0 z-40 transition-colors duration-200 ${
          isDark ? 'border-white/10 bg-[#111010]/95' : 'border-stone-200/80 bg-[#FAF8F5]/95'
        }`}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          <Link
            to="/"
            className={`font-luxe-serif text-2xl font-semibold tracking-tight whitespace-nowrap shrink-0 ${
              isDark ? 'text-white' : 'text-stone-900'
            }`}
          >
            DigiNest Salon Showcase
          </Link>

          <nav
            className={`hidden md:flex items-center gap-7 text-sm font-medium ${
              isDark ? 'text-stone-300' : 'text-stone-600'
            }`}
          >
            <Link
              to="/concept-a"
              className={`transition-colors whitespace-nowrap ${isDark ? 'hover:text-white' : 'hover:text-stone-900'}`}
            >
              Concept A
            </Link>
            <Link
              to="/concept-b"
              className={`transition-colors whitespace-nowrap ${isDark ? 'hover:text-white' : 'hover:text-stone-900'}`}
            >
              Concept B
            </Link>
            <a
              href="#parity"
              className={`transition-colors whitespace-nowrap ${isDark ? 'hover:text-white' : 'hover:text-stone-900'}`}
            >
              Shared Platform
            </a>
          </nav>

          <Link
            to="/admin"
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              isDark
                ? 'bg-white text-stone-900 hover:bg-stone-200'
                : 'bg-stone-900 text-white hover:bg-stone-800'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Admin Portal</span>
          </Link>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-5 sm:px-8 py-14 sm:py-20 space-y-16">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-3xl space-y-4">
            <div
              className={`text-xs font-medium tracking-wider uppercase ${
                isDark ? 'text-[#D4B47C]' : 'text-[#8C6D3F]'
              }`}
            >
              International Salon Presentation · USA · Canada · UK · Australia
            </div>
            <h1
              className={`font-luxe-serif text-4xl sm:text-6xl font-medium tracking-tight text-balance leading-[1.06] ${
                isDark ? 'text-white' : 'text-stone-900'
              }`}
            >
              Two Distinct 3D Salon Worlds. One Unified Booking Engine.
            </h1>
            <p className={`text-base leading-relaxed max-w-2xl ${isDark ? 'text-stone-300' : 'text-stone-600'}`}>
              Preview both bespoke interactive 3D salon designs below. Each concept delivers the complete {categoryCount}-category service catalog ({serviceCount} treatments), real-time appointment booking, portfolio lookbook, and shared Admin management.
            </p>
          </div>

          <div className="shrink-0 flex flex-col items-start lg:items-end gap-1.5">
            <span className={`text-[11px] font-medium ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>
              Customer Theme View Mode
            </span>
            <ThemeModeToggle surface="hub" />
          </div>
        </div>

        {/* Dual Concept Showcase Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Concept A Card */}
          <div className="rounded-3xl overflow-hidden bg-[#FAF8F5] text-stone-900 border border-stone-300 flex flex-col justify-between shadow-xl">
            <div>
              <div className="aspect-[16/9] overflow-hidden relative bg-[#EFE9DF]">
                <SafeImage
                  src={IMG_INTERIOR}
                  alt="Concept A — Luxe Studio Architectural Salon"
                  className="w-full h-full object-cover"
                  loading="eager"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#FAF8F5] via-transparent to-transparent" />
                <div className="absolute top-4 left-4 px-3 py-1 rounded-md bg-white/95 text-stone-900 text-xs font-semibold border border-stone-200">
                  Variant A · /concept-a
                </div>
              </div>
              <div className="p-7 space-y-3">
                <div className="text-xs font-medium uppercase tracking-wider text-[#8C6D3F]">
                  Apple-Inspired Immersive Luxury
                </div>
                <h2 className="font-luxe-serif text-3xl font-semibold text-stone-900">
                  Concept A: Luxe Studio
                </h2>
                <p className="text-sm text-stone-600 leading-relaxed">
                  Warm ivory daylight or candlelit evening obsidian. Features a full-screen 3D architectural salon interior with illuminated arch mirrors, bouclé styling chairs, scroll-driven camera choreography, and serene editorial spacing.
                </p>
              </div>
            </div>
            <div className="px-7 pb-7 pt-2 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-stone-500">Three.js Salon Interior + Light &amp; Dark Views</span>
              <Link
                to="/concept-a"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-stone-900 text-white text-sm font-medium hover:bg-stone-800 transition-colors whitespace-nowrap"
              >
                <span>Launch Concept A</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Concept B Card */}
          <div className="rounded-3xl overflow-hidden bg-[#17091D] text-[#FAF5FF] border border-white/15 flex flex-col justify-between shadow-xl">
            <div>
              <div className="aspect-[16/9] overflow-hidden relative bg-[#240D29]">
                <SafeImage
                  src={IMG_BRIDAL}
                  alt="Concept B — Aura Beauty House"
                  className="w-full h-full object-cover"
                  fallbackTone="plum"
                  loading="eager"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#17091D] via-[#17091D]/30 to-transparent" />
                <div className="absolute top-4 left-4 px-3 py-1 rounded-md bg-[#EC4899] text-white text-xs font-semibold">
                  Variant B · /concept-b
                </div>
              </div>
              <div className="p-7 space-y-3">
                <div className="text-xs font-aura-display font-medium uppercase tracking-wider text-[#F9A8D4]">
                  Futuristic Creative 3D Universe
                </div>
                <h2 className="font-aura-serif text-3xl font-semibold text-white">
                  Concept B: Aura Beauty House
                </h2>
                <p className="text-sm text-[#E9D5FF]/80 leading-relaxed">
                  Deep plum cosmos or luminous pearl quartz atelier. Features an iridescent liquid-glass 3D torus sculpture with custom vertex ripple shader, orbiting beauty artifacts, pearl constellation, and split-screen explorer.
                </p>
              </div>
            </div>
            <div className="px-7 pb-7 pt-2 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-[#E9D5FF]/60">Custom GLSL Iridescent Sculpture + Theme Switcher</span>
              <Link
                to="/concept-b"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#EC4899] text-white text-sm font-medium hover:bg-[#DB2777] transition-colors whitespace-nowrap"
              >
                <span>Launch Concept B</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>

        {/* Shared Platform Highlights */}
        <section
          id="parity"
          className={`grid grid-cols-1 md:grid-cols-3 gap-6 pt-8 border-t ${
            isDark ? 'border-white/10' : 'border-stone-200'
          }`}
        >
          <div
            className={`p-6 rounded-2xl border space-y-2 ${
              isDark ? 'bg-[#181617] border-white/10' : 'bg-white border-stone-200'
            }`}
          >
            <Layers className={`w-5 h-5 ${isDark ? 'text-[#D4B47C]' : 'text-[#8C6D3F]'}`} aria-hidden="true" />
            <h3 className={`font-semibold text-base ${isDark ? 'text-white' : 'text-stone-900'}`}>
              Identical Service &amp; Booking Depth
            </h3>
            <p className={`text-xs leading-relaxed ${isDark ? 'text-stone-400' : 'text-stone-600'}`}>
              Both concepts share all 9 service categories, 108 configurable services, 8-step online booking with live slot collision prevention, and customer rescheduling.
            </p>
          </div>
          <div
            className={`p-6 rounded-2xl border space-y-2 ${
              isDark ? 'bg-[#181617] border-white/10' : 'bg-white border-stone-200'
            }`}
          >
            <Sparkles className="w-5 h-5 text-[#EC4899]" aria-hidden="true" />
            <h3 className={`font-semibold text-base ${isDark ? 'text-white' : 'text-stone-900'}`}>
              Daylight &amp; Evening Theme View Modes
            </h3>
            <p className={`text-xs leading-relaxed ${isDark ? 'text-stone-400' : 'text-stone-600'}`}>
              Customers can switch between Light and Dark theme views on every concept—live-adapting the 3D WebGL lighting, cards, and booking modals without interruption.
            </p>
          </div>
          <div
            className={`p-6 rounded-2xl border space-y-2 ${
              isDark ? 'bg-[#181617] border-white/10' : 'bg-white border-stone-200'
            }`}
          >
            <ShieldCheck className="w-5 h-5 text-emerald-500" aria-hidden="true" />
            <h3 className={`font-semibold text-base ${isDark ? 'text-white' : 'text-stone-900'}`}>
              Live Persistent Admin Portal
            </h3>
            <p className={`text-xs leading-relaxed ${isDark ? 'text-stone-400' : 'text-stone-600'}`}>
              Updates to pricing, business hours, staff, offers, or bookings in the protected Admin Dashboard immediately reflect across both Concept A and Concept B.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
};
