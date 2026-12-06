import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Layers, ShieldCheck, ChevronUp, ChevronDown } from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import type { ConceptVariant } from '../../types/salon';
import { ThemeModeToggle } from './ThemeModeToggle';

interface ConceptFloatingSwitcherProps {
  current: ConceptVariant;
}

export const ConceptFloatingSwitcher: React.FC<ConceptFloatingSwitcherProps> = ({ current }) => {
  const { activeTheme } = useSalon();
  const [expanded, setExpanded] = useState(false);
  const isPlum = current === 'concept-b';
  const isDark = activeTheme === 'dark';

  const panelCls = isPlum
    ? isDark
      ? 'bg-[#17091D] border-white/15 text-[#FAF5FF]'
      : 'bg-white border-[#D8B4FE]/60 text-[#1F0E26]'
    : isDark
    ? 'bg-[#1C1815] border-white/15 text-[#FAF8F5]'
    : 'bg-white border-stone-200 text-stone-900';

  const inactiveHoverCls = isPlum
    ? isDark
      ? 'hover:bg-white/10'
      : 'hover:bg-[#F3EAF8]'
    : isDark
    ? 'hover:bg-white/10'
    : 'hover:bg-stone-100';

  return (
    <div className="fixed bottom-4 left-4 z-40 hidden md:block">
      {expanded ? (
        <div className={`p-3 rounded-xl shadow-xl border text-xs space-y-2.5 w-60 ${panelCls}`}>
          <div className="flex items-center justify-between font-semibold">
            <span>DigiNest Sample Switcher</span>
            <button
              type="button"
              onClick={() => setExpanded(false)}
              aria-label="Collapse concept switcher"
              className="p-1 opacity-70 hover:opacity-100"
            >
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className={`pt-1 pb-2 border-b ${isDark ? 'border-white/10' : 'border-stone-200'}`}>
            <div className="text-[11px] opacity-70 mb-1.5">Theme View Mode</div>
            <ThemeModeToggle surface={current} compact />
          </div>

          <div className="flex flex-col gap-1.5">
            <Link
              to="/concept-a"
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                current === 'concept-a'
                  ? isDark
                    ? 'bg-[#C9A86A] text-[#14110F] font-semibold'
                    : 'bg-stone-900 text-white font-medium'
                  : inactiveHoverCls
              }`}
            >
              Concept A · Luxe Studio
            </Link>
            <Link
              to="/concept-b"
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                current === 'concept-b' ? 'bg-[#EC4899] text-white font-medium' : inactiveHoverCls
              }`}
            >
              Concept B · Aura Cosmos
            </Link>
            <Link to="/" className={`px-3 py-1.5 rounded-lg transition-colors ${inactiveHoverCls}`}>
              Showcase Hub
            </Link>
            <Link
              to="/admin"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors border-t mt-1 pt-2 ${
                isDark ? 'border-white/10 hover:bg-white/10' : 'border-stone-200 hover:bg-stone-100'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Admin Dashboard</span>
            </Link>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setExpanded(true)}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl shadow-lg border text-xs font-medium transition-colors ${panelCls}`}
        >
          <Layers className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Switch Sample / Theme</span>
          <ChevronUp className="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
        </button>
      )}
    </div>
  );
};
