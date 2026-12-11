import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type {
  GalleryItem,
  MenuItem,
  ServiceItem,
  SiteSettings,
  TestimonialItem,
} from '../types';

interface SiteContextValue {
  settings: SiteSettings;
  services: ServiceItem[];
  menuItems: MenuItem[];
  galleryItems: GalleryItem[];
  testimonials: TestimonialItem[];
  loading: boolean;
  error: string | null;
  refreshSiteData: () => Promise<void>;
}

const DEFAULT_SETTINGS: SiteSettings = {
  id: 1,
  businessName: 'ZAFFRAN HOSPITALITY',
  founderName: 'Aaqib Ahmad Mir',
  tagline: 'Where Every Celebration Becomes a Feast.',
  heroHeading: 'EXPERIENCE THE ART OF FINE HOSPITALITY',
  heroSubheading:
    'From royal Kashmiri Wazwan to unforgettable wedding celebrations, we bring exceptional flavours and hospitality to every occasion.',
  introHeading: 'A Tradition of Taste. A Passion for Hospitality.',
  introBody:
    'Rooted in the culinary heritage of the Kashmir Valley, Zaffran Hospitality brings ceremonial Wazwan craftsmanship, refined multi-cuisine kitchens, and attentive five-star service to milestone weddings, corporate summits, and private gatherings across Jammu & Kashmir.',
  ctaHeading: 'LET US MAKE YOUR CELEBRATION UNFORGETTABLE.',
  phone: '+91 7006770665',
  whatsappNumber: '+91 7006770665',
  email: '',
  officeAddress: 'Singhpora, Pattan, Jammu & Kashmir, India.',
  businessHours: 'Monday – Sunday · 9:00 AM – 9:00 PM IST',
  instagramUrl: '',
  facebookUrl: '',
  mapLat: '34.1656',
  mapLng: '74.5582',
  mapLocationLabel: 'Zaffran Hospitality · Singhpora, Pattan, Jammu & Kashmir',
};

const SiteContext = createContext<SiteContextValue>({
  settings: DEFAULT_SETTINGS,
  services: [],
  menuItems: [],
  galleryItems: [],
  testimonials: [],
  loading: true,
  error: null,
  refreshSiteData: async () => {},
});

export function SiteProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshSiteData = useCallback(async () => {
    try {
      setError(null);
      const res = await fetch('/api/bootstrap');
      if (!res.ok) {
        throw new Error('Unable to load hospitality data.');
      }
      const data = await res.json();
      if (data.settings) setSettings(data.settings);
      if (Array.isArray(data.services)) setServices(data.services);
      if (Array.isArray(data.menuItems)) setMenuItems(data.menuItems);
      if (Array.isArray(data.galleryItems)) setGalleryItems(data.galleryItems);
      if (Array.isArray(data.testimonials)) setTestimonials(data.testimonials);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load hospitality data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshSiteData();
  }, [refreshSiteData]);

  return (
    <SiteContext.Provider
      value={{
        settings,
        services,
        menuItems,
        galleryItems,
        testimonials,
        loading,
        error,
        refreshSiteData,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
}

export function useSiteData() {
  return useContext(SiteContext);
}
