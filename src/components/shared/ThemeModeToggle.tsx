import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useSalon, type ThemeSurface } from '../../context/SalonContext';

interface ThemeModeToggleProps {
  surface: ThemeSurface;
  compact?: boolean;
}

export const ThemeModeToggle: React.FC<ThemeModeToggleProps> = ({ surface, compact = false }) => {
  const { activeTheme, setThemeMode } = useSalon();
  const isDark = activeTheme === 'dark';

  const lightLabel =
    surface === 'concept-a' ? 'Daylight Ivory' : surface === 'concept-b' ? 'Pearl Light' : 'Light View';
  const darkLabel =
    surface === 'concept-a' ? 'Evening Gold' : surface === 'concept-b' ? 'Plum Cosmos' : 'Dark View';

  const wrapperCls =
    surface === 'concept-b'
      ? isDark
        ? 'bg-[#180A1F]/90 border-white/15 text-[#FAF5FF]'
        : 'bg-[#F3EAF8]/95 border-[#D8B4FE]/60 text-[#1F0E26]'
      : isDark
      ? 'bg-[#1D1916]/95 border-white/15 text-[#FAF8F5]'
      : 'bg-[#EFEAE2]/95 border-stone-300/80 text-stone-900';

  const activeBtnCls =
    surface === 'concept-b'
      ? 'bg-[#EC4899] text-white shadow-sm'
      : isDark
      ? 'bg-[#C9A86A] text-[#14110F] shadow-sm'
      : 'bg-stone-900 text-[#FAF8F5] shadow-sm';

  const inactiveBtnCls =
    surface === 'concept-b'
      ? isDark
        ? 'text-[#E9D5FF]/75 hover:text-white'
        : 'text-[#4B2358]/75 hover:text-[#1F0E26]'
      : isDark
      ? 'text-stone-300 hover:text-white'
      : 'text-stone-600 hover:text-stone-900';

  return (
    <div
      role="group"
      aria-label="Theme View Mode"
      className={`inline-flex items-center gap-1 p-1 rounded-xl border backdrop-blur-sm ${wrapperCls}`}
    >
      <button
        type="button"
        onClick={() => setThemeMode('light')}
        aria-pressed={!isDark}
        className={`inline-flex items-center gap-1.5 ${
          compact ? 'px-2.5 py-1.5 text-[11px]' : 'px-3 py-1.5 text-xs'
        } rounded-lg font-medium transition-colors whitespace-nowrap shrink-0 ${
          !isDark ? activeBtnCls : inactiveBtnCls
        }`}
      >
        <Sun className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{compact ? 'Light' : lightLabel}</span>
      </button>
      <button
        type="button"
        onClick={() => setThemeMode('dark')}
        aria-pressed={isDark}
        className={`inline-flex items-center gap-1.5 ${
          compact ? 'px-2.5 py-1.5 text-[11px]' : 'px-3 py-1.5 text-xs'
        } rounded-lg font-medium transition-colors whitespace-nowrap shrink-0 ${
          isDark ? activeBtnCls : inactiveBtnCls
        }`}
      >
        <Moon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{compact ? 'Dark' : darkLabel}</span>
      </button>
    </div>
  );
};
