import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { Download, LogOut, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import { auth, authFetch, logOut, signInWithGoogle } from '../lib/firebase';
import { useSiteData } from '../context/SiteContext';
import { usePageSeo } from '../utils/seo';
import {
  GALLERY_CATEGORIES,
  MENU_CATEGORIES,
  type AppUser,
  type BookingItem,
  type ContactMessageItem,
  type GalleryItem,
  type MenuItem,
  type ServiceItem,
  type SiteSettings,
  type TestimonialItem,
} from '../types';
import { ResilientImage } from '../components/ResilientImage';
import { ImageUploaderField } from '../components/ImageUploaderField';

type AdminTab =
  | 'overview'
  | 'bookings'
  | 'messages'
  | 'menu'
  | 'gallery'
  | 'testimonials'
  | 'services'
  | 'settings';

interface OverviewStats {
  totalEnquiries: number;
  newBookings: number;
  confirmedBookings: number;
  pendingEnquiries: number;
  unreadMessages: number;
}

export function AdminPage() {
  usePageSeo(
    'Admin Dashboard – Zaffran Hospitality',
    'Administrator portal for managing catering enquiries, menus, gallery photography, testimonials, services, and contact settings.',
    '/admin'
  );

  const { refreshSiteData } = useSiteData();
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [appUser, setAppUser] = useState<AppUser | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [loadingData, setLoadingData] = useState(false);
  const [exportingCsv, setExportingCsv] = useState(false);
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [stats, setStats] = useState<OverviewStats>({
    totalEnquiries: 0,
    newBookings: 0,
    confirmedBookings: 0,
    pendingEnquiries: 0,
    unreadMessages: 0,
  });
  const [bookingsList, setBookingsList] = useState<BookingItem[]>([]);
  const [messagesList, setMessagesList] = useState<ContactMessageItem[]>([]);
  const [servicesList, setServicesList] = useState<ServiceItem[]>([]);
  const [menuList, setMenuList] = useState<MenuItem[]>([]);
  const [galleryList, setGalleryList] = useState<GalleryItem[]>([]);
  const [testimonialsList, setTestimonialsList] = useState<TestimonialItem[]>([]);
  const [settingsForm, setSettingsForm] = useState<SiteSettings | null>(null);
  const [usersList, setUsersList] = useState<AppUser[]>([]);

  // Filters & active editors
  const [bookingStatusFilter, setBookingStatusFilter] = useState('all');
  const [bookingSearch, setBookingSearch] = useState('');
  const [editingBookingId, setEditingBookingId] = useState<number | null>(null);
  const [bookingDraftStatus, setBookingDraftStatus] = useState('new');
  const [bookingDraftNotes, setBookingDraftNotes] = useState('');

  // Menu form state
  const [editingMenuId, setEditingMenuId] = useState<number | null>(null);
  const [menuForm, setMenuForm] = useState({
    name: '',
    category: MENU_CATEGORIES[0] as string,
    description: '',
    samplePrice: 'Sample Price · Editable',
    isVegetarian: false,
    isSignature: false,
    isAvailable: true,
    imageUrl: '/src/assets/images/dish_wazwan_trami_1796972292557.jpg',
  });

  // Gallery form state
  const [editingGalleryId, setEditingGalleryId] = useState<number | null>(null);
  const [galleryForm, setGalleryForm] = useState({
    title: '',
    category: GALLERY_CATEGORIES[0] as string,
    caption: '',
    imageUrl: '',
  });

  // Testimonial form state
  const [editingTestimonialId, setEditingTestimonialId] = useState<number | null>(null);
  const [testimonialForm, setTestimonialForm] = useState({
    clientName: '',
    eventType: '',
    eventLocation: 'Srinagar, Kashmir',
    quote: '',
    isDemo: false,
    isPublished: true,
  });

  // Service editor state
  const [editingService, setEditingService] = useState<ServiceItem | null>(null);
  const [serviceHighlightsText, setServiceHighlightsText] = useState('');

  const showToast = (type: 'success' | 'error', text: string) => {
    setBanner({ type, text });
  };

  const loadAdminOverview = useCallback(async () => {
    setLoadingData(true);
    try {
      const meRes = await authFetch('/api/auth/me');
      const meData = await meRes.json();
      if (!meRes.ok) {
        throw new Error(meData.error || 'Unable to verify account.');
      }
      setAppUser(meData.user);

      if (meData.user.role !== 'admin') {
        setAuthError(
          `Signed in as ${meData.user.email} (Viewer). Administrator privileges are required to access the dashboard.`
        );
        setLoadingData(false);
        return;
      }

      setAuthError(null);
      const res = await authFetch('/api/admin/overview');
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to load admin overview.');
      }
      setStats(data.stats);
      setBookingsList(data.bookings);
      setMessagesList(data.messages);
      setServicesList(data.services);
      setMenuList(data.menuItems);
      setGalleryList(data.galleryItems);
      setTestimonialsList(data.testimonials);
      setSettingsForm(data.settings);
      setUsersList(data.users);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to load dashboard.');
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      if (user) {
        void loadAdminOverview();
      } else {
        setAppUser(null);
        setAuthError(null);
      }
    });
    return () => unsub();
  }, [loadAdminOverview]);

  const handleSignIn = async () => {
    setAuthError(null);
    setSigningIn(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in cancelled or failed.');
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await logOut();
    setAppUser(null);
    setBanner(null);
  };

  const filteredBookings = useMemo(() => {
    const q = bookingSearch.trim().toLowerCase();
    return bookingsList.filter((b) => {
      if (bookingStatusFilter !== 'all' && b.status !== bookingStatusFilter) return false;
      if (
        q &&
        !b.customerName.toLowerCase().includes(q) &&
        !b.referenceNumber.toLowerCase().includes(q) &&
        !b.email.toLowerCase().includes(q) &&
        !b.eventLocation.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [bookingsList, bookingStatusFilter, bookingSearch]);

  // Booking actions
  const handleSaveBookingUpdate = async (id: number) => {
    try {
      const res = await authFetch(`/api/admin/bookings/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: bookingDraftStatus, adminNotes: bookingDraftNotes }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update booking.');
      setEditingBookingId(null);
      await loadAdminOverview();
      showToast('success', `Booking ${data.booking.referenceNumber} updated.`);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const handleDeleteBooking = async (id: number) => {
    try {
      const res = await authFetch(`/api/admin/bookings/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete booking.');
      await loadAdminOverview();
      showToast('success', 'Booking enquiry deleted.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const handleExportBookingsCsv = async (useActiveFilters: boolean) => {
    setExportingCsv(true);
    try {
      const params = new URLSearchParams();
      if (useActiveFilters) {
        if (bookingStatusFilter !== 'all') params.set('status', bookingStatusFilter);
        if (bookingSearch.trim()) params.set('q', bookingSearch.trim());
      }
      const query = params.toString();
      const res = await authFetch(
        `/api/admin/bookings/export.csv${query ? `?${query}` : ''}`
      );
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Unable to export booking enquiries.');
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const dateSlug = new Date().toISOString().split('T')[0];
      const suffix = useActiveFilters && query ? '-filtered' : '';
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `zaffran-hospitality-bookings${suffix}-${dateSlug}.csv`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      const count = useActiveFilters ? filteredBookings.length : bookingsList.length;
      showToast('success', `Exported ${count} catering enquiry record(s) to CSV.`);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'CSV export failed.');
    } finally {
      setExportingCsv(false);
    }
  };

  // Contact message actions
  const handleMessageStatus = async (id: number, status: string) => {
    try {
      const res = await authFetch(`/api/admin/messages/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error('Unable to update message status.');
      await loadAdminOverview();
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const handleDeleteMessage = async (id: number) => {
    try {
      const res = await authFetch(`/api/admin/messages/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Unable to delete message.');
      await loadAdminOverview();
      showToast('success', 'Contact message deleted.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  // Menu actions
  const handleMenuSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = editingMenuId ? `/api/admin/menu/${editingMenuId}` : '/api/admin/menu';
      const method = editingMenuId ? 'PATCH' : 'POST';
      const res = await authFetch(url, {
        method,
        body: JSON.stringify(menuForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to save dish.');
      setEditingMenuId(null);
      setMenuForm({
        name: '',
        category: MENU_CATEGORIES[0],
        description: '',
        samplePrice: 'Sample Price · Editable',
        isVegetarian: false,
        isSignature: false,
        isAvailable: true,
        imageUrl: '/src/assets/images/dish_wazwan_trami_1796972292557.jpg',
      });
      await Promise.all([loadAdminOverview(), refreshSiteData()]);
      showToast('success', 'Menu dish saved.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Unable to save dish.');
    }
  };

  const handleDeleteMenu = async (id: number) => {
    try {
      const res = await authFetch(`/api/admin/menu/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Unable to delete dish.');
      await Promise.all([loadAdminOverview(), refreshSiteData()]);
      showToast('success', 'Menu dish removed.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Unable to delete dish.');
    }
  };

  // Gallery actions
  const handleGallerySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = editingGalleryId
        ? `/api/admin/gallery/${editingGalleryId}`
        : '/api/admin/gallery';
      const method = editingGalleryId ? 'PATCH' : 'POST';
      const res = await authFetch(url, {
        method,
        body: JSON.stringify(galleryForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to save gallery photograph.');
      setEditingGalleryId(null);
      setGalleryForm({
        title: '',
        category: GALLERY_CATEGORIES[0],
        caption: '',
        imageUrl: '',
      });
      await Promise.all([loadAdminOverview(), refreshSiteData()]);
      showToast('success', 'Gallery photograph saved.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Unable to save photograph.');
    }
  };

  const handleDeleteGallery = async (id: number) => {
    try {
      const res = await authFetch(`/api/admin/gallery/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Unable to delete photograph.');
      await Promise.all([loadAdminOverview(), refreshSiteData()]);
      showToast('success', 'Gallery photograph removed.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Unable to remove photograph.');
    }
  };

  // Testimonials actions
  const handleTestimonialSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = editingTestimonialId
        ? `/api/admin/testimonials/${editingTestimonialId}`
        : '/api/admin/testimonials';
      const method = editingTestimonialId ? 'PATCH' : 'POST';
      const res = await authFetch(url, {
        method,
        body: JSON.stringify(testimonialForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to save testimonial.');
      setEditingTestimonialId(null);
      setTestimonialForm({
        clientName: '',
        eventType: '',
        eventLocation: 'Srinagar, Kashmir',
        quote: '',
        isDemo: false,
        isPublished: true,
      });
      await Promise.all([loadAdminOverview(), refreshSiteData()]);
      showToast('success', 'Testimonial saved.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Unable to save testimonial.');
    }
  };

  const handleDeleteTestimonial = async (id: number) => {
    try {
      const res = await authFetch(`/api/admin/testimonials/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Unable to delete testimonial.');
      await Promise.all([loadAdminOverview(), refreshSiteData()]);
      showToast('success', 'Testimonial removed.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  // Service save
  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingService) return;
    try {
      const highlights = serviceHighlightsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      const res = await authFetch(`/api/admin/services/${editingService.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          ...editingService,
          highlights,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to update service.');
      setEditingService(null);
      await Promise.all([loadAdminOverview(), refreshSiteData()]);
      showToast('success', 'Service updated.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Service update failed.');
    }
  };

  // Settings save
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settingsForm) return;
    try {
      const res = await authFetch('/api/admin/settings', {
        method: 'PATCH',
        body: JSON.stringify(settingsForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to save website settings.');
      setSettingsForm(data.settings);
      await refreshSiteData();
      showToast('success', 'Website content & contact settings saved.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Settings update failed.');
    }
  };

  // User role toggle
  const handleToggleUserRole = async (userItem: AppUser) => {
    const nextRole = userItem.role === 'admin' ? 'viewer' : 'admin';
    try {
      const res = await authFetch(`/api/admin/users/${userItem.id}/role`, {
        method: 'PATCH',
        body: JSON.stringify({ role: nextRole }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to update role.');
      await loadAdminOverview();
      showToast('success', `${userItem.email} role updated to ${nextRole}.`);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Role update failed.');
    }
  };

  // Auth Gate UI
  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F8F4EA] flex items-center justify-center p-6">
        <p className="text-sm text-[#171717]/70">Checking administrator session...</p>
      </div>
    );
  }

  if (!firebaseUser || appUser?.role !== 'admin') {
    return (
      <div className="min-h-screen bg-[#F8F4EA] flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-[#EFE9DA] border border-[#C8A45D]/40 p-8 sm:p-10 space-y-6">
          <div className="space-y-2">
            <p className="text-xs tracking-[0.2em] uppercase text-[#641E2B] font-semibold">
              Zaffran Hospitality
            </p>
            <h1 className="font-serif text-3xl text-[#171717]">Administrator Portal</h1>
            <p className="text-sm text-[#171717]/75 leading-relaxed">
              Sign in with your authorized Google account to manage bookings, menus, gallery photographs, testimonials, and business settings.
            </p>
          </div>

          {authError && (
            <div
              role="alert"
              className="p-4 bg-[#641E2B]/10 border border-[#641E2B] text-xs text-[#641E2B] leading-relaxed"
            >
              {authError}
            </div>
          )}

          {!firebaseUser ? (
            <button
              type="button"
              disabled={signingIn}
              onClick={handleSignIn}
              className="w-full py-3.5 px-6 bg-[#641E2B] text-[#F8F4EA] text-sm font-semibold hover:bg-[#4B141E] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {signingIn ? 'Opening Google Sign-In...' : 'Sign in with Google'}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSignOut}
              className="w-full py-3 px-6 border border-[#641E2B] text-[#641E2B] text-sm font-semibold hover:bg-[#641E2B] hover:text-[#F8F4EA] transition-colors cursor-pointer"
            >
              Sign Out &amp; Switch Account
            </button>
          )}

          <div className="pt-4 border-t border-[#171717]/10 flex items-center justify-between text-xs text-[#171717]/65">
            <span>Role-based access enforced</span>
            <Link to="/" className="text-[#641E2B] font-medium hover:underline">
              Return to Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const tabs: { id: AdminTab; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'bookings', label: `Bookings (${bookingsList.length})` },
    { id: 'messages', label: `Messages (${messagesList.length})` },
    { id: 'menu', label: `Menu (${menuList.length})` },
    { id: 'gallery', label: `Gallery (${galleryList.length})` },
    { id: 'testimonials', label: 'Testimonials' },
    { id: 'services', label: 'Services' },
    { id: 'settings', label: 'Content & Contact' },
  ];

  return (
    <div className="min-h-screen bg-[#F8F4EA] text-[#171717]">
      {/* Admin Top Header */}
      <header className="bg-[#171717] text-[#F8F4EA] border-b border-[#C8A45D]/35">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <Link to="/" className="font-serif text-xl text-[#C8A45D] whitespace-nowrap">
              ZAFFRAN HOSPITALITY
            </Link>
            <span className="hidden sm:inline text-xs text-[#F8F4EA]/60 whitespace-nowrap">
              Admin Dashboard
            </span>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <span className="hidden md:inline text-xs text-[#F8F4EA]/75 truncate max-w-[200px]">
              {appUser.email}
            </span>
            <Link
              to="/"
              className="px-3 py-1.5 border border-[#C8A45D]/40 text-xs text-[#F8F4EA] hover:border-[#C8A45D] transition-colors whitespace-nowrap"
            >
              View Site
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#641E2B] text-[#F8F4EA] text-xs font-medium hover:bg-[#4B141E] transition-colors cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Admin Section Tabs */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-1 overflow-x-auto border-t border-[#F8F4EA]/10">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-3 text-xs font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === tab.id
                  ? 'border-[#C8A45D] text-[#C8A45D]'
                  : 'border-transparent text-[#F8F4EA]/75 hover:text-[#F8F4EA]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {banner && (
          <div
            role="status"
            className={`p-4 border text-sm flex items-center justify-between gap-4 ${
              banner.type === 'success'
                ? 'bg-[#EFE9DA] border-[#C8A45D] text-[#171717]'
                : 'bg-[#641E2B]/10 border-[#641E2B] text-[#641E2B]'
            }`}
          >
            <span>{banner.text}</span>
            <button
              type="button"
              onClick={() => setBanner(null)}
              className="text-xs font-semibold underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {loadingData && (
          <p className="text-sm text-[#171717]/65">Refreshing hospitality records...</p>
        )}

        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {[
                { label: 'Total Enquiries', value: stats.totalEnquiries },
                { label: 'New Booking Requests', value: stats.newBookings },
                { label: 'Pending Enquiries', value: stats.pendingEnquiries },
                { label: 'Confirmed Bookings', value: stats.confirmedBookings },
                { label: 'Unread Contact Messages', value: stats.unreadMessages },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="bg-[#EFE9DA] border border-[#C8A45D]/35 p-6 space-y-1"
                >
                  <p className="text-xs text-[#171717]/70">{kpi.label}</p>
                  <p className="font-serif text-4xl font-semibold text-[#641E2B] tabular-nums">
                    {kpi.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-[#EFE9DA] border border-[#C8A45D]/35 p-6 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-serif text-2xl text-[#171717]">Recent Booking Enquiries</h2>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      disabled={exportingCsv || bookingsList.length === 0}
                      onClick={() => handleExportBookingsCsv(false)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#641E2B]/40 text-xs font-semibold text-[#641E2B] hover:border-[#641E2B] disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{exportingCsv ? 'Exporting...' : 'Export CSV'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('bookings')}
                      className="text-xs font-semibold text-[#641E2B] hover:underline cursor-pointer whitespace-nowrap"
                    >
                      Manage All
                    </button>
                  </div>
                </div>
                {bookingsList.length === 0 ? (
                  <p className="text-sm text-[#171717]/65">
                    No event enquiries submitted yet. Submissions from the Book Event page appear here immediately.
                  </p>
                ) : (
                  <div className="divide-y divide-[#171717]/10">
                    {bookingsList.slice(0, 5).map((b) => (
                      <div key={b.id} className="py-3 flex items-center justify-between gap-4">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#171717] truncate">
                            {b.customerName}
                            <span className="mx-1.5 text-[#171717]/40">·</span>
                            <span className="text-xs font-normal text-[#641E2B] tabular-nums">
                              {b.referenceNumber}
                            </span>
                          </p>
                          <p className="text-xs text-[#171717]/70 truncate">
                            {b.eventType} · {b.eventDate} · {b.guestCount} guests
                          </p>
                        </div>
                        <span className="text-xs font-semibold uppercase text-[#641E2B] shrink-0">
                          {b.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-[#EFE9DA] border border-[#C8A45D]/35 p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-2xl text-[#171717]">Authorized Admin Team</h2>
                  <ShieldCheck className="w-5 h-5 text-[#641E2B]" aria-hidden="true" />
                </div>
                <div className="divide-y divide-[#171717]/10">
                  {usersList.map((u) => (
                    <div key={u.id} className="py-3 flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#171717] truncate">{u.email}</p>
                        <p className="text-xs text-[#171717]/65">
                          Role: <strong className="uppercase">{u.role}</strong>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleToggleUserRole(u)}
                        className="px-3 py-1.5 border border-[#641E2B]/40 text-xs font-medium text-[#641E2B] hover:border-[#641E2B] cursor-pointer whitespace-nowrap"
                      >
                        {u.role === 'admin' ? 'Set Viewer' : 'Make Admin'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* BOOKINGS TAB */}
        {activeTab === 'bookings' && (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <h2 className="font-serif text-3xl text-[#171717]">
                Booking &amp; Catering Enquiries
              </h2>
              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="search"
                  value={bookingSearch}
                  onChange={(e) => setBookingSearch(e.target.value)}
                  placeholder="Search reference, customer, location..."
                  className="px-3.5 py-2 bg-[#EFE9DA] border border-[#C8A45D]/40 text-sm focus:outline-none focus:border-[#641E2B]"
                />
                <select
                  value={bookingStatusFilter}
                  onChange={(e) => setBookingStatusFilter(e.target.value)}
                  aria-label="Filter bookings by status"
                  className="px-3.5 py-2 bg-[#EFE9DA] border border-[#C8A45D]/40 text-sm focus:outline-none focus:border-[#641E2B]"
                >
                  <option value="all">All Statuses</option>
                  <option value="new">New</option>
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
                {(bookingStatusFilter !== 'all' || bookingSearch.trim() !== '') && (
                  <button
                    type="button"
                    disabled={exportingCsv || filteredBookings.length === 0}
                    onClick={() => handleExportBookingsCsv(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#641E2B] bg-[#F8F4EA] text-[#641E2B] text-xs font-semibold hover:bg-[#641E2B] hover:text-[#F8F4EA] disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Export Filtered ({filteredBookings.length})</span>
                  </button>
                )}
                <button
                  type="button"
                  disabled={exportingCsv || bookingsList.length === 0}
                  onClick={() => handleExportBookingsCsv(false)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#641E2B] text-[#F8F4EA] text-xs font-semibold hover:bg-[#4B141E] disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5 text-[#C8A45D]" aria-hidden="true" />
                  <span>
                    {exportingCsv ? 'Exporting...' : `Export All CSV (${bookingsList.length})`}
                  </span>
                </button>
              </div>
            </div>

            {filteredBookings.length === 0 ? (
              <div className="p-10 bg-[#EFE9DA] border border-[#C8A45D]/35 text-center text-sm text-[#171717]/70">
                No matching booking enquiries found.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredBookings.map((b) => {
                  const isEditing = editingBookingId === b.id;
                  return (
                    <div
                      key={b.id}
                      className="bg-[#EFE9DA] border border-[#C8A45D]/35 p-6 space-y-4"
                    >
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#171717]/10 pb-4">
                        <div className="space-y-1">
                          <p className="text-xs text-[#641E2B] font-semibold tabular-nums">
                            {b.referenceNumber} · Status: {b.status.toUpperCase()}
                          </p>
                          <h3 className="font-serif text-2xl text-[#171717]">
                            {b.customerName} — {b.eventType}
                          </h3>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingBookingId(isEditing ? null : b.id);
                              setBookingDraftStatus(b.status);
                              setBookingDraftNotes(b.adminNotes || '');
                            }}
                            className="px-4 py-2 bg-[#641E2B] text-[#F8F4EA] text-xs font-semibold hover:bg-[#4B141E] cursor-pointer"
                          >
                            {isEditing ? 'Close Editor' : 'Manage Status'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteBooking(b.id)}
                            aria-label={`Delete booking ${b.referenceNumber}`}
                            className="px-3 py-2 border border-[#641E2B]/40 text-[#641E2B] text-xs hover:bg-[#641E2B] hover:text-[#F8F4EA] transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                        <div>
                          <span className="text-[#171717]/60 block">Phone &amp; Email</span>
                          <span className="font-medium text-[#171717] block">{b.phone}</span>
                          <span className="text-[#171717]/80 block">{b.email}</span>
                        </div>
                        <div>
                          <span className="text-[#171717]/60 block">Event Date &amp; Location</span>
                          <span className="font-medium text-[#171717] tabular-nums block">
                            {b.eventDate}
                          </span>
                          <span className="text-[#171717]/80 block">{b.eventLocation}</span>
                        </div>
                        <div>
                          <span className="text-[#171717]/60 block">Guests &amp; Cuisine</span>
                          <span className="font-medium text-[#171717] tabular-nums block">
                            {b.guestCount} Guests
                          </span>
                          <span className="text-[#171717]/80 block">{b.preferredCuisine}</span>
                        </div>
                        <div>
                          <span className="text-[#171717]/60 block">Estimated Budget</span>
                          <span className="font-medium text-[#171717] block">
                            {b.estimatedBudget}
                          </span>
                        </div>
                      </div>

                      {b.additionalRequirements && (
                        <p className="text-xs text-[#171717]/80 bg-[#F8F4EA] p-3 border border-[#C8A45D]/25">
                          <strong>Client Notes:</strong> {b.additionalRequirements}
                        </p>
                      )}

                      {b.adminNotes && !isEditing && (
                        <p className="text-xs text-[#641E2B] bg-[#F8F4EA] p-3 border border-[#641E2B]/25">
                          <strong>Internal Admin Notes:</strong> {b.adminNotes}
                        </p>
                      )}

                      {isEditing && (
                        <div className="pt-4 border-t border-[#171717]/10 grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                          <div className="space-y-1">
                            <label className="block text-xs font-semibold">Booking Status</label>
                            <select
                              value={bookingDraftStatus}
                              onChange={(e) => setBookingDraftStatus(e.target.value)}
                              className="w-full px-3 py-2 bg-[#F8F4EA] border border-[#C8A45D]/40 text-sm"
                            >
                              <option value="new">New</option>
                              <option value="pending">Pending</option>
                              <option value="confirmed">Confirmed</option>
                              <option value="completed">Completed</option>
                              <option value="cancelled">Cancelled</option>
                            </select>
                          </div>
                          <div className="md:col-span-2 flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
                            <div className="flex-1 space-y-1">
                              <label className="block text-xs font-semibold">
                                Internal Planner Notes
                              </label>
                              <input
                                type="text"
                                value={bookingDraftNotes}
                                onChange={(e) => setBookingDraftNotes(e.target.value)}
                                placeholder="Add tasting date, quote notes, follow-up status..."
                                className="w-full px-3 py-2 bg-[#F8F4EA] border border-[#C8A45D]/40 text-sm"
                              />
                            </div>
                            <button
                              type="button"
                              onClick={() => handleSaveBookingUpdate(b.id)}
                              className="px-5 py-2 bg-[#641E2B] text-[#F8F4EA] text-xs font-semibold hover:bg-[#4B141E] cursor-pointer whitespace-nowrap"
                            >
                              Save Update
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* MESSAGES TAB */}
        {activeTab === 'messages' && (
          <div className="space-y-6">
            <h2 className="font-serif text-3xl text-[#171717]">Contact Desk Messages</h2>
            {messagesList.length === 0 ? (
              <div className="p-10 bg-[#EFE9DA] border border-[#C8A45D]/35 text-center text-sm text-[#171717]/70">
                No contact desk messages yet.
              </div>
            ) : (
              <div className="space-y-4">
                {messagesList.map((m) => (
                  <div
                    key={m.id}
                    className="bg-[#EFE9DA] border border-[#C8A45D]/35 p-6 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <p className="text-xs text-[#641E2B] font-semibold tabular-nums">
                          {m.referenceNumber} · {m.status.toUpperCase()}
                        </p>
                        <h3 className="font-serif text-2xl text-[#171717]">{m.subject}</h3>
                        <p className="text-xs text-[#171717]/70">
                          {m.name} · {m.email} · {m.phone}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <select
                          value={m.status}
                          onChange={(e) => handleMessageStatus(m.id, e.target.value)}
                          aria-label="Message status"
                          className="px-3 py-1.5 bg-[#F8F4EA] border border-[#C8A45D]/40 text-xs"
                        >
                          <option value="unread">Unread</option>
                          <option value="read">Read</option>
                          <option value="replied">Replied</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => handleDeleteMessage(m.id)}
                          aria-label="Delete message"
                          className="p-2 border border-[#641E2B]/40 text-[#641E2B] hover:bg-[#641E2B] hover:text-[#F8F4EA] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <p className="text-sm text-[#171717]/85 leading-relaxed bg-[#F8F4EA] p-4 border border-[#C8A45D]/20">
                      {m.message}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* MENU MANAGEMENT TAB */}
        {activeTab === 'menu' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleMenuSubmit}
              className="lg:col-span-5 bg-[#EFE9DA] border border-[#C8A45D]/35 p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl text-[#171717]">
                  {editingMenuId ? 'Edit Dish' : 'Add New Menu Dish'}
                </h2>
                {editingMenuId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingMenuId(null);
                      setMenuForm({
                        name: '',
                        category: MENU_CATEGORIES[0],
                        description: '',
                        samplePrice: 'Sample Price · Editable',
                        isVegetarian: false,
                        isSignature: false,
                        isAvailable: true,
                        imageUrl: '/src/assets/images/dish_wazwan_trami_1796972292557.jpg',
                      });
                    }}
                    className="text-xs text-[#641E2B] underline cursor-pointer"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold">Dish Name *</label>
                <input
                  type="text"
                  required
                  value={menuForm.name}
                  onChange={(e) => setMenuForm({ ...menuForm, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#F8F4EA] border border-[#C8A45D]/40 text-sm"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold">Category *</label>
                <select
                  value={menuForm.category}
                  onChange={(e) => setMenuForm({ ...menuForm, category: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#F8F4EA] border border-[#C8A45D]/40 text-sm"
                >
                  {MENU_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold">Short Description *</label>
                <textarea
                  rows={3}
                  required
                  value={menuForm.description}
                  onChange={(e) => setMenuForm({ ...menuForm, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#F8F4EA] border border-[#C8A45D]/40 text-sm"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold">Price / Sample Label</label>
                <input
                  type="text"
                  value={menuForm.samplePrice}
                  onChange={(e) => setMenuForm({ ...menuForm, samplePrice: e.target.value })}
                  placeholder="e.g., ₹950 / portion (Sample)"
                  className="w-full px-3.5 py-2.5 bg-[#F8F4EA] border border-[#C8A45D]/40 text-sm"
                />
              </div>

              <ImageUploaderField
                label="Dish Photograph"
                value={menuForm.imageUrl}
                onChange={(url) => setMenuForm({ ...menuForm, imageUrl: url })}
              />

              <div className="flex flex-wrap gap-4 pt-1 text-xs font-medium">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={menuForm.isVegetarian}
                    onChange={(e) => setMenuForm({ ...menuForm, isVegetarian: e.target.checked })}
                    className="accent-[#641E2B]"
                  />
                  <span>Vegetarian</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={menuForm.isSignature}
                    onChange={(e) => setMenuForm({ ...menuForm, isSignature: e.target.checked })}
                    className="accent-[#641E2B]"
                  />
                  <span>House Signature</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={menuForm.isAvailable}
                    onChange={(e) => setMenuForm({ ...menuForm, isAvailable: e.target.checked })}
                    className="accent-[#641E2B]"
                  />
                  <span>Visible on Menu</span>
                </label>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-[#641E2B] text-[#F8F4EA] text-sm font-semibold hover:bg-[#4B141E] transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>{editingMenuId ? 'Update Dish' : 'Add Dish to Menu'}</span>
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {menuList.map((item) => (
                <div
                  key={item.id}
                  className="bg-[#EFE9DA] border border-[#C8A45D]/35 p-4 flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-20 aspect-[4/3] bg-[#171717] shrink-0 overflow-hidden">
                      <ResilientImage
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-[#641E2B] font-medium">
                        {item.category} · {item.isAvailable ? 'Published' : 'Hidden'}
                      </p>
                      <h3 className="font-serif text-xl text-[#171717] truncate">{item.name}</h3>
                      <p className="text-xs text-[#171717]/70 truncate">{item.samplePrice}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingMenuId(item.id);
                        setMenuForm({
                          name: item.name,
                          category: item.category,
                          description: item.description,
                          samplePrice: item.samplePrice,
                          isVegetarian: item.isVegetarian,
                          isSignature: item.isSignature,
                          isAvailable: item.isAvailable,
                          imageUrl: item.imageUrl,
                        });
                      }}
                      className="px-3 py-1.5 bg-[#171717] text-[#F8F4EA] text-xs font-medium hover:bg-[#641E2B] cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteMenu(item.id)}
                      aria-label={`Delete ${item.name}`}
                      className="p-1.5 border border-[#641E2B]/40 text-[#641E2B] hover:bg-[#641E2B] hover:text-[#F8F4EA] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* GALLERY MANAGEMENT TAB */}
        {activeTab === 'gallery' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleGallerySubmit}
              className="lg:col-span-5 bg-[#EFE9DA] border border-[#C8A45D]/35 p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl text-[#171717]">
                  {editingGalleryId ? 'Edit Photograph' : 'Upload Gallery Photograph'}
                </h2>
                {editingGalleryId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingGalleryId(null);
                      setGalleryForm({
                        title: '',
                        category: GALLERY_CATEGORIES[0],
                        caption: '',
                        imageUrl: '',
                      });
                    }}
                    className="text-xs text-[#641E2B] underline cursor-pointer"
                  >
                    Cancel
                  </button>
                )}
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold">Title *</label>
                <input
                  type="text"
                  required
                  value={galleryForm.title}
                  onChange={(e) => setGalleryForm({ ...galleryForm, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#F8F4EA] border border-[#C8A45D]/40 text-sm"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold">Category *</label>
                <select
                  value={galleryForm.category}
                  onChange={(e) => setGalleryForm({ ...galleryForm, category: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#F8F4EA] border border-[#C8A45D]/40 text-sm"
                >
                  {GALLERY_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold">Caption</label>
                <textarea
                  rows={2}
                  value={galleryForm.caption}
                  onChange={(e) => setGalleryForm({ ...galleryForm, caption: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#F8F4EA] border border-[#C8A45D]/40 text-sm"
                />
              </div>

              <ImageUploaderField
                label="Photograph File or URL *"
                value={galleryForm.imageUrl}
                onChange={(url) => setGalleryForm({ ...galleryForm, imageUrl: url })}
              />

              <button
                type="submit"
                className="w-full py-3 bg-[#641E2B] text-[#F8F4EA] text-sm font-semibold hover:bg-[#4B141E] transition-colors cursor-pointer"
              >
                {editingGalleryId ? 'Update Photograph' : 'Save to Gallery'}
              </button>
            </form>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {galleryList.map((g) => (
                <div
                  key={g.id}
                  className="bg-[#EFE9DA] border border-[#C8A45D]/35 overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="aspect-[4/3] bg-[#171717]">
                      <ResilientImage
                        src={g.imageUrl}
                        alt={g.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-4 space-y-1">
                      <p className="text-xs text-[#641E2B] font-medium">{g.category}</p>
                      <h3 className="font-serif text-lg text-[#171717]">{g.title}</h3>
                    </div>
                  </div>
                  <div className="px-4 pb-4 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingGalleryId(g.id);
                        setGalleryForm({
                          title: g.title,
                          category: g.category,
                          caption: g.caption,
                          imageUrl: g.imageUrl,
                        });
                      }}
                      className="px-3 py-1 bg-[#171717] text-[#F8F4EA] text-xs cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteGallery(g.id)}
                      aria-label={`Remove ${g.title}`}
                      className="p-1.5 border border-[#641E2B]/40 text-[#641E2B] hover:bg-[#641E2B] hover:text-[#F8F4EA] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TESTIMONIALS MANAGEMENT TAB */}
        {activeTab === 'testimonials' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleTestimonialSubmit}
              className="lg:col-span-5 bg-[#EFE9DA] border border-[#C8A45D]/35 p-6 space-y-4"
            >
              <h2 className="font-serif text-2xl text-[#171717]">
                {editingTestimonialId ? 'Edit Testimonial' : 'Add Client Testimonial'}
              </h2>
              <div className="space-y-1">
                <label className="block text-xs font-semibold">Client / Family Name *</label>
                <input
                  type="text"
                  required
                  value={testimonialForm.clientName}
                  onChange={(e) =>
                    setTestimonialForm({ ...testimonialForm, clientName: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 bg-[#F8F4EA] border border-[#C8A45D]/40 text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold">Event Type &amp; Scale *</label>
                <input
                  type="text"
                  required
                  value={testimonialForm.eventType}
                  onChange={(e) =>
                    setTestimonialForm({ ...testimonialForm, eventType: e.target.value })
                  }
                  placeholder="e.g., Wedding Reception · 400 Guests"
                  className="w-full px-3.5 py-2.5 bg-[#F8F4EA] border border-[#C8A45D]/40 text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold">Event Location *</label>
                <input
                  type="text"
                  required
                  value={testimonialForm.eventLocation}
                  onChange={(e) =>
                    setTestimonialForm({ ...testimonialForm, eventLocation: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 bg-[#F8F4EA] border border-[#C8A45D]/40 text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold">Testimonial Quote *</label>
                <textarea
                  rows={4}
                  required
                  value={testimonialForm.quote}
                  onChange={(e) =>
                    setTestimonialForm({ ...testimonialForm, quote: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 bg-[#F8F4EA] border border-[#C8A45D]/40 text-sm"
                />
              </div>
              <div className="flex items-center gap-4 text-xs">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={testimonialForm.isDemo}
                    onChange={(e) =>
                      setTestimonialForm({ ...testimonialForm, isDemo: e.target.checked })
                    }
                    className="accent-[#641E2B]"
                  />
                  <span>Mark as Demonstration Sample</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={testimonialForm.isPublished}
                    onChange={(e) =>
                      setTestimonialForm({ ...testimonialForm, isPublished: e.target.checked })
                    }
                    className="accent-[#641E2B]"
                  />
                  <span>Published</span>
                </label>
              </div>
              <button
                type="submit"
                className="w-full py-3 bg-[#641E2B] text-[#F8F4EA] text-sm font-semibold hover:bg-[#4B141E] cursor-pointer"
              >
                {editingTestimonialId ? 'Update Testimonial' : 'Add Testimonial'}
              </button>
            </form>

            <div className="lg:col-span-7 space-y-4">
              {testimonialsList.map((t) => (
                <div
                  key={t.id}
                  className="bg-[#EFE9DA] border border-[#C8A45D]/35 p-5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs text-[#641E2B] font-medium">
                        {t.isDemo ? 'Demonstration Placeholder' : 'Verified Review'} ·{' '}
                        {t.isPublished ? 'Published' : 'Draft'}
                      </p>
                      <h3 className="font-serif text-xl text-[#171717]">{t.clientName}</h3>
                      <p className="text-xs text-[#171717]/70">
                        {t.eventType} · {t.eventLocation}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingTestimonialId(t.id);
                          setTestimonialForm({
                            clientName: t.clientName,
                            eventType: t.eventType,
                            eventLocation: t.eventLocation,
                            quote: t.quote,
                            isDemo: t.isDemo,
                            isPublished: t.isPublished,
                          });
                        }}
                        className="px-3 py-1 bg-[#171717] text-[#F8F4EA] text-xs cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteTestimonial(t.id)}
                        className="p-1.5 border border-[#641E2B]/40 text-[#641E2B] hover:bg-[#641E2B] hover:text-[#F8F4EA] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="text-sm italic text-[#171717]/85">“{t.quote}”</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SERVICES MANAGEMENT TAB */}
        {activeTab === 'services' && (
          <div className="space-y-6">
            <h2 className="font-serif text-3xl text-[#171717]">Manage Service Descriptions</h2>
            {editingService && (
              <form
                onSubmit={handleSaveService}
                className="bg-[#EFE9DA] border border-[#C8A45D] p-6 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-2xl text-[#171717]">
                    Editing: {editingService.title}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setEditingService(null)}
                    className="text-xs text-[#641E2B] underline cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold">Service Title</label>
                    <input
                      type="text"
                      required
                      value={editingService.title}
                      onChange={(e) =>
                        setEditingService({ ...editingService, title: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 bg-[#F8F4EA] border border-[#C8A45D]/40 text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold">Subtitle</label>
                    <input
                      type="text"
                      required
                      value={editingService.subtitle}
                      onChange={(e) =>
                        setEditingService({ ...editingService, subtitle: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 bg-[#F8F4EA] border border-[#C8A45D]/40 text-sm"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold">Description</label>
                  <textarea
                    rows={3}
                    required
                    value={editingService.description}
                    onChange={(e) =>
                      setEditingService({ ...editingService, description: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 bg-[#F8F4EA] border border-[#C8A45D]/40 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold">
                    Highlights (one per line)
                  </label>
                  <textarea
                    rows={3}
                    value={serviceHighlightsText}
                    onChange={(e) => setServiceHighlightsText(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#F8F4EA] border border-[#C8A45D]/40 text-sm"
                  />
                </div>
                <ImageUploaderField
                  label="Service Image"
                  value={editingService.imageUrl}
                  onChange={(url) => setEditingService({ ...editingService, imageUrl: url })}
                />
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#641E2B] text-[#F8F4EA] text-sm font-semibold cursor-pointer"
                >
                  Save Service Changes
                </button>
              </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {servicesList.map((svc) => (
                <div
                  key={svc.id}
                  className="bg-[#EFE9DA] border border-[#C8A45D]/35 p-5 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <div className="aspect-[4/3] bg-[#171717] overflow-hidden">
                      <ResilientImage
                        src={svc.imageUrl}
                        alt={svc.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <h3 className="font-serif text-xl text-[#171717]">{svc.title}</h3>
                    <p className="text-xs text-[#171717]/75 leading-relaxed">{svc.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingService(svc);
                      setServiceHighlightsText((svc.highlights || []).join('\n'));
                    }}
                    className="w-full py-2 bg-[#171717] text-[#F8F4EA] text-xs font-semibold hover:bg-[#641E2B] cursor-pointer"
                  >
                    Edit Service
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* WEBSITE CONTENT & CONTACT SETTINGS TAB */}
        {activeTab === 'settings' && settingsForm && (
          <form onSubmit={handleSaveSettings} className="space-y-8 max-w-4xl">
            <div className="bg-[#EFE9DA] border border-[#C8A45D]/35 p-6 sm:p-8 space-y-5">
              <h2 className="font-serif text-2xl text-[#171717]">Homepage Copy &amp; Branding</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold">Business Name</label>
                  <input
                    type="text"
                    value={settingsForm.businessName}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, businessName: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 bg-[#F8F4EA] border border-[#C8A45D]/40 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold">Founder Name</label>
                  <input
                    type="text"
                    value={settingsForm.founderName}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, founderName: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 bg-[#F8F4EA] border border-[#C8A45D]/40 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold">Tagline</label>
                  <input
                    type="text"
                    value={settingsForm.tagline}
                    onChange={(e) => setSettingsForm({ ...settingsForm, tagline: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-[#F8F4EA] border border-[#C8A45D]/40 text-sm"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold">Hero Heading</label>
                <input
                  type="text"
                  value={settingsForm.heroHeading}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, heroHeading: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 bg-[#F8F4EA] border border-[#C8A45D]/40 text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold">Hero Subheading</label>
                <textarea
                  rows={2}
                  value={settingsForm.heroSubheading}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, heroSubheading: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 bg-[#F8F4EA] border border-[#C8A45D]/40 text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold">Introduction Heading</label>
                <input
                  type="text"
                  value={settingsForm.introHeading}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, introHeading: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 bg-[#F8F4EA] border border-[#C8A45D]/40 text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold">Introduction Copy</label>
                <textarea
                  rows={3}
                  value={settingsForm.introBody}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, introBody: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 bg-[#F8F4EA] border border-[#C8A45D]/40 text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold">Call-to-Action Heading</label>
                <input
                  type="text"
                  value={settingsForm.ctaHeading}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, ctaHeading: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 bg-[#F8F4EA] border border-[#C8A45D]/40 text-sm"
                />
              </div>
            </div>

            <div className="bg-[#EFE9DA] border border-[#C8A45D]/35 p-6 sm:p-8 space-y-5">
              <h2 className="font-serif text-2xl text-[#171717]">
                Contact, WhatsApp &amp; Map Location
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold">Business Phone Number</label>
                  <input
                    type="text"
                    value={settingsForm.phone}
                    onChange={(e) => setSettingsForm({ ...settingsForm, phone: e.target.value })}
                    placeholder="+91 ..."
                    className="w-full px-3.5 py-2.5 bg-[#F8F4EA] border border-[#C8A45D]/40 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold">
                    WhatsApp Number (with country code, e.g. 9198...)
                  </label>
                  <input
                    type="text"
                    value={settingsForm.whatsappNumber}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, whatsappNumber: e.target.value })
                    }
                    placeholder="9198XXXXXXXX"
                    className="w-full px-3.5 py-2.5 bg-[#F8F4EA] border border-[#C8A45D]/40 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold">Business Email</label>
                  <input
                    type="email"
                    value={settingsForm.email}
                    onChange={(e) => setSettingsForm({ ...settingsForm, email: e.target.value })}
                    placeholder="reservations@..."
                    className="w-full px-3.5 py-2.5 bg-[#F8F4EA] border border-[#C8A45D]/40 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold">Business Hours</label>
                  <input
                    type="text"
                    value={settingsForm.businessHours}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, businessHours: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 bg-[#F8F4EA] border border-[#C8A45D]/40 text-sm"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold">Office Address</label>
                <input
                  type="text"
                  value={settingsForm.officeAddress}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, officeAddress: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 bg-[#F8F4EA] border border-[#C8A45D]/40 text-sm"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold">Instagram URL</label>
                  <input
                    type="url"
                    value={settingsForm.instagramUrl}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, instagramUrl: e.target.value })
                    }
                    placeholder="https://instagram.com/..."
                    className="w-full px-3.5 py-2.5 bg-[#F8F4EA] border border-[#C8A45D]/40 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold">Facebook URL</label>
                  <input
                    type="url"
                    value={settingsForm.facebookUrl}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, facebookUrl: e.target.value })
                    }
                    placeholder="https://facebook.com/..."
                    className="w-full px-3.5 py-2.5 bg-[#F8F4EA] border border-[#C8A45D]/40 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-[#171717]/10">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold">Map Latitude</label>
                  <input
                    type="text"
                    value={settingsForm.mapLat}
                    onChange={(e) => setSettingsForm({ ...settingsForm, mapLat: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-[#F8F4EA] border border-[#C8A45D]/40 text-sm tabular-nums"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold">Map Longitude</label>
                  <input
                    type="text"
                    value={settingsForm.mapLng}
                    onChange={(e) => setSettingsForm({ ...settingsForm, mapLng: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-[#F8F4EA] border border-[#C8A45D]/40 text-sm tabular-nums"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold">Map Pin Label</label>
                  <input
                    type="text"
                    value={settingsForm.mapLocationLabel}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, mapLocationLabel: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 bg-[#F8F4EA] border border-[#C8A45D]/40 text-sm"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="px-8 py-3.5 bg-[#641E2B] text-[#F8F4EA] text-sm font-semibold hover:bg-[#4B141E] transition-colors cursor-pointer"
            >
              Save All Website &amp; Contact Settings
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
