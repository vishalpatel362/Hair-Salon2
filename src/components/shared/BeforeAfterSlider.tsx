import React, { useState } from 'react';
import { MoveHorizontal } from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import type { ConceptVariant } from '../../types/salon';
import { SafeImage } from './SafeImage';

interface BeforeAfterSliderProps {
  beforeSrc: string;
  afterSrc: string;
  title: string;
  variant: ConceptVariant;
}

export const BeforeAfterSlider: React.FC<BeforeAfterSliderProps> = ({
  beforeSrc,
  afterSrc,
  title,
  variant,
}) => {
  const { activeTheme } = useSalon();
  const [position, setPosition] = useState(54);
  const isPlum = variant === 'concept-b';
  const isDark = activeTheme === 'dark';

  return (
    <div
      className={`relative overflow-hidden rounded-2xl select-none transition-colors ${
        isPlum
          ? isDark
            ? 'border border-white/15 bg-[#1B0C20]'
            : 'border border-[#D8B4FE]/60 bg-[#FAF5FF]'
          : isDark
          ? 'border border-white/15 bg-[#1A1613]'
          : 'border border-stone-200 bg-[#F3EFEA]'
      }`}
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden">
        <SafeImage
          src={afterSrc}
          alt={`${title} — After styling`}
          className="absolute inset-0 w-full h-full object-cover"
          fallbackTone={isPlum ? 'plum' : 'ivory'}
        />

        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          <SafeImage
            src={beforeSrc}
            alt={`${title} — Studio preparation`}
            className="w-full h-full object-cover grayscale-[25%] contrast-95 brightness-95"
            fallbackTone={isPlum ? 'plum' : 'ivory'}
          />
        </div>

        {/* Labels */}
        <span
          className={`absolute top-4 left-4 z-10 px-3 py-1 text-xs font-medium rounded-md ${
            isDark
              ? 'bg-[#130D14]/90 text-[#FAF5FF] border border-white/15'
              : 'bg-white/95 text-stone-900 border border-stone-200'
          }`}
        >
          Before · Sample View
        </span>
        <span
          className={`absolute top-4 right-4 z-10 px-3 py-1 text-xs font-medium rounded-md ${
            isPlum ? 'bg-[#EC4899]/95 text-white' : 'bg-stone-900/90 text-[#FAF8F5]'
          }`}
        >
          After · Sample Transformation
        </span>

        {/* Divider line & handle */}
        <div
          className="absolute top-0 bottom-0 z-10 w-0.5 bg-white/90 pointer-events-none"
          style={{ left: `${position}%` }}
        >
          <div
            className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-10 h-10 rounded-full flex items-center justify-center shadow-lg ${
              isPlum
                ? 'bg-[#F472B6] text-[#140718] border-2 border-white'
                : 'bg-white text-stone-900 border border-stone-300'
            }`}
          >
            <MoveHorizontal className="w-4 h-4" aria-hidden="true" />
          </div>
        </div>

        {/* Accessible range input covering container */}
        <input
          type="range"
          min={5}
          max={95}
          value={position}
          aria-label={`Compare before and after for ${title}`}
          onChange={(e) => setPosition(Number(e.target.value))}
          className="absolute inset-0 z-20 w-full h-full opacity-0 cursor-ew-resize"
        />
      </div>

      <div
        className={`flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 text-xs ${
          isPlum
            ? isDark
              ? 'text-[#E9D5FF]/80 border-t border-white/10'
              : 'text-[#4B2358] border-t border-[#D8B4FE]/40 bg-white'
            : isDark
            ? 'text-stone-300 border-t border-white/10 bg-[#1B1815]'
            : 'text-stone-600 border-t border-stone-200 bg-white'
        }`}
      >
        <span className="font-medium">{title}</span>
        <span>Drag slider or use arrow keys to compare · Illustrative demo photography</span>
      </div>
    </div>
  );
};
