import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Search,
  UserCheck,
  X,
} from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import { salonApi } from '../../lib/api';
import type { AvailabilityResponse, BookingRecord, ConceptVariant } from '../../types/salon';

interface BookingModalProps {
  variant: ConceptVariant;
}

const STEPS = [
  'Category',
  'Service',
  'Specialist',
  'Date',
  'Time Slot',
  'Your Details',
  'Summary',
  'Confirmed',
];

export const BookingModal: React.FC<BookingModalProps> = ({ variant }) => {
  const { data, bookingOpen, bookingPrefill, closeBooking, activeTheme } = useSalon();
  const isPlum = variant === 'concept-b';
  const isDark = activeTheme === 'dark';

  const [tab, setTab] = useState<'book' | 'manage'>('book');
  const [step, setStep] = useState(0);

  // Booking selection state
  const [categoryId, setCategoryId] = useState('');
  const [serviceId, setServiceId] = useState('');
  const [staffId, setStaffId] = useState('any');
  const [date, setDate] = useState(() => new Date(Date.now() + 86400000).toISOString().slice(0, 10));
  const [timeSlot, setTimeSlot] = useState('');
  const [serviceSearch, setServiceSearch] = useState('');

  // Customer details
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');

  // Availability & submission state
  const [availability, setAvailability] = useState<AvailabilityResponse | null>(null);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<BookingRecord | null>(null);

  // Manage existing booking state
  const [lookupRef, setLookupRef] = useState('');
  const [lookupEmail, setLookupEmail] = useState('');
  const [foundBooking, setFoundBooking] = useState<BookingRecord | null>(null);
  const [manageMsg, setManageMsg] = useState<string | null>(null);
  const [manageError, setManageError] = useState<string | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState(() =>
    new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10),
  );
  const [rescheduleAvail, setRescheduleAvail] = useState<AvailabilityResponse | null>(null);
  const [rescheduleSlot, setRescheduleSlot] = useState('');

  const minDate = useMemo(() => new Date().toISOString().slice(0, 10), []);

  // Initialize prefill when opened
  useEffect(() => {
    if (!bookingOpen || !data) return;
    setTab('book');
    setErrorMsg(null);
    setConfirmedBooking(null);
    setTimeSlot('');

    if (bookingPrefill?.serviceId) {
      const srv = data.services.find((s) => s.id === bookingPrefill.serviceId);
      if (srv) {
        setCategoryId(srv.categoryId);
        setServiceId(srv.id);
        setStaffId(bookingPrefill.staffId || 'any');
        setStep(2);
        return;
      }
    }
    if (bookingPrefill?.staffId) {
      setStaffId(bookingPrefill.staffId);
      const staffObj = data.staff.find((st) => st.id === bookingPrefill.staffId);
      if (staffObj && staffObj.categoryIds.length > 0) {
        setCategoryId(staffObj.categoryIds[0]);
      } else if (data.categories[0]) {
        setCategoryId(data.categories[0].id);
      }
      setServiceId('');
      setStep(1);
      return;
    }
    if (bookingPrefill?.categoryId) {
      setCategoryId(bookingPrefill.categoryId);
      setServiceId('');
      setStaffId('any');
      setStep(1);
      return;
    }

    setCategoryId(data.categories[0]?.id || '');
    setServiceId('');
    setStaffId('any');
    setStep(0);
  }, [bookingOpen, bookingPrefill, data]);

  // Fetch availability when date/service/staff changes
  useEffect(() => {
    if (!bookingOpen || !date || !serviceId) return;
    let active = true;
    setLoadingSlots(true);
    setErrorMsg(null);
    salonApi
      .getAvailability(date, serviceId, staffId)
      .then((res) => {
        if (!active) return;
        setAvailability(res);
        setTimeSlot((prev) => {
          const stillValid = res.slots.find((s) => s.time === prev && s.available);
          return stillValid ? prev : '';
        });
      })
      .catch((err) => {
        if (active) setErrorMsg(err instanceof Error ? err.message : 'Unable to load availability');
      })
      .finally(() => {
        if (active) setLoadingSlots(false);
      });
    return () => {
      active = false;
    };
  }, [bookingOpen, date, serviceId, staffId]);

  // Fetch reschedule availability
  useEffect(() => {
    if (!foundBooking || !rescheduleDate) return;
    let active = true;
    salonApi
      .getAvailability(rescheduleDate, foundBooking.serviceId, foundBooking.staffId)
      .then((res) => {
        if (active) setRescheduleAvail(res);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [foundBooking, rescheduleDate]);

  if (!bookingOpen || !data) return null;

  const selectedCategory = data.categories.find((c) => c.id === categoryId);
  const selectedService = data.services.find((s) => s.id === serviceId);
  const filteredServices = data.services.filter((s) => {
    const matchCat = !categoryId || s.categoryId === categoryId;
    const matchSearch =
      !serviceSearch.trim() ||
      s.name.toLowerCase().includes(serviceSearch.toLowerCase()) ||
      s.description.toLowerCase().includes(serviceSearch.toLowerCase());
    return matchCat && matchSearch;
  });

  const eligibleStaff = data.staff.filter((st) => {
    if (!selectedService) return true;
    return st.categoryIds.includes(selectedService.categoryId) || selectedService.staffIds.includes(st.id);
  });
  const selectedStaff =
    staffId === 'any' ? null : data.staff.find((st) => st.id === staffId) || null;

  const handleSubmitBooking = async () => {
    if (!selectedService || !date || !timeSlot || !customerName.trim() || !customerEmail.trim() || !customerPhone.trim()) {
      setErrorMsg('Please complete all required details before confirming.');
      return;
    }
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const { booking } = await salonApi.createBooking({
        serviceId: selectedService.id,
        staffId,
        date,
        timeSlot,
        customerName: customerName.trim(),
        customerEmail: customerEmail.trim(),
        customerPhone: customerPhone.trim(),
        whatsappNumber: whatsappNumber.trim() || undefined,
        specialRequests: specialRequests.trim() || undefined,
        conceptSource: variant,
      });
      setConfirmedBooking(booking);
      setStep(7);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save booking.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setManageError(null);
    setManageMsg(null);
    try {
      const { booking } = await salonApi.lookupBooking(lookupRef, lookupEmail);
      setFoundBooking(booking);
    } catch (err) {
      setFoundBooking(null);
      setManageError(err instanceof Error ? err.message : 'Reservation not found.');
    }
  };

  const handleManageAction = async (action: 'cancel' | 'reschedule') => {
    if (!foundBooking) return;
    setManageError(null);
    setManageMsg(null);
    try {
      const { booking } = await salonApi.manageBooking({
        bookingRef: foundBooking.bookingRef,
        customerEmail: foundBooking.customerEmail,
        action,
        newDate: action === 'reschedule' ? rescheduleDate : undefined,
        newTimeSlot: action === 'reschedule' ? rescheduleSlot : undefined,
      });
      setFoundBooking(booking);
      setManageMsg(
        action === 'cancel'
          ? 'Your appointment has been cancelled.'
          : `Rescheduled to ${booking.date} at ${booking.timeSlot}.`,
      );
    } catch (err) {
      setManageError(err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const surfaceCls = isPlum
    ? isDark
      ? 'bg-[#160A1B] text-[#FAF5FF] border border-white/15'
      : 'bg-[#FBF8FD] text-[#1E0F24] border border-[#D8B4FE]/60'
    : isDark
    ? 'bg-[#171411] text-[#FAF8F5] border border-white/15'
    : 'bg-[#FAF8F5] text-stone-900 border border-stone-200';

  const headerCls = isPlum
    ? isDark
      ? 'border-white/10 bg-[#1B0C21]'
      : 'border-[#D8B4FE]/40 bg-white'
    : isDark
    ? 'border-white/10 bg-[#1E1A16]'
    : 'border-stone-200 bg-white';

  const stepBarCls = isPlum
    ? isDark
      ? 'border-white/10 bg-[#130817]'
      : 'border-[#D8B4FE]/40 bg-[#F3EAF8]'
    : isDark
    ? 'border-white/10 bg-[#12100E]'
    : 'border-stone-200 bg-[#F4EFE9]';

  const cardCls = isPlum
    ? isDark
      ? 'bg-[#23102B] border border-white/10 hover:border-[#F472B6]/60'
      : 'bg-white border border-[#D8B4FE]/50 hover:border-[#EC4899]'
    : isDark
    ? 'bg-[#211D19] border border-white/10 hover:border-[#D4B47C]/70'
    : 'bg-white border border-stone-200 hover:border-stone-400';

  const inputCls = isPlum
    ? isDark
      ? 'w-full rounded-lg px-3.5 py-2.5 text-sm bg-[#100614] border border-white/15 text-[#FAF5FF] placeholder:text-[#D8B4FE]/40 focus:outline-none focus:border-[#F472B6]'
      : 'w-full rounded-lg px-3.5 py-2.5 text-sm bg-white border border-[#D8B4FE]/70 text-[#1E0F24] placeholder:text-[#6B3B7D]/45 focus:outline-none focus:border-[#EC4899]'
    : isDark
    ? 'w-full rounded-lg px-3.5 py-2.5 text-sm bg-[#12100E] border border-white/15 text-[#FAF8F5] placeholder:text-stone-500 focus:outline-none focus:border-[#D4B47C]'
    : 'w-full rounded-lg px-3.5 py-2.5 text-sm bg-white border border-stone-300 text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-stone-900';

  const primaryBtnCls = isPlum
    ? 'bg-[#EC4899] hover:bg-[#DB2777] text-white font-medium px-5 py-2.5 rounded-lg text-sm transition-colors disabled:opacity-40 whitespace-nowrap'
    : isDark
    ? 'bg-[#C9A86A] hover:bg-[#D4B47C] text-[#14110F] font-semibold px-5 py-2.5 rounded-lg text-sm transition-colors disabled:opacity-40 whitespace-nowrap'
    : 'bg-stone-900 hover:bg-stone-800 text-[#FAF8F5] font-medium px-5 py-2.5 rounded-lg text-sm transition-colors disabled:opacity-40 whitespace-nowrap';

  const mutedCls = isDark ? 'text-stone-300/80' : 'text-stone-500';
  const accentCls = isPlum
    ? isDark
      ? 'text-[#F9A8D4]'
      : 'text-[#BE185D]'
    : isDark
    ? 'text-[#D4B47C]'
    : 'text-[#8C6D3F]';
  const ringCls = isPlum ? 'ring-2 ring-[#F472B6]' : isDark ? 'ring-2 ring-[#C9A86A]' : 'ring-2 ring-stone-900';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/65"
      role="dialog"
      aria-modal="true"
      aria-label="Appointment Booking"
    >
      <div className={`relative w-full max-w-4xl max-h-[92vh] flex flex-col rounded-2xl shadow-2xl overflow-hidden ${surfaceCls}`}>
        {/* Modal Header */}
        <div className={`flex items-center justify-between gap-4 px-6 py-4 border-b ${headerCls}`}>
          <div>
            <h2 className={`text-xl font-semibold ${isPlum ? 'font-aura-serif' : 'font-luxe-serif'}`}>
              {data.settings.salonName} · Online Reservation
            </h2>
            <p className={`text-xs mt-0.5 ${mutedCls}`}>
              Real-time availability · Sample USD pricing · No payment charged online
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className={`flex p-1 rounded-lg text-xs ${isDark ? 'bg-black/35' : 'bg-stone-100'}`}>
              <button
                type="button"
                onClick={() => setTab('book')}
                className={`px-3 py-1.5 rounded-md font-medium whitespace-nowrap transition-colors ${
                  tab === 'book'
                    ? isPlum
                      ? 'bg-[#EC4899] text-white'
                      : isDark
                      ? 'bg-[#C9A86A] text-[#14110F]'
                      : 'bg-white text-stone-900 shadow-sm'
                    : isDark
                    ? 'text-stone-300'
                    : 'text-stone-600'
                }`}
              >
                Book Appointment
              </button>
              <button
                type="button"
                onClick={() => setTab('manage')}
                className={`px-3 py-1.5 rounded-md font-medium whitespace-nowrap transition-colors ${
                  tab === 'manage'
                    ? isPlum
                      ? 'bg-[#EC4899] text-white'
                      : isDark
                      ? 'bg-[#C9A86A] text-[#14110F]'
                      : 'bg-white text-stone-900 shadow-sm'
                    : isDark
                    ? 'text-stone-300'
                    : 'text-stone-600'
                }`}
              >
                Manage / Reschedule
              </button>
            </div>
            <button
              type="button"
              onClick={closeBooking}
              aria-label="Close booking dialog"
              className={`p-2 rounded-lg transition-colors ${
                isDark ? 'hover:bg-white/10 text-white' : 'hover:bg-stone-100 text-stone-700'
              }`}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {tab === 'book' ? (
          <>
            {/* 8-Step Progress Bar */}
            <div className={`px-6 py-3 border-b overflow-x-auto ${stepBarCls}`}>
              <div className="flex items-center gap-2 min-w-max text-xs">
                {STEPS.map((label, idx) => {
                  const active = idx === step;
                  const completed = idx < step;
                  const clickable = idx < step && step < 7;
                  return (
                    <button
                      key={label}
                      type="button"
                      disabled={!clickable}
                      onClick={() => clickable && setStep(idx)}
                      className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-colors whitespace-nowrap ${
                        active
                          ? isPlum
                            ? 'bg-[#EC4899] text-white font-semibold'
                            : isDark
                            ? 'bg-[#C9A86A] text-[#14110F] font-semibold'
                            : 'bg-stone-900 text-white font-semibold'
                          : completed
                          ? accentCls + ' font-medium'
                          : isDark
                          ? 'text-white/35'
                          : 'text-stone-400'
                      }`}
                    >
                      <span className="tabular-nums">{idx + 1}.</span>
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              {errorMsg && (
                <div
                  role="alert"
                  className={`p-3.5 rounded-xl text-sm border ${
                    isDark
                      ? 'bg-rose-950/60 border-rose-500/40 text-rose-200'
                      : 'bg-red-50 border-red-200 text-red-800'
                  }`}
                >
                  {errorMsg}
                </div>
              )}

              {/* Step 1: Select Category */}
              {step === 0 && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Select a Service Category</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                    {data.categories.map((cat) => {
                      const active = categoryId === cat.id;
                      const count = data.services.filter((s) => s.categoryId === cat.id).length;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => {
                            setCategoryId(cat.id);
                            setServiceId('');
                            setStep(1);
                          }}
                          className={`text-left p-4 rounded-xl transition-all ${cardCls} ${active ? ringCls : ''}`}
                        >
                          <div className="font-semibold text-sm">{cat.name}</div>
                          <p className={`text-xs mt-1 line-clamp-2 ${mutedCls}`}>
                            {cat.description}
                          </p>
                          <div className={`text-xs mt-2.5 font-medium tabular-nums ${accentCls}`}>
                            {count} services available
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Step 2: Select Service */}
              {step === 1 && (
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-semibold">
                        Select Service {selectedCategory ? `· ${selectedCategory.name}` : ''}
                      </h3>
                      <p className={`text-xs ${mutedCls}`}>
                        Sample USD rates shown · Duration determines slot length
                      </p>
                    </div>
                    <div className="relative w-full sm:w-64">
                      <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
                      <input
                        type="text"
                        value={serviceSearch}
                        onChange={(e) => setServiceSearch(e.target.value)}
                        placeholder="Search services..."
                        className={`${inputCls} pl-9`}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[380px] overflow-y-auto pr-1">
                    {filteredServices.map((srv) => {
                      const active = serviceId === srv.id;
                      return (
                        <button
                          key={srv.id}
                          type="button"
                          onClick={() => {
                            setServiceId(srv.id);
                            setStep(2);
                          }}
                          className={`text-left p-4 rounded-xl transition-all flex flex-col justify-between gap-2 ${cardCls} ${
                            active ? ringCls : ''
                          }`}
                        >
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <span className="font-semibold text-sm">{srv.name}</span>
                              <span className="font-semibold text-sm tabular-nums shrink-0">${srv.priceUsd}</span>
                            </div>
                            <p className={`text-xs mt-1 ${mutedCls}`}>
                              {srv.description}
                            </p>
                          </div>
                          <div className={`text-xs flex items-center gap-2 tabular-nums ${accentCls}`}>
                            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{srv.durationMinutes} min</span>
                            <span aria-hidden="true">·</span>
                            <span>Sample USD Price</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Step 3: Select Staff */}
              {step === 2 && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Choose Your Specialist</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <button
                      type="button"
                      onClick={() => {
                        setStaffId('any');
                        setStep(3);
                      }}
                      className={`text-left p-4 rounded-xl transition-all ${cardCls} ${
                        staffId === 'any' ? ringCls : ''
                      }`}
                    >
                      <div className="flex items-center gap-2 font-semibold text-sm">
                        <UserCheck className="w-4 h-4" aria-hidden="true" />
                        <span>Any Available Professional</span>
                      </div>
                      <p className={`text-xs mt-1.5 ${mutedCls}`}>
                        Automatically matches you with the first open qualified specialist for maximum slot choice.
                      </p>
                    </button>

                    {eligibleStaff.map((member) => (
                      <button
                        key={member.id}
                        type="button"
                        onClick={() => {
                          setStaffId(member.id);
                          setStep(3);
                        }}
                        className={`text-left p-4 rounded-xl transition-all ${cardCls} ${
                          staffId === member.id ? ringCls : ''
                        }`}
                      >
                        <div className="font-semibold text-sm">{member.name}</div>
                        <div className={`text-xs mt-0.5 ${accentCls}`}>
                          {member.role} · {member.experienceYears} yrs exp.
                        </div>
                        <p className={`text-xs mt-1.5 ${mutedCls}`}>
                          {member.specialization}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Step 4: Select Date */}
              {step === 3 && (
                <div className="space-y-4 max-w-md">
                  <h3 className="text-lg font-semibold">Select Appointment Date</h3>
                  <p className={`text-xs ${mutedCls}`}>
                    Past dates and closed business days are automatically restricted.
                  </p>
                  <div className="flex items-center gap-3">
                    <Calendar className="w-5 h-5 shrink-0 opacity-70" aria-hidden="true" />
                    <input
                      type="date"
                      min={minDate}
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <button
                    type="button"
                    disabled={!date || date < minDate}
                    onClick={() => setStep(4)}
                    className={primaryBtnCls}
                  >
                    View Available Times
                  </button>
                </div>
              )}

              {/* Step 5: Select Time Slot */}
              {step === 4 && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-lg font-semibold">Select Time Slot for {date}</h3>
                      <p className={`text-xs ${mutedCls}`}>
                        {availability?.openTime
                          ? `Studio hours: ${availability.openTime} – ${availability.closeTime}`
                          : 'Checking schedule'}
                      </p>
                    </div>
                    <input
                      type="date"
                      min={minDate}
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className={`${inputCls} w-auto`}
                    />
                  </div>

                  {loadingSlots ? (
                    <div className="py-10 text-center text-sm opacity-75">Loading live time slots...</div>
                  ) : availability?.isClosed ? (
                    <div className={`p-5 rounded-xl border text-sm ${cardCls}`}>
                      {availability.reason || 'The salon is closed on this date. Please choose another date.'}
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
                      {availability?.slots.map((slot) => {
                        const selected = timeSlot === slot.time;
                        return (
                          <button
                            key={slot.time}
                            type="button"
                            disabled={!slot.available}
                            onClick={() => {
                              setTimeSlot(slot.time);
                              setStep(5);
                            }}
                            className={`py-2.5 px-3 rounded-lg text-sm font-medium tabular-nums transition-all ${
                              !slot.available
                                ? isDark
                                  ? 'bg-white/5 text-white/25 cursor-not-allowed line-through'
                                  : 'bg-stone-100 text-stone-400 cursor-not-allowed line-through'
                                : selected
                                ? isPlum
                                  ? 'bg-[#EC4899] text-white'
                                  : isDark
                                  ? 'bg-[#C9A86A] text-[#14110F]'
                                  : 'bg-stone-900 text-white'
                                : cardCls
                            }`}
                          >
                            {slot.time}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* Step 6: Customer Details */}
              {step === 5 && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Guest Contact Details</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium mb-1">Full Name *</label>
                      <input
                        type="text"
                        required
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="e.g. Jordan Ellis"
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">Email Address *</label>
                      <input
                        type="email"
                        required
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        placeholder="jordan@example.com"
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">Phone Number *</label>
                      <input
                        type="tel"
                        required
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="+1 (555) 234-5678"
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">WhatsApp Number (Optional)</label>
                      <input
                        type="tel"
                        value={whatsappNumber}
                        onChange={(e) => setWhatsappNumber(e.target.value)}
                        placeholder="Optional WhatsApp"
                        className={inputCls}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium mb-1">Special Requests / Notes</label>
                      <textarea
                        rows={3}
                        value={specialRequests}
                        onChange={(e) => setSpecialRequests(e.target.value)}
                        placeholder="Allergies, inspiration notes, or preferred beverage..."
                        className={inputCls}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Step 7: Review Summary */}
              {step === 6 && selectedService && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Review Booking Summary</h3>
                  <div className={`p-5 rounded-2xl space-y-3 ${cardCls}`}>
                    <div className="flex justify-between text-sm">
                      <span className="opacity-70">Service</span>
                      <span className="font-semibold">{selectedService.name}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="opacity-70">Specialist</span>
                      <span className="font-medium">
                        {selectedStaff ? selectedStaff.name : 'Any Available Professional'}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm tabular-nums">
                      <span className="opacity-70">Date &amp; Time</span>
                      <span className="font-medium">
                        {date} at {timeSlot}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm tabular-nums">
                      <span className="opacity-70">Duration</span>
                      <span>{selectedService.durationMinutes} minutes</span>
                    </div>
                    <div className="flex justify-between text-sm tabular-nums">
                      <span className="opacity-70">Sample Estimate (USD)</span>
                      <span className="font-semibold text-base">${selectedService.priceUsd}</span>
                    </div>
                    <hr className={isDark ? 'border-white/10' : 'border-stone-200'} />
                    <div className="text-xs space-y-1 opacity-80">
                      <div>Guest: {customerName}</div>
                      <div>Email: {customerEmail} · Phone: {customerPhone}</div>
                      {whatsappNumber && <div>WhatsApp: {whatsappNumber}</div>}
                      {specialRequests && <div>Notes: {specialRequests}</div>}
                    </div>
                  </div>
                  <p className={`text-xs ${mutedCls}`}>
                    No payment is processed online. Clicking Confirm Appointment saves a real reservation to the studio schedule.
                  </p>
                </div>
              )}

              {/* Step 8: Confirmed */}
              {step === 7 && confirmedBooking && (
                <div className="py-4 text-center space-y-4 max-w-lg mx-auto">
                  <CheckCircle2
                    className={`w-12 h-12 mx-auto ${isPlum ? 'text-[#F472B6]' : 'text-emerald-600'}`}
                    aria-hidden="true"
                  />
                  <h3 className={`text-2xl font-semibold ${isPlum ? 'font-aura-serif' : 'font-luxe-serif'}`}>
                    Appointment Confirmed
                  </h3>
                  <p className={`text-sm ${mutedCls}`}>
                    Your reservation has been saved to our live booking database. Keep your reference code to manage or reschedule anytime.
                  </p>
                  <div className={`p-5 rounded-2xl text-left space-y-2 text-sm ${cardCls}`}>
                    <div className="flex justify-between">
                      <span className="opacity-70">Booking Reference</span>
                      <span className="font-mono font-bold tracking-wide">{confirmedBooking.bookingRef}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="opacity-70">Service</span>
                      <span className="font-medium">{confirmedBooking.serviceName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="opacity-70">Specialist</span>
                      <span>{confirmedBooking.staffName}</span>
                    </div>
                    <div className="flex justify-between tabular-nums">
                      <span className="opacity-70">Date &amp; Time</span>
                      <span>
                        {confirmedBooking.date} · {confirmedBooking.timeSlot}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (navigator.clipboard) {
                          void navigator.clipboard.writeText(confirmedBooking.bookingRef);
                        }
                      }}
                      className={`px-4 py-2.5 rounded-lg text-sm font-medium border ${
                        isDark
                          ? 'border-white/20 text-[#FAF5FF] hover:border-white/50'
                          : 'border-stone-300 text-stone-800 hover:border-stone-900'
                      }`}
                    >
                      Copy Reference ({confirmedBooking.bookingRef})
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className={`px-4 py-2.5 rounded-lg text-sm font-medium border ${
                        isDark
                          ? 'border-white/20 text-[#FAF5FF] hover:border-white/50'
                          : 'border-stone-300 text-stone-800 hover:border-stone-900'
                      }`}
                    >
                      Print Summary
                    </button>
                    <button type="button" onClick={closeBooking} className={primaryBtnCls}>
                      Return to Salon
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Footer navigation */}
            {step < 7 && (
              <div className={`flex items-center justify-between px-6 py-4 border-t ${headerCls}`}>
                <button
                  type="button"
                  disabled={step === 0}
                  onClick={() => setStep((s) => Math.max(0, s - 1))}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-30 ${
                    isDark ? 'hover:bg-white/10' : 'hover:bg-stone-100'
                  }`}
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>

                {step < 6 ? (
                  <button
                    type="button"
                    disabled={
                      (step === 0 && !categoryId) ||
                      (step === 1 && !serviceId) ||
                      (step === 3 && (!date || date < minDate)) ||
                      (step === 4 && !timeSlot) ||
                      (step === 5 && (!customerName.trim() || !customerEmail.trim() || !customerPhone.trim()))
                    }
                    onClick={() => setStep((s) => Math.min(6, s + 1))}
                    className={`${primaryBtnCls} flex items-center gap-1.5`}
                  >
                    <span>Continue</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleSubmitBooking}
                    className={primaryBtnCls}
                  >
                    {submitting ? 'Saving Reservation...' : 'Confirm Appointment'}
                  </button>
                )}
              </div>
            )}
          </>
        ) : (
          /* Manage / Reschedule Tab */
          <div className="flex-1 overflow-y-auto p-6 space-y-5">
            <form onSubmit={handleLookup} className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
              <div>
                <label className="block text-xs font-medium mb-1">Booking Reference</label>
                <input
                  type="text"
                  required
                  value={lookupRef}
                  onChange={(e) => setLookupRef(e.target.value)}
                  placeholder="e.g. DN-2041"
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Email Used for Booking</label>
                <input
                  type="email"
                  required
                  value={lookupEmail}
                  onChange={(e) => setLookupEmail(e.target.value)}
                  placeholder="guest@example.com"
                  className={inputCls}
                />
              </div>
              <button type="submit" className={primaryBtnCls}>
                Find Reservation
              </button>
            </form>

            {manageError && (
              <div className="p-3 rounded-lg bg-red-500/15 border border-red-500/30 text-sm text-red-400">
                {manageError}
              </div>
            )}
            {manageMsg && (
              <div className="p-3 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-sm text-emerald-400">
                {manageMsg}
              </div>
            )}

            {foundBooking && (
              <div className={`p-5 rounded-2xl space-y-4 ${cardCls}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-mono font-bold text-sm">{foundBooking.bookingRef}</div>
                    <div className="font-semibold text-base mt-0.5">{foundBooking.serviceName}</div>
                    <div className="text-xs opacity-75">
                      With {foundBooking.staffName} · {foundBooking.date} at {foundBooking.timeSlot}
                    </div>
                  </div>
                  <span className="text-xs font-semibold uppercase tracking-wide">
                    Status: {foundBooking.status}
                  </span>
                </div>

                {foundBooking.status !== 'cancelled' && (
                  <div className="space-y-3 pt-2 border-t border-current/10">
                    <div className="text-xs font-medium">Reschedule to a new date &amp; open slot:</div>
                    <div className="flex flex-wrap items-center gap-3">
                      <input
                        type="date"
                        min={minDate}
                        value={rescheduleDate}
                        onChange={(e) => {
                          setRescheduleDate(e.target.value);
                          setRescheduleSlot('');
                        }}
                        className={`${inputCls} w-auto`}
                      />
                    </div>
                    {rescheduleAvail && !rescheduleAvail.isClosed && (
                      <div className="flex flex-wrap gap-2">
                        {rescheduleAvail.slots
                          .filter((s) => s.available)
                          .slice(0, 12)
                          .map((s) => (
                            <button
                              key={s.time}
                              type="button"
                              onClick={() => setRescheduleSlot(s.time)}
                              className={`px-3 py-1.5 rounded-md text-xs font-medium tabular-nums border ${
                                rescheduleSlot === s.time
                                  ? isPlum
                                    ? 'bg-[#EC4899] text-white border-[#EC4899]'
                                    : isDark
                                    ? 'bg-[#C9A86A] text-[#14110F] border-[#C9A86A]'
                                    : 'bg-stone-900 text-white border-stone-900'
                                  : isDark
                                  ? 'border-white/15 hover:border-white/40'
                                  : 'border-stone-300 hover:border-stone-900'
                              }`}
                            >
                              {s.time}
                            </button>
                          ))}
                      </div>
                    )}
                    <div className="flex flex-wrap gap-3 pt-2">
                      <button
                        type="button"
                        disabled={!rescheduleSlot}
                        onClick={() => handleManageAction('reschedule')}
                        className={primaryBtnCls}
                      >
                        Confirm Reschedule
                      </button>
                      <button
                        type="button"
                        onClick={() => handleManageAction('cancel')}
                        className="px-4 py-2 rounded-lg text-sm font-medium border border-red-400/50 text-red-400 hover:bg-red-500/10"
                      >
                        Cancel Appointment
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
