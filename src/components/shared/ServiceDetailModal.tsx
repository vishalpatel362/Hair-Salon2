import React from 'react';
import { Clock, X } from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import type { ConceptVariant, SalonService } from '../../types/salon';
import { SafeImage } from './SafeImage';

interface ServiceDetailModalProps {
  service: SalonService | null;
  variant: ConceptVariant;
  onClose: () => void;
  onSelectRelated: (srv: SalonService) => void;
}

export const ServiceDetailModal: React.FC<ServiceDetailModalProps> = ({
  service,
  variant,
  onClose,
  onSelectRelated,
}) => {
  const { data, openBooking, activeTheme } = useSalon();
  if (!service || !data) return null;

  const isPlum = variant === 'concept-b';
  const isDark = activeTheme === 'dark';

  const category = data.categories.find((c) => c.id === service.categoryId);
  const availableStaff = data.staff.filter(
    (st) => st.categoryIds.includes(service.categoryId) || service.staffIds.includes(st.id),
  );
  const related = data.services
    .filter((s) => s.categoryId === service.categoryId && s.id !== service.id)
    .slice(0, 3);

  const shellCls = isPlum
    ? isDark
      ? 'bg-[#190B1E] text-[#FAF5FF] border border-white/15'
      : 'bg-white text-[#1E0F24] border border-[#D8B4FE]/60'
    : isDark
    ? 'bg-[#1B1815] text-[#FAF8F5] border border-white/15'
    : 'bg-white text-stone-900 border border-stone-200';

  const accentTextCls = isPlum
    ? isDark
      ? 'text-[#F9A8D4]'
      : 'text-[#BE185D]'
    : isDark
    ? 'text-[#D4B47C]'
    : 'text-[#8C6D3F]';

  const mutedTextCls = isPlum
    ? isDark
      ? 'text-[#E9D5FF]/80'
      : 'text-[#4B2358]/80'
    : isDark
    ? 'text-stone-300'
    : 'text-stone-600';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65"
      role="dialog"
      aria-modal="true"
      aria-label={service.name}
    >
      <div className={`relative w-full max-w-2xl rounded-2xl overflow-hidden shadow-2xl ${shellCls}`}>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close service details"
          className={`absolute top-4 right-4 z-10 p-2 rounded-full ${
            isDark ? 'bg-black/70 text-white hover:bg-black/90' : 'bg-white/95 text-stone-900 hover:bg-white'
          }`}
        >
          <X className="w-5 h-5" />
        </button>

        <div className="aspect-[16/8] w-full overflow-hidden">
          <SafeImage
            src={service.imageUrl}
            alt={service.name}
            className="w-full h-full object-cover"
            fallbackTone={isPlum ? 'plum' : 'ivory'}
          />
        </div>

        <div className="p-6 space-y-5 max-h-[60vh] overflow-y-auto">
          <div>
            <div className={`text-xs font-medium ${accentTextCls}`}>
              {category?.name} · Sample USD Pricing
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-2 mt-1">
              <h3 className={`text-2xl font-semibold ${isPlum ? 'font-aura-serif' : 'font-luxe-serif'}`}>
                {service.name}
              </h3>
              <div className="flex items-center gap-3 tabular-nums">
                <span className="text-xl font-semibold">${service.priceUsd}</span>
                <span className={`text-xs flex items-center gap-1 ${mutedTextCls}`}>
                  <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                  {service.durationMinutes} min
                </span>
              </div>
            </div>
            <p className={`text-sm mt-3 leading-relaxed ${mutedTextCls}`}>
              {service.description}
            </p>
          </div>

          {availableStaff.length > 0 && (
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider opacity-70 mb-2">
                Available Specialists
              </div>
              <div className="flex flex-wrap gap-2">
                {availableStaff.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => {
                      onClose();
                      openBooking({
                        categoryId: service.categoryId,
                        serviceId: service.id,
                        staffId: st.id,
                        conceptSource: variant,
                      });
                    }}
                    className={`text-xs px-3 py-1.5 rounded-lg border transition-colors ${
                      isPlum
                        ? isDark
                          ? 'border-white/15 hover:border-[#F472B6] text-[#FAF5FF]'
                          : 'border-[#D8B4FE]/60 hover:border-[#EC4899] text-[#1E0F24]'
                        : isDark
                        ? 'border-white/15 hover:border-[#D4B47C] text-[#FAF8F5]'
                        : 'border-stone-200 hover:border-stone-900 text-stone-800'
                    }`}
                  >
                    {st.name} · {st.role}
                  </button>
                ))}
              </div>
            </div>
          )}

          {related.length > 0 && (
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider opacity-70 mb-2">
                Related Treatments
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {related.map((rel) => (
                  <button
                    key={rel.id}
                    type="button"
                    onClick={() => onSelectRelated(rel)}
                    className={`text-left p-3 rounded-xl border text-xs transition-colors ${
                      isPlum
                        ? isDark
                          ? 'border-white/10 bg-[#23102B] hover:border-[#F472B6]/60'
                          : 'border-[#D8B4FE]/50 bg-[#FAF5FF] hover:border-[#EC4899]'
                        : isDark
                        ? 'border-white/10 bg-[#24201C] hover:border-[#D4B47C]'
                        : 'border-stone-200 bg-[#FAF8F5] hover:border-stone-400'
                    }`}
                  >
                    <div className="font-semibold truncate">{rel.name}</div>
                    <div className="opacity-70 mt-1 tabular-nums">
                      ${rel.priceUsd} · {rel.durationMinutes} min
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={() => {
                onClose();
                openBooking({
                  categoryId: service.categoryId,
                  serviceId: service.id,
                  conceptSource: variant,
                });
              }}
              className={`px-6 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isPlum
                  ? 'bg-[#EC4899] hover:bg-[#DB2777] text-white'
                  : isDark
                  ? 'bg-[#C9A86A] hover:bg-[#D4B47C] text-[#14110F]'
                  : 'bg-stone-900 hover:bg-stone-800 text-white'
              }`}
            >
              Book {service.name}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
