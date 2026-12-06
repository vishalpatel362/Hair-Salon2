import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { salonApi } from '../lib/api';
import type { ConceptVariant, SalonPublicPayload } from '../types/salon';

export type ThemeMode = 'light' | 'dark';
export type ThemeSurface = 'hub' | 'concept-a' | 'concept-b';

export interface BookingPrefill {
  categoryId?: string;
  serviceId?: string;
  staffId?: string;
  conceptSource: ConceptVariant;
}

const DEFAULT_SURFACE_THEMES: Record<ThemeSurface, ThemeMode> = {
  hub: 'dark',
  'concept-a': 'light',
  'concept-b': 'dark',
};

const STORAGE_KEY = 'diginest_salon_theme_override';

interface SalonContextValue {
  data: SalonPublicPayload | null;
  loading: boolean;
  error: string | null;
  refreshData: () => Promise<void>;
  bookingOpen: boolean;
  bookingPrefill: BookingPrefill | null;
  openBooking: (prefill: BookingPrefill) => void;
  closeBooking: () => void;
  themeOverride: ThemeMode | null;
  activeSurface: ThemeSurface;
  setActiveSurface: (surface: ThemeSurface) => void;
  activeTheme: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
  resetThemeOverride: () => void;
}

const SalonContext = createContext<SalonContextValue | null>(null);

export const SalonProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<SalonPublicPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingPrefill, setBookingPrefill] = useState<BookingPrefill | null>(null);

  const [activeSurface, setActiveSurface] = useState<ThemeSurface>('hub');
  const [themeOverride, setThemeOverride] = useState<ThemeMode | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved === 'light' || saved === 'dark' ? saved : null;
    } catch {
      return null;
    }
  });

  const activeTheme: ThemeMode = themeOverride ?? DEFAULT_SURFACE_THEMES[activeSurface];

  useEffect(() => {
    document.documentElement.classList.toggle('dark', activeTheme === 'dark');
    document.documentElement.style.colorScheme = activeTheme;
  }, [activeTheme]);

  const setThemeMode = useCallback((mode: ThemeMode) => {
    setThemeOverride(mode);
    try {
      localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      // ignore storage failure
    }
  }, []);

  const resetThemeOverride = useCallback(() => {
    setThemeOverride(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore storage failure
    }
  }, []);

  const refreshData = useCallback(async () => {
    try {
      setError(null);
      const payload = await salonApi.getPublicData();
      setData(payload);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load salon catalog');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshData();
  }, [refreshData]);

  const openBooking = useCallback((prefill: BookingPrefill) => {
    setBookingPrefill(prefill);
    setBookingOpen(true);
  }, []);

  const closeBooking = useCallback(() => {
    setBookingOpen(false);
  }, []);

  return (
    <SalonContext.Provider
      value={{
        data,
        loading,
        error,
        refreshData,
        bookingOpen,
        bookingPrefill,
        openBooking,
        closeBooking,
        themeOverride,
        activeSurface,
        setActiveSurface,
        activeTheme,
        setThemeMode,
        resetThemeOverride,
      }}
    >
      {children}
    </SalonContext.Provider>
  );
};

export function useSalon() {
  const ctx = useContext(SalonContext);
  if (!ctx) {
    throw new Error('useSalon must be used inside SalonProvider');
  }
  return ctx;
}
