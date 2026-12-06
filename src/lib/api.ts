import type {
  AvailabilityResponse,
  BookingRecord,
  ConceptVariant,
  ReviewItem,
  SalonPublicPayload,
} from '../types/salon';

const TOKEN_KEY = 'diginest_salon_admin_token';

export function getAdminToken(): string | null {
  try {
    return sessionStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAdminToken(token: string | null): void {
  try {
    if (token) {
      sessionStorage.setItem(TOKEN_KEY, token);
    } else {
      sessionStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

async function apiFetch<T>(url: string, options: RequestInit = {}): Promise<T> {
  const token = getAdminToken();
  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(url, {
    ...options,
    headers,
    credentials: 'include',
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const salonApi = {
  getPublicData: () => apiFetch<SalonPublicPayload>('/api/salon-data'),

  getAvailability: (date: string, serviceId?: string, staffId?: string) => {
    const params = new URLSearchParams({ date });
    if (serviceId) params.set('serviceId', serviceId);
    if (staffId) params.set('staffId', staffId);
    return apiFetch<AvailabilityResponse>(`/api/availability?${params.toString()}`);
  },

  createBooking: (payload: {
    serviceId: string;
    staffId: string;
    date: string;
    timeSlot: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    whatsappNumber?: string;
    specialRequests?: string;
    conceptSource: ConceptVariant;
  }) =>
    apiFetch<{ booking: BookingRecord }>('/api/bookings', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  lookupBooking: (ref: string, email: string) =>
    apiFetch<{ booking: BookingRecord }>(
      `/api/bookings/lookup?ref=${encodeURIComponent(ref)}&email=${encodeURIComponent(email)}`,
    ),

  manageBooking: (payload: {
    bookingRef: string;
    customerEmail: string;
    action: 'cancel' | 'reschedule';
    newDate?: string;
    newTimeSlot?: string;
  }) =>
    apiFetch<{ booking: BookingRecord }>('/api/bookings/manage', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  submitReview: (payload: {
    customerName: string;
    serviceReceived: string;
    rating: number;
    comment: string;
  }) =>
    apiFetch<{ review: ReviewItem }>('/api/reviews', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  submitInquiry: (payload: {
    name: string;
    email: string;
    phone?: string;
    message: string;
    conceptSource: ConceptVariant;
  }) =>
    apiFetch<{ inquiry: { id: string } }>('/api/inquiries', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Admin auth
  login: async (email: string, password: string) => {
    const res = await apiFetch<{
      token: string;
      user: { id: string; email: string; name: string; role: string };
    }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setAdminToken(res.token);
    return res.user;
  },

  logout: async () => {
    await apiFetch<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }).catch(() => undefined);
    setAdminToken(null);
  },

  me: () =>
    apiFetch<{ user: { id: string; email: string; name: string; role: string } }>('/api/auth/me'),

  // Admin state & mutations
  getAdminState: () => apiFetch<any>('/api/admin/state'),
  updateSettings: (data: any) =>
    apiFetch('/api/admin/settings', { method: 'PUT', body: JSON.stringify(data) }),
  createCategory: (data: any) =>
    apiFetch('/api/admin/categories', { method: 'POST', body: JSON.stringify(data) }),
  updateCategory: (id: string, data: any) =>
    apiFetch(`/api/admin/categories/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  createService: (data: any) =>
    apiFetch('/api/admin/services', { method: 'POST', body: JSON.stringify(data) }),
  updateService: (id: string, data: any) =>
    apiFetch(`/api/admin/services/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteService: (id: string) =>
    apiFetch(`/api/admin/services/${id}`, { method: 'DELETE' }),
  createStaff: (data: any) =>
    apiFetch('/api/admin/staff', { method: 'POST', body: JSON.stringify(data) }),
  updateStaff: (id: string, data: any) =>
    apiFetch(`/api/admin/staff/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteStaff: (id: string) =>
    apiFetch(`/api/admin/staff/${id}`, { method: 'DELETE' }),
  updateBooking: (id: string, data: any) =>
    apiFetch(`/api/admin/bookings/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteBooking: (id: string) =>
    apiFetch(`/api/admin/bookings/${id}`, { method: 'DELETE' }),
  createOffer: (data: any) =>
    apiFetch('/api/admin/offers', { method: 'POST', body: JSON.stringify(data) }),
  updateOffer: (id: string, data: any) =>
    apiFetch(`/api/admin/offers/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteOffer: (id: string) =>
    apiFetch(`/api/admin/offers/${id}`, { method: 'DELETE' }),
  createGalleryItem: (data: any) =>
    apiFetch('/api/admin/gallery', { method: 'POST', body: JSON.stringify(data) }),
  updateGalleryItem: (id: string, data: any) =>
    apiFetch(`/api/admin/gallery/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteGalleryItem: (id: string) =>
    apiFetch(`/api/admin/gallery/${id}`, { method: 'DELETE' }),
  updateReview: (id: string, data: any) =>
    apiFetch(`/api/admin/reviews/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteReview: (id: string) =>
    apiFetch(`/api/admin/reviews/${id}`, { method: 'DELETE' }),
  createFaq: (data: any) =>
    apiFetch('/api/admin/faqs', { method: 'POST', body: JSON.stringify(data) }),
  updateFaq: (id: string, data: any) =>
    apiFetch(`/api/admin/faqs/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteFaq: (id: string) =>
    apiFetch(`/api/admin/faqs/${id}`, { method: 'DELETE' }),
  updateFacility: (id: string, data: any) =>
    apiFetch(`/api/admin/facilities/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  createProduct: (data: any) =>
    apiFetch('/api/admin/products', { method: 'POST', body: JSON.stringify(data) }),
  updateProduct: (id: string, data: any) =>
    apiFetch(`/api/admin/products/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteProduct: (id: string) =>
    apiFetch(`/api/admin/products/${id}`, { method: 'DELETE' }),
  updateMembership: (id: string, data: any) =>
    apiFetch(`/api/admin/memberships/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
};
