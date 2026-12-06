import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Calendar,
  ExternalLink,
  LogOut,
  MessageSquare,
  Plus,
  Save,
  Trash2,
  Users,
} from 'lucide-react';
import { useSalon } from '../context/SalonContext';
import {
  IMG_BARBER,
  IMG_BRIDAL,
  IMG_HAIR,
  IMG_INTERIOR,
  IMG_NAILS,
  IMG_SPA,
} from '../data/seedSalonData';
import { salonApi } from '../lib/api';
import type {
  BookingRecord,
  BookingStatus,
  BrandProduct,
  BusinessSettings,
  ContactInquiry,
  FacilityItem,
  FaqItem,
  MembershipTier,
  OfferPackage,
  PortfolioItem,
  ReviewItem,
  SalonService,
  ServiceCategory,
  StaffMember,
} from '../types/salon';

type AdminTab =
  | 'bookings'
  | 'services'
  | 'staff'
  | 'offers'
  | 'gallery'
  | 'reviews'
  | 'inquiries'
  | 'faqs'
  | 'facilities'
  | 'settings';

const STUDIO_IMAGES = [
  { label: 'Salon Interior', url: IMG_INTERIOR },
  { label: 'Hair & Balayage', url: IMG_HAIR },
  { label: 'Nail Artistry', url: IMG_NAILS },
  { label: 'Bridal & Makeup', url: IMG_BRIDAL },
  { label: 'Facial & Spa', url: IMG_SPA },
  { label: 'Barber Lounge', url: IMG_BARBER },
];

const WEEKDAYS = [
  { label: 'Sun', idx: 0 },
  { label: 'Mon', idx: 1 },
  { label: 'Tue', idx: 2 },
  { label: 'Wed', idx: 3 },
  { label: 'Thu', idx: 4 },
  { label: 'Fri', idx: 5 },
  { label: 'Sat', idx: 6 },
];

export const AdminDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { refreshData } = useSalon();

  const [authUser, setAuthUser] = useState<{ email: string; name: string } | null>(null);
  const [state, setState] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<AdminTab>('bookings');
  const [toast, setToast] = useState<string | null>(null);

  const [bookingFilter, setBookingFilter] = useState<'all' | BookingStatus>('all');
  const [serviceCatFilter, setServiceCatFilter] = useState<string>('all');

  const [newSrvName, setNewSrvName] = useState('');
  const [newSrvCat, setNewSrvCat] = useState('cat-hair');
  const [newSrvPrice, setNewSrvPrice] = useState('85');
  const [newSrvDuration, setNewSrvDuration] = useState('60');
  const [newSrvDesc, setNewSrvDesc] = useState('');

  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffRole, setNewStaffRole] = useState('');
  const [newStaffSpec, setNewStaffSpec] = useState('');

  const [newOfferTitle, setNewOfferTitle] = useState('');
  const [newOfferBadge, setNewOfferBadge] = useState('Seasonal Package');
  const [newOfferPrice, setNewOfferPrice] = useState('129');
  const [newOfferRegPrice, setNewOfferRegPrice] = useState('160');
  const [newOfferDesc, setNewOfferDesc] = useState('');

  const [newGalTitle, setNewGalTitle] = useState('');
  const [newGalCat, setNewGalCat] = useState('Hair Transformations');
  const [newGalImg, setNewGalImg] = useState(IMG_HAIR);
  const [newGalCaption, setNewGalCaption] = useState('');

  const [newProdName, setNewProdName] = useState('');
  const [newProdCat, setNewProdCat] = useState<'Hair Care' | 'Skin Care' | 'Nail Care' | 'Styling'>('Hair Care');
  const [newProdBrand, setNewProdBrand] = useState('Sample Studio Line');
  const [newProdDesc, setNewProdDesc] = useState('');

  const [newFaqQ, setNewFaqQ] = useState('');
  const [newFaqA, setNewFaqA] = useState('');

  const [settingsDraft, setSettingsDraft] = useState<BusinessSettings | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const loadAdmin = useCallback(async () => {
    try {
      const { user } = await salonApi.me();
      setAuthUser(user);
      const data = await salonApi.getAdminState();
      setState(data);
      setSettingsDraft(data.settings);
    } catch {
      navigate('/admin/login', { replace: true });
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    document.title = 'Admin Dashboard — DigiNest Salon Platform';
    void loadAdmin();
  }, [loadAdmin]);

  const handleLogout = async () => {
    await salonApi.logout();
    navigate('/admin/login', { replace: true });
  };

  const syncAfterMutation = async (message: string) => {
    await loadAdmin();
    await refreshData();
    showToast(message);
  };

  if (loading || !state || !settingsDraft) {
    return (
      <div className="min-h-screen bg-[#111011] text-stone-200 flex items-center justify-center text-sm">
        Loading protected salon management console...
      </div>
    );
  }

  const bookings: BookingRecord[] = state.bookings || [];
  const categories: ServiceCategory[] = state.categories || [];
  const services: SalonService[] = state.services || [];
  const staff: StaffMember[] = state.staff || [];
  const offers: OfferPackage[] = state.offers || [];
  const gallery: PortfolioItem[] = state.gallery || [];
  const reviews: ReviewItem[] = state.reviews || [];
  const inquiries: ContactInquiry[] = state.inquiries || [];
  const faqs: FaqItem[] = state.faqs || [];
  const facilities: FacilityItem[] = state.facilities || [];
  const products: BrandProduct[] = state.products || [];
  const memberships: MembershipTier[] = state.memberships || [];

  const filteredBookings =
    bookingFilter === 'all' ? bookings : bookings.filter((b) => b.status === bookingFilter);

  const filteredServices =
    serviceCatFilter === 'all'
      ? services
      : services.filter((s) => s.categoryId === serviceCatFilter);

  const tabs: Array<{ id: AdminTab; label: string }> = [
    { id: 'bookings', label: `Bookings (${bookings.length})` },
    { id: 'services', label: `Services (${services.length})` },
    { id: 'staff', label: `Staff (${staff.length})` },
    { id: 'offers', label: `Offers (${offers.length})` },
    { id: 'gallery', label: `Gallery (${gallery.length})` },
    { id: 'reviews', label: `Reviews (${reviews.length})` },
    { id: 'inquiries', label: `Inquiries (${inquiries.length})` },
    { id: 'faqs', label: `FAQs (${faqs.length})` },
    { id: 'facilities', label: 'Facilities, Brands & Tiers' },
    { id: 'settings', label: 'Business Settings & Hours' },
  ];

  return (
    <div className="min-h-screen bg-[#0E0E0F] text-stone-100 font-luxe-sans">
      <header className="sticky top-0 z-30 bg-[#151517] border-b border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="font-luxe-serif text-xl font-semibold text-white whitespace-nowrap">
              Salon Admin Console
            </span>
            <span className="hidden sm:inline text-xs text-stone-400">{authUser?.email}</span>
          </div>

          <div className="flex items-center gap-2.5 text-xs">
            <Link
              to="/concept-a"
              className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-stone-200 whitespace-nowrap"
            >
              <span>Concept A</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
            <Link
              to="/concept-b"
              className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-stone-200 whitespace-nowrap"
            >
              <span>Concept B</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-100 border border-white/10 whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-5 sm:px-8 py-8 space-y-8">
        {toast && (
          <div className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-medium shadow-xl">
            {toast}
          </div>
        )}

        {/* Overview KPI Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-[#161618] border border-white/10">
            <div className="text-xs text-stone-400">Total Appointments</div>
            <div className="text-2xl font-semibold tabular-nums mt-1">{bookings.length}</div>
          </div>
          <div className="p-4 rounded-xl bg-[#161618] border border-white/10">
            <div className="text-xs text-stone-400">Confirmed Bookings</div>
            <div className="text-2xl font-semibold text-emerald-400 tabular-nums mt-1">
              {bookings.filter((b) => b.status === 'confirmed').length}
            </div>
          </div>
          <div className="p-4 rounded-xl bg-[#161618] border border-white/10">
            <div className="text-xs text-stone-400">Active Services</div>
            <div className="text-2xl font-semibold text-[#D4B47C] tabular-nums mt-1">
              {services.filter((s) => s.isActive).length}
            </div>
          </div>
          <div className="p-4 rounded-xl bg-[#161618] border border-white/10">
            <div className="text-xs text-stone-400">Customer Inquiries</div>
            <div className="text-2xl font-semibold text-[#F472B6] tabular-nums mt-1">
              {inquiries.length}
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-1.5 p-1.5 rounded-xl bg-[#161618] border border-white/10">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                activeTab === t.id
                  ? 'bg-[#D4B47C] text-stone-950 font-semibold'
                  : 'text-stone-300 hover:bg-white/10'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* BOOKINGS TAB */}
        {activeTab === 'bookings' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#D4B47C]" />
                <span>Appointment Reservations</span>
              </h2>
              <div className="flex flex-wrap gap-1.5 text-xs">
                {(['all', 'confirmed', 'pending', 'completed', 'cancelled'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setBookingFilter(st)}
                    className={`px-3 py-1.5 rounded-lg capitalize border ${
                      bookingFilter === st
                        ? 'bg-white text-stone-900 border-white font-medium'
                        : 'border-white/15 text-stone-300'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#161618]">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-white/10 text-stone-400">
                  <tr>
                    <th className="p-3.5">Ref</th>
                    <th className="p-3.5">Customer</th>
                    <th className="p-3.5">Service</th>
                    <th className="p-3.5">Specialist</th>
                    <th className="p-3.5">Date &amp; Time</th>
                    <th className="p-3.5">Source</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {filteredBookings.map((b) => (
                    <tr key={b.id} className="hover:bg-white/[0.02]">
                      <td className="p-3.5 font-mono font-semibold">{b.bookingRef}</td>
                      <td className="p-3.5">
                        <div className="font-medium text-white">{b.customerName}</div>
                        <div className="text-stone-400">
                          {b.customerEmail} · {b.customerPhone}
                        </div>
                        {b.specialRequests && (
                          <div className="text-[11px] text-[#D4B47C] mt-0.5">Note: {b.specialRequests}</div>
                        )}
                      </td>
                      <td className="p-3.5">
                        <div>{b.serviceName}</div>
                        <div className="text-stone-400 tabular-nums">
                          ${b.priceUsd} · {b.durationMinutes} min
                        </div>
                      </td>
                      <td className="p-3.5">{b.staffName}</td>
                      <td className="p-3.5 tabular-nums">
                        {b.date} · {b.timeSlot}
                      </td>
                      <td className="p-3.5 uppercase text-[11px] text-stone-400">{b.conceptSource}</td>
                      <td className="p-3.5">
                        <select
                          value={b.status}
                          onChange={async (e) => {
                            await salonApi.updateBooking(b.id, { status: e.target.value });
                            await syncAfterMutation(`Updated ${b.bookingRef} status`);
                          }}
                          className="bg-[#0E0E0F] border border-white/15 rounded px-2 py-1 text-xs"
                        >
                          <option value="confirmed">Confirmed</option>
                          <option value="pending">Pending</option>
                          <option value="completed">Completed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                      <td className="p-3.5 text-right">
                        <button
                          type="button"
                          onClick={async () => {
                            await salonApi.deleteBooking(b.id);
                            await syncAfterMutation(`Removed booking ${b.bookingRef}`);
                          }}
                          className="p-1.5 text-red-400 hover:bg-red-500/10 rounded"
                          aria-label={`Delete booking ${b.bookingRef}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* SERVICES & CATEGORIES TAB */}
        {activeTab === 'services' && (
          <div className="space-y-6">
            <div className="p-5 rounded-xl bg-[#161618] border border-white/10 space-y-3">
              <div className="text-sm font-semibold">Service Categories Visibility</div>
              <p className="text-xs text-stone-400">
                Disable categories not offered by the salon—they hide automatically across both Concept A and Concept B.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {categories.map((cat) => (
                  <label
                    key={cat.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-[#0E0E0F] border border-white/10 text-xs cursor-pointer"
                  >
                    <span>{cat.name}</span>
                    <input
                      type="checkbox"
                      checked={cat.isActive}
                      onChange={async (e) => {
                        await salonApi.updateCategory(cat.id, { isActive: e.target.checked });
                        await syncAfterMutation(`Updated category ${cat.name}`);
                      }}
                    />
                  </label>
                ))}
              </div>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!newSrvName.trim()) return;
                await salonApi.createService({
                  name: newSrvName,
                  categoryId: newSrvCat,
                  priceUsd: Number(newSrvPrice) || 60,
                  durationMinutes: Number(newSrvDuration) || 45,
                  description: newSrvDesc || 'Custom salon service added from Admin.',
                });
                setNewSrvName('');
                setNewSrvDesc('');
                await syncAfterMutation('New service added to catalog');
              }}
              className="p-5 rounded-xl bg-[#161618] border border-white/10 space-y-3"
            >
              <div className="text-sm font-semibold flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#D4B47C]" />
                <span>Add New Service</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                <input
                  type="text"
                  required
                  value={newSrvName}
                  onChange={(e) => setNewSrvName(e.target.value)}
                  placeholder="Service Name"
                  className="px-3 py-2 rounded-lg bg-[#0E0E0F] border border-white/15"
                />
                <select
                  value={newSrvCat}
                  onChange={(e) => setNewSrvCat(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-[#0E0E0F] border border-white/15"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  value={newSrvPrice}
                  onChange={(e) => setNewSrvPrice(e.target.value)}
                  placeholder="USD Price"
                  className="px-3 py-2 rounded-lg bg-[#0E0E0F] border border-white/15"
                />
                <input
                  type="number"
                  value={newSrvDuration}
                  onChange={(e) => setNewSrvDuration(e.target.value)}
                  placeholder="Duration (min)"
                  className="px-3 py-2 rounded-lg bg-[#0E0E0F] border border-white/15"
                />
                <input
                  type="text"
                  value={newSrvDesc}
                  onChange={(e) => setNewSrvDesc(e.target.value)}
                  placeholder="Short description"
                  className="sm:col-span-3 px-3 py-2 rounded-lg bg-[#0E0E0F] border border-white/15"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#D4B47C] text-stone-950 font-semibold"
                >
                  Add Service
                </button>
              </div>
            </form>

            <div className="flex items-center justify-between gap-3">
              <div className="text-sm font-semibold">Edit Individual Services ({filteredServices.length})</div>
              <select
                value={serviceCatFilter}
                onChange={(e) => setServiceCatFilter(e.target.value)}
                className="px-3 py-2 rounded-lg bg-[#161618] border border-white/15 text-xs"
              >
                <option value="all">All Categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              {filteredServices.map((srv) => (
                <div
                  key={srv.id}
                  className="p-3.5 rounded-xl bg-[#161618] border border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-[220px] flex-1">
                    <div className="font-semibold text-white">{srv.name}</div>
                    <div className="text-stone-400">
                      {categories.find((c) => c.id === srv.categoryId)?.name}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <label className="flex items-center gap-1">
                      <span className="text-stone-400">$</span>
                      <input
                        type="number"
                        defaultValue={srv.priceUsd}
                        onBlur={async (e) => {
                          const val = Number(e.target.value);
                          if (val > 0 && val !== srv.priceUsd) {
                            await salonApi.updateService(srv.id, { priceUsd: val });
                            await syncAfterMutation(`Updated ${srv.name} price`);
                          }
                        }}
                        className="w-20 px-2 py-1 rounded bg-[#0E0E0F] border border-white/15 tabular-nums"
                      />
                    </label>
                    <label className="flex items-center gap-1">
                      <input
                        type="number"
                        defaultValue={srv.durationMinutes}
                        onBlur={async (e) => {
                          const val = Number(e.target.value);
                          if (val >= 10 && val !== srv.durationMinutes) {
                            await salonApi.updateService(srv.id, { durationMinutes: val });
                            await syncAfterMutation(`Updated ${srv.name} duration`);
                          }
                        }}
                        className="w-16 px-2 py-1 rounded bg-[#0E0E0F] border border-white/15 tabular-nums"
                      />
                      <span className="text-stone-400">min</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={srv.isPopular}
                        onChange={async (e) => {
                          await salonApi.updateService(srv.id, { isPopular: e.target.checked });
                          await syncAfterMutation(`Updated featured status for ${srv.name}`);
                        }}
                      />
                      <span>Popular</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={srv.isActive}
                        onChange={async (e) => {
                          await salonApi.updateService(srv.id, { isActive: e.target.checked });
                          await syncAfterMutation(`Toggled ${srv.name}`);
                        }}
                      />
                      <span>Active</span>
                    </label>
                    <button
                      type="button"
                      onClick={async () => {
                        await salonApi.deleteService(srv.id);
                        await syncAfterMutation(`Deleted ${srv.name}`);
                      }}
                      className="p-1.5 text-red-400 hover:bg-red-500/10 rounded"
                      aria-label={`Delete ${srv.name}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* STAFF TAB */}
        {activeTab === 'staff' && (
          <div className="space-y-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!newStaffName || !newStaffRole) return;
                await salonApi.createStaff({
                  name: newStaffName,
                  role: newStaffRole,
                  specialization: newStaffSpec || 'Beauty & Studio Care',
                });
                setNewStaffName('');
                setNewStaffRole('');
                setNewStaffSpec('');
                await syncAfterMutation('Added team member');
              }}
              className="p-5 rounded-xl bg-[#161618] border border-white/10 grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs"
            >
              <input
                type="text"
                required
                value={newStaffName}
                onChange={(e) => setNewStaffName(e.target.value)}
                placeholder="Full Name"
                className="px-3 py-2 rounded-lg bg-[#0E0E0F] border border-white/15"
              />
              <input
                type="text"
                required
                value={newStaffRole}
                onChange={(e) => setNewStaffRole(e.target.value)}
                placeholder="Job Title (e.g. Colorist)"
                className="px-3 py-2 rounded-lg bg-[#0E0E0F] border border-white/15"
              />
              <input
                type="text"
                value={newStaffSpec}
                onChange={(e) => setNewStaffSpec(e.target.value)}
                placeholder="Specialization"
                className="px-3 py-2 rounded-lg bg-[#0E0E0F] border border-white/15"
              />
              <button type="submit" className="px-4 py-2 rounded-lg bg-[#D4B47C] text-stone-950 font-semibold">
                Add Specialist
              </button>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {staff.map((st) => (
                <div
                  key={st.id}
                  className="p-4 rounded-xl bg-[#161618] border border-white/10 space-y-3 text-xs"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="font-semibold text-sm text-white flex items-center gap-2">
                        <Users className="w-3.5 h-3.5 text-[#D4B47C]" />
                        <span>{st.name}</span>
                      </div>
                      <div className="text-stone-400 mt-0.5">
                        {st.role} · {st.experienceYears} yrs
                      </div>
                      <div className="text-stone-500 mt-1">{st.specialization}</div>
                    </div>
                    <div className="flex items-center gap-3">
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={st.isActive}
                          onChange={async (e) => {
                            await salonApi.updateStaff(st.id, { isActive: e.target.checked });
                            await syncAfterMutation(`Updated ${st.name}`);
                          }}
                        />
                        <span>Active</span>
                      </label>
                      <button
                        type="button"
                        onClick={async () => {
                          await salonApi.deleteStaff(st.id);
                          await syncAfterMutation(`Removed ${st.name}`);
                        }}
                        className="p-1.5 text-red-400 hover:bg-red-500/10 rounded"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Working days selector */}
                  <div className="pt-2 border-t border-white/10">
                    <div className="text-[11px] text-stone-400 mb-1.5">Working Days</div>
                    <div className="flex flex-wrap gap-1.5">
                      {WEEKDAYS.map((wd) => {
                        const on = st.workingDays.includes(wd.idx);
                        return (
                          <button
                            key={wd.idx}
                            type="button"
                            onClick={async () => {
                              const nextDays = on
                                ? st.workingDays.filter((d) => d !== wd.idx)
                                : [...st.workingDays, wd.idx];
                              await salonApi.updateStaff(st.id, { workingDays: nextDays });
                              await syncAfterMutation(`Updated schedule for ${st.name}`);
                            }}
                            className={`px-2 py-1 rounded text-[11px] border ${
                              on
                                ? 'bg-[#D4B47C] text-stone-950 border-[#D4B47C] font-semibold'
                                : 'bg-[#0E0E0F] text-stone-400 border-white/15'
                            }`}
                          >
                            {wd.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* OFFERS TAB */}
        {activeTab === 'offers' && (
          <div className="space-y-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!newOfferTitle.trim()) return;
                await salonApi.createOffer({
                  title: newOfferTitle,
                  badge: newOfferBadge,
                  priceUsd: Number(newOfferPrice) || 99,
                  regularPriceUsd: Number(newOfferRegPrice) || 125,
                  description: newOfferDesc || 'Custom promotional package created in Admin.',
                  includedServices: ['Consultation', 'Signature Treatment'],
                  validityText: 'Limited Time Offer',
                });
                setNewOfferTitle('');
                setNewOfferDesc('');
                await syncAfterMutation('Created promotional offer');
              }}
              className="p-5 rounded-xl bg-[#161618] border border-white/10 grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs"
            >
              <input
                type="text"
                required
                value={newOfferTitle}
                onChange={(e) => setNewOfferTitle(e.target.value)}
                placeholder="Offer Title"
                className="px-3 py-2 rounded-lg bg-[#0E0E0F] border border-white/15"
              />
              <input
                type="text"
                value={newOfferBadge}
                onChange={(e) => setNewOfferBadge(e.target.value)}
                placeholder="Badge Label"
                className="px-3 py-2 rounded-lg bg-[#0E0E0F] border border-white/15"
              />
              <input
                type="number"
                value={newOfferPrice}
                onChange={(e) => setNewOfferPrice(e.target.value)}
                placeholder="Promo Price ($)"
                className="px-3 py-2 rounded-lg bg-[#0E0E0F] border border-white/15"
              />
              <input
                type="number"
                value={newOfferRegPrice}
                onChange={(e) => setNewOfferRegPrice(e.target.value)}
                placeholder="Regular Price ($)"
                className="px-3 py-2 rounded-lg bg-[#0E0E0F] border border-white/15"
              />
              <input
                type="text"
                value={newOfferDesc}
                onChange={(e) => setNewOfferDesc(e.target.value)}
                placeholder="Package description"
                className="sm:col-span-3 px-3 py-2 rounded-lg bg-[#0E0E0F] border border-white/15"
              />
              <button type="submit" className="px-4 py-2 rounded-lg bg-[#D4B47C] text-stone-950 font-semibold">
                Create Offer
              </button>
            </form>

            <div className="space-y-3">
              {offers.map((offer) => (
                <div
                  key={offer.id}
                  className="p-4 rounded-xl bg-[#161618] border border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="font-semibold text-sm text-white">{offer.title}</div>
                    <div className="text-stone-400">{offer.validityText}</div>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="flex items-center gap-1">
                      <span>Promo $</span>
                      <input
                        type="number"
                        defaultValue={offer.priceUsd}
                        onBlur={async (e) => {
                          await salonApi.updateOffer(offer.id, { priceUsd: Number(e.target.value) });
                          await syncAfterMutation(`Updated ${offer.title}`);
                        }}
                        className="w-20 px-2 py-1 rounded bg-[#0E0E0F] border border-white/15 tabular-nums"
                      />
                    </label>
                    <label className="flex items-center gap-1">
                      <span>Reg $</span>
                      <input
                        type="number"
                        defaultValue={offer.regularPriceUsd}
                        onBlur={async (e) => {
                          await salonApi.updateOffer(offer.id, {
                            regularPriceUsd: Number(e.target.value),
                          });
                          await syncAfterMutation(`Updated ${offer.title} regular price`);
                        }}
                        className="w-20 px-2 py-1 rounded bg-[#0E0E0F] border border-white/15 tabular-nums"
                      />
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={offer.isActive}
                        onChange={async (e) => {
                          await salonApi.updateOffer(offer.id, { isActive: e.target.checked });
                          await syncAfterMutation(`Updated ${offer.title}`);
                        }}
                      />
                      <span>Active</span>
                    </label>
                    <button
                      type="button"
                      onClick={async () => {
                        await salonApi.deleteOffer(offer.id);
                        await syncAfterMutation(`Deleted ${offer.title}`);
                      }}
                      className="p-1.5 text-red-400 hover:bg-red-500/10 rounded"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* GALLERY TAB */}
        {activeTab === 'gallery' && (
          <div className="space-y-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!newGalTitle.trim()) return;
                await salonApi.createGalleryItem({
                  title: newGalTitle,
                  category: newGalCat,
                  imageUrl: newGalImg,
                  caption: newGalCaption || 'Added from Studio Admin Dashboard.',
                });
                setNewGalTitle('');
                setNewGalCaption('');
                await syncAfterMutation('Added portfolio work item');
              }}
              className="p-5 rounded-xl bg-[#161618] border border-white/10 grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs"
            >
              <input
                type="text"
                required
                value={newGalTitle}
                onChange={(e) => setNewGalTitle(e.target.value)}
                placeholder="Portfolio Title"
                className="px-3 py-2 rounded-lg bg-[#0E0E0F] border border-white/15"
              />
              <input
                type="text"
                value={newGalCat}
                onChange={(e) => setNewGalCat(e.target.value)}
                placeholder="Category (e.g. Nail Art)"
                className="px-3 py-2 rounded-lg bg-[#0E0E0F] border border-white/15"
              />
              <select
                value={newGalImg}
                onChange={(e) => setNewGalImg(e.target.value)}
                className="px-3 py-2 rounded-lg bg-[#0E0E0F] border border-white/15"
              >
                {STUDIO_IMAGES.map((img) => (
                  <option key={img.url} value={img.url}>
                    {img.label}
                  </option>
                ))}
              </select>
              <button type="submit" className="px-4 py-2 rounded-lg bg-[#D4B47C] text-stone-950 font-semibold">
                Add to Gallery
              </button>
              <input
                type="text"
                value={newGalCaption}
                onChange={(e) => setNewGalCaption(e.target.value)}
                placeholder="Caption"
                className="sm:col-span-4 px-3 py-2 rounded-lg bg-[#0E0E0F] border border-white/15"
              />
            </form>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {gallery.map((g) => (
                <div
                  key={g.id}
                  className="p-4 rounded-xl bg-[#161618] border border-white/10 flex items-center justify-between gap-4 text-xs"
                >
                  <div>
                    <div className="font-semibold text-sm text-white">{g.title}</div>
                    <div className="text-stone-400">{g.category}</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={g.isActive}
                        onChange={async (e) => {
                          await salonApi.updateGalleryItem(g.id, { isActive: e.target.checked });
                          await syncAfterMutation('Updated gallery visibility');
                        }}
                      />
                      <span>Visible</span>
                    </label>
                    <button
                      type="button"
                      onClick={async () => {
                        await salonApi.deleteGalleryItem(g.id);
                        await syncAfterMutation('Deleted gallery item');
                      }}
                      className="p-1.5 text-red-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* REVIEWS TAB */}
        {activeTab === 'reviews' && (
          <div className="space-y-3">
            {reviews.map((r) => (
              <div
                key={r.id}
                className="p-4 rounded-xl bg-[#161618] border border-white/10 flex items-center justify-between gap-4 text-xs"
              >
                <div>
                  <div className="font-semibold text-white">
                    {r.customerName} · {r.rating}★ ({r.serviceReceived})
                  </div>
                  <p className="text-stone-400 mt-1">{r.comment}</p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={r.isApproved}
                      onChange={async (e) => {
                        await salonApi.updateReview(r.id, { isApproved: e.target.checked });
                        await syncAfterMutation('Updated review approval');
                      }}
                    />
                    <span>Approved</span>
                  </label>
                  <button
                    type="button"
                    onClick={async () => {
                      await salonApi.deleteReview(r.id);
                      await syncAfterMutation('Deleted review');
                    }}
                    className="p-1.5 text-red-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* INQUIRIES TAB */}
        {activeTab === 'inquiries' && (
          <div className="space-y-3">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[#D4B47C]" />
              <span>Submitted Contact Inquiries ({inquiries.length})</span>
            </h2>
            {inquiries.length === 0 ? (
              <div className="p-8 rounded-xl bg-[#161618] border border-white/10 text-xs text-stone-400">
                No guest inquiries submitted yet. Messages submitted from Concept A or Concept B contact forms appear here.
              </div>
            ) : (
              inquiries.map((inq) => (
                <div
                  key={inq.id}
                  className="p-4 rounded-xl bg-[#161618] border border-white/10 space-y-1.5 text-xs"
                >
                  <div className="flex flex-wrap justify-between gap-2">
                    <span className="font-semibold text-white">
                      {inq.name} · {inq.email}
                      {inq.phone ? ` · ${inq.phone}` : ''}
                    </span>
                    <span className="text-stone-400 uppercase">{inq.conceptSource}</span>
                  </div>
                  <p className="text-stone-300">{inq.message}</p>
                </div>
              ))
            )}
          </div>
        )}

        {/* FAQS TAB */}
        {activeTab === 'faqs' && (
          <div className="space-y-4">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await salonApi.createFaq({ question: newFaqQ, answer: newFaqA });
                setNewFaqQ('');
                setNewFaqA('');
                await syncAfterMutation('Added FAQ');
              }}
              className="p-4 rounded-xl bg-[#161618] border border-white/10 space-y-2.5 text-xs"
            >
              <input
                type="text"
                required
                value={newFaqQ}
                onChange={(e) => setNewFaqQ(e.target.value)}
                placeholder="FAQ Question"
                className="w-full px-3 py-2 rounded-lg bg-[#0E0E0F] border border-white/15"
              />
              <textarea
                required
                rows={2}
                value={newFaqA}
                onChange={(e) => setNewFaqA(e.target.value)}
                placeholder="Answer"
                className="w-full px-3 py-2 rounded-lg bg-[#0E0E0F] border border-white/15"
              />
              <button type="submit" className="px-4 py-2 rounded-lg bg-[#D4B47C] text-stone-950 font-semibold">
                Add FAQ
              </button>
            </form>

            {faqs.map((f) => (
              <div
                key={f.id}
                className="p-4 rounded-xl bg-[#161618] border border-white/10 flex items-start justify-between gap-4 text-xs"
              >
                <div>
                  <div className="font-semibold text-white">{f.question}</div>
                  <p className="text-stone-400 mt-1">{f.answer}</p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await salonApi.deleteFaq(f.id);
                    await syncAfterMutation('Removed FAQ');
                  }}
                  className="p-1.5 text-red-400 shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* FACILITIES, PRODUCTS & MEMBERSHIPS TAB */}
        {activeTab === 'facilities' && (
          <div className="space-y-6">
            <div className="p-5 rounded-xl bg-[#161618] border border-white/10 space-y-3">
              <div className="text-sm font-semibold">Confirmed Salon Facilities &amp; Amenities</div>
              <p className="text-xs text-stone-400">
                Only checked amenities appear on Concept A and Concept B.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {facilities.map((fac) => (
                  <label
                    key={fac.id}
                    className="flex items-center justify-between p-3.5 rounded-lg bg-[#0E0E0F] border border-white/10 cursor-pointer"
                  >
                    <div>
                      <div className="font-semibold text-white">{fac.name}</div>
                      <div className="text-stone-400">{fac.description}</div>
                    </div>
                    <input
                      type="checkbox"
                      checked={fac.isOffered}
                      onChange={async (e) => {
                        await salonApi.updateFacility(fac.id, { isOffered: e.target.checked });
                        await syncAfterMutation(`Updated facility ${fac.name}`);
                      }}
                    />
                  </label>
                ))}
              </div>
            </div>

            {/* Products & Brands */}
            <div className="p-5 rounded-xl bg-[#161618] border border-white/10 space-y-4">
              <div className="text-sm font-semibold">Studio Products &amp; Care Inventory</div>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!newProdName.trim()) return;
                  await salonApi.createProduct({
                    name: newProdName,
                    category: newProdCat,
                    brandLabel: newProdBrand,
                    description: newProdDesc || 'Studio care formulation.',
                  });
                  setNewProdName('');
                  setNewProdDesc('');
                  await syncAfterMutation('Added product to studio inventory');
                }}
                className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 text-xs"
              >
                <input
                  type="text"
                  required
                  value={newProdName}
                  onChange={(e) => setNewProdName(e.target.value)}
                  placeholder="Product Name"
                  className="px-3 py-2 rounded-lg bg-[#0E0E0F] border border-white/15"
                />
                <select
                  value={newProdCat}
                  onChange={(e) => setNewProdCat(e.target.value as any)}
                  className="px-3 py-2 rounded-lg bg-[#0E0E0F] border border-white/15"
                >
                  <option value="Hair Care">Hair Care</option>
                  <option value="Skin Care">Skin Care</option>
                  <option value="Nail Care">Nail Care</option>
                  <option value="Styling">Styling</option>
                </select>
                <input
                  type="text"
                  value={newProdBrand}
                  onChange={(e) => setNewProdBrand(e.target.value)}
                  placeholder="Brand / Line Label"
                  className="px-3 py-2 rounded-lg bg-[#0E0E0F] border border-white/15"
                />
                <button type="submit" className="px-4 py-2 rounded-lg bg-[#D4B47C] text-stone-950 font-semibold">
                  Add Product
                </button>
                <input
                  type="text"
                  value={newProdDesc}
                  onChange={(e) => setNewProdDesc(e.target.value)}
                  placeholder="Product description"
                  className="sm:col-span-4 px-3 py-2 rounded-lg bg-[#0E0E0F] border border-white/15"
                />
              </form>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {products.map((prod) => (
                  <div
                    key={prod.id}
                    className="p-3.5 rounded-lg bg-[#0E0E0F] border border-white/10 flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="font-semibold text-white">{prod.name}</div>
                      <div className="text-stone-400">
                        {prod.category} · {prod.brandLabel}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await salonApi.deleteProduct(prod.id);
                        await syncAfterMutation(`Removed ${prod.name}`);
                      }}
                      className="p-1.5 text-red-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Membership Tiers */}
            <div className="p-5 rounded-xl bg-[#161618] border border-white/10 space-y-3">
              <div className="text-sm font-semibold">Membership &amp; Loyalty Tiers (Demo Preview)</div>
              <div className="space-y-2.5 text-xs">
                {memberships.map((tier) => (
                  <div
                    key={tier.id}
                    className="p-3.5 rounded-lg bg-[#0E0E0F] border border-white/10 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <div className="font-semibold text-white">{tier.name}</div>
                      <div className="text-stone-400">
                        {tier.billingCycle} · {tier.pointsMultiplier}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <label className="flex items-center gap-1">
                        <span>$</span>
                        <input
                          type="number"
                          defaultValue={tier.priceUsd}
                          onBlur={async (e) => {
                            await salonApi.updateMembership(tier.id, { priceUsd: Number(e.target.value) });
                            await syncAfterMutation(`Updated ${tier.name} pricing`);
                          }}
                          className="w-20 px-2 py-1 rounded bg-[#161618] border border-white/15 tabular-nums"
                        />
                      </label>
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={tier.isActive}
                          onChange={async (e) => {
                            await salonApi.updateMembership(tier.id, { isActive: e.target.checked });
                            await syncAfterMutation(`Updated ${tier.name}`);
                          }}
                        />
                        <span>Active</span>
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* BUSINESS SETTINGS & HOURS TAB */}
        {activeTab === 'settings' && (
          <div className="space-y-6">
            <div className="p-6 rounded-xl bg-[#161618] border border-white/10 space-y-5 text-xs">
              <div className="text-sm font-semibold text-white">Salon Identity, About &amp; Contact</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-stone-400 mb-1">Salon Name</label>
                  <input
                    type="text"
                    value={settingsDraft.salonName}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, salonName: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-[#0E0E0F] border border-white/15"
                  />
                </div>
                <div>
                  <label className="block text-stone-400 mb-1">Tagline</label>
                  <input
                    type="text"
                    value={settingsDraft.tagline}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, tagline: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-[#0E0E0F] border border-white/15"
                  />
                </div>
                <div>
                  <label className="block text-stone-400 mb-1">Phone</label>
                  <input
                    type="text"
                    value={settingsDraft.phone}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, phone: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-[#0E0E0F] border border-white/15"
                  />
                </div>
                <div>
                  <label className="block text-stone-400 mb-1">Email</label>
                  <input
                    type="text"
                    value={settingsDraft.email}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, email: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-[#0E0E0F] border border-white/15"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-stone-400 mb-1">Street Address</label>
                  <input
                    type="text"
                    value={settingsDraft.address}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, address: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-[#0E0E0F] border border-white/15"
                  />
                </div>
                <div>
                  <label className="block text-stone-400 mb-1">Concept A Hero Headline</label>
                  <input
                    type="text"
                    value={settingsDraft.heroConceptA.headline}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        heroConceptA: { ...settingsDraft.heroConceptA, headline: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-[#0E0E0F] border border-white/15"
                  />
                </div>
                <div>
                  <label className="block text-stone-400 mb-1">Concept B Hero Headline</label>
                  <input
                    type="text"
                    value={settingsDraft.heroConceptB.headline}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        heroConceptB: { ...settingsDraft.heroConceptB, headline: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-[#0E0E0F] border border-white/15"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-stone-400 mb-1">About the Salon Story</label>
                  <textarea
                    rows={2}
                    value={settingsDraft.about.story}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        about: { ...settingsDraft.about, story: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-[#0E0E0F] border border-white/15"
                  />
                </div>
                <div className="flex flex-wrap gap-6 sm:col-span-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settingsDraft.giftCardDemoEnabled}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, giftCardDemoEnabled: e.target.checked })
                      }
                    />
                    <span>Show Digital Gift Card Preview</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settingsDraft.loyaltyDemoEnabled}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, loyaltyDemoEnabled: e.target.checked })
                      }
                    />
                    <span>Show Membership &amp; Loyalty Section</span>
                  </label>
                </div>
              </div>

              <div className="pt-4 border-t border-white/10 space-y-2.5">
                <div className="text-sm font-semibold text-white">Weekly Business Hours &amp; Breaks</div>
                {settingsDraft.businessHours.map((bh, idx) => (
                  <div
                    key={bh.day}
                    className="grid grid-cols-2 sm:grid-cols-6 gap-2 items-center p-2.5 rounded-lg bg-[#0E0E0F] border border-white/10"
                  >
                    <span className="font-medium text-white">{bh.day}</span>
                    <input
                      type="time"
                      value={bh.openTime}
                      disabled={bh.isClosed}
                      onChange={(e) => {
                        const next = [...settingsDraft.businessHours];
                        next[idx] = { ...bh, openTime: e.target.value };
                        setSettingsDraft({ ...settingsDraft, businessHours: next });
                      }}
                      className="px-2 py-1 rounded bg-[#161618] border border-white/15 tabular-nums"
                    />
                    <input
                      type="time"
                      value={bh.closeTime}
                      disabled={bh.isClosed}
                      onChange={(e) => {
                        const next = [...settingsDraft.businessHours];
                        next[idx] = { ...bh, closeTime: e.target.value };
                        setSettingsDraft({ ...settingsDraft, businessHours: next });
                      }}
                      className="px-2 py-1 rounded bg-[#161618] border border-white/15 tabular-nums"
                    />
                    <input
                      type="time"
                      value={bh.breakStart || ''}
                      disabled={bh.isClosed}
                      title="Break Start"
                      onChange={(e) => {
                        const next = [...settingsDraft.businessHours];
                        next[idx] = { ...bh, breakStart: e.target.value || undefined };
                        setSettingsDraft({ ...settingsDraft, businessHours: next });
                      }}
                      className="px-2 py-1 rounded bg-[#161618] border border-white/15 tabular-nums"
                    />
                    <input
                      type="time"
                      value={bh.breakEnd || ''}
                      disabled={bh.isClosed}
                      title="Break End"
                      onChange={(e) => {
                        const next = [...settingsDraft.businessHours];
                        next[idx] = { ...bh, breakEnd: e.target.value || undefined };
                        setSettingsDraft({ ...settingsDraft, businessHours: next });
                      }}
                      className="px-2 py-1 rounded bg-[#161618] border border-white/15 tabular-nums"
                    />
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={bh.isClosed}
                        onChange={(e) => {
                          const next = [...settingsDraft.businessHours];
                          next[idx] = { ...bh, isClosed: e.target.checked };
                          setSettingsDraft({ ...settingsDraft, businessHours: next });
                        }}
                      />
                      <span>Closed</span>
                    </label>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={async () => {
                  await salonApi.updateSettings(settingsDraft);
                  await syncAfterMutation('Saved business settings and hours');
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#D4B47C] text-stone-950 font-semibold text-xs"
              >
                <Save className="w-4 h-4" />
                <span>Save All Settings</span>
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
