import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, MessageCircle } from 'lucide-react';
import { useSiteData } from '../context/SiteContext';
import { usePageSeo } from '../utils/seo';
import { buildWhatsAppUrl } from '../components/WhatsAppWidget';
import type { BookingItem } from '../types';

const EVENT_TYPES = [
  'Wedding Catering',
  'Traditional Kashmiri Wazwan',
  'Corporate Catering',
  'Private Party',
  'Outdoor Catering',
  'Luxury Event Dining',
];

const CUISINE_OPTIONS = [
  'Traditional Kashmiri Wazwan',
  'Kashmiri Vegetarian & Wazwan Fusion',
  'Indian & Mughlai Royal Spread',
  'Multi-Cuisine (Kashmiri, Indian, Continental)',
  'Pure Vegetarian Kashmiri & North Indian',
  'Bespoke Custom Menu',
];

const BUDGET_RANGES = [
  'To Be Discussed Upon Consultation',
  'Under ₹3,00,000 (Sample Tier)',
  '₹3,00,000 – ₹7,50,000 (Sample Tier)',
  '₹7,50,000 – ₹15,00,000 (Sample Tier)',
  '₹15,00,000+ (Sample Royal Banquet Tier)',
];

export function BookPage() {
  const { settings } = useSiteData();
  const [searchParams] = useSearchParams();

  usePageSeo(
    'Book an Event – Request a Catering Quote in Kashmir',
    'Submit a catering enquiry for your wedding, Kashmiri Wazwan feast, corporate conference, or private celebration in Srinagar and Jammu & Kashmir.',
    '/book'
  );

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [eventType, setEventType] = useState(EVENT_TYPES[0]);
  const [eventDate, setEventDate] = useState('');
  const [eventLocation, setEventLocation] = useState('');
  const [guestCount, setGuestCount] = useState('250');
  const [preferredCuisine, setPreferredCuisine] = useState(CUISINE_OPTIONS[0]);
  const [estimatedBudget, setEstimatedBudget] = useState(BUDGET_RANGES[0]);
  const [additionalRequirements, setAdditionalRequirements] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<BookingItem | null>(null);

  useEffect(() => {
    const svc = searchParams.get('service');
    const cuisine = searchParams.get('cuisine');
    if (svc && EVENT_TYPES.includes(svc)) {
      setEventType(svc);
    }
    if (cuisine) {
      setPreferredCuisine(cuisine);
    }
  }, [searchParams]);

  const validateForm = (): string | null => {
    if (!customerName.trim()) return 'Please enter your full name.';
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 7 || digits.length > 15) {
      return 'Please enter a valid phone number (7 to 15 digits).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return 'Please enter a valid email address.';
    }
    if (!eventDate) return 'Please select your preferred event date.';
    if (!eventLocation.trim()) return 'Please specify the event location or venue.';
    const guests = Number(guestCount);
    if (!Number.isInteger(guests) || guests < 10 || guests > 50000) {
      return 'Please enter a valid guest count (minimum 10 guests).';
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const validationErr = validateForm();
    if (validationErr) {
      setError(validationErr);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: customerName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          eventType,
          eventDate,
          eventLocation: eventLocation.trim(),
          guestCount: Number(guestCount),
          preferredCuisine,
          estimatedBudget,
          additionalRequirements: additionalRequirements.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Unable to submit enquiry. Please check your details.');
        return;
      }
      setConfirmedBooking(data.booking);
    } catch {
      setError('Network error while saving your enquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappDirectUrl = confirmedBooking
    ? buildWhatsAppUrl(
        settings.whatsappNumber,
        `Hello Zaffran Hospitality, I submitted a catering enquiry (Reference: ${confirmedBooking.referenceNumber}) for ${confirmedBooking.eventType} on ${confirmedBooking.eventDate} for ${confirmedBooking.guestCount} guests at ${confirmedBooking.eventLocation}.`
      )
    : buildWhatsAppUrl(
        settings.whatsappNumber,
        `Hello Zaffran Hospitality, I would like to discuss catering for an upcoming ${eventType} (${guestCount} guests).`
      );

  const minDate = new Date().toISOString().split('T')[0];

  return (
    <div className="bg-[#F8F4EA]">
      <section className="bg-[#641E2B] text-[#F8F4EA] py-20 border-b border-[#C8A45D]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="text-xs tracking-[0.2em] uppercase text-[#C8A45D]">
            Event Reservations &amp; Quotes
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl">Book an Event</h1>
          <p className="text-base sm:text-lg text-[#F8F4EA]/85 max-w-2xl leading-relaxed">
            Share your celebration details below. Every enquiry is stored with a unique reference number and reviewed personally by our hospitality planners.
          </p>
        </div>
      </section>

      <section className="py-16 lg:py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          {confirmedBooking ? (
            <div className="bg-[#EFE9DA] border border-[#C8A45D] p-8 sm:p-12 space-y-6">
              <div className="flex items-start gap-4">
                <CheckCircle2 className="w-8 h-8 text-[#641E2B] shrink-0 mt-1" aria-hidden="true" />
                <div className="space-y-2">
                  <p className="text-xs tracking-wider uppercase text-[#641E2B] font-semibold">
                    Enquiry Recorded
                  </p>
                  <h2 className="font-serif text-3xl sm:text-4xl text-[#171717]">
                    Thank You, {confirmedBooking.customerName}
                  </h2>
                  <p className="text-sm text-[#171717]/80 leading-relaxed">
                    Your catering enquiry has been saved to the Zaffran Hospitality database. Please keep your reference number below for future correspondence.
                  </p>
                </div>
              </div>

              <div className="bg-[#F8F4EA] border border-[#C8A45D]/40 p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                <div>
                  <p className="text-xs text-[#171717]/60">Enquiry Reference</p>
                  <p className="font-serif text-2xl font-semibold text-[#641E2B] tabular-nums mt-0.5">
                    {confirmedBooking.referenceNumber}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#171717]/60">Event &amp; Date</p>
                  <p className="text-sm font-semibold text-[#171717] mt-1">
                    {confirmedBooking.eventType} · {confirmedBooking.eventDate}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#171717]/60">Guests &amp; Location</p>
                  <p className="text-sm font-semibold text-[#171717] mt-1 tabular-nums">
                    {confirmedBooking.guestCount} Guests · {confirmedBooking.eventLocation}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                {whatsappDirectUrl && (
                  <a
                    href={whatsappDirectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-[#641E2B] text-[#F8F4EA] text-sm font-semibold hover:bg-[#4B141E] transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 text-[#C8A45D]" aria-hidden="true" />
                    <span>Share Reference on WhatsApp</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setConfirmedBooking(null);
                    setAdditionalRequirements('');
                  }}
                  className="px-6 py-3 border border-[#641E2B]/40 text-[#641E2B] text-sm font-semibold hover:border-[#641E2B] transition-colors cursor-pointer"
                >
                  Submit Another Enquiry
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              noValidate
              className="bg-[#EFE9DA] border border-[#C8A45D]/40 p-6 sm:p-10 space-y-8"
            >
              <div className="border-b border-[#C8A45D]/30 pb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-serif text-2xl sm:text-3xl text-[#171717]">
                    Catering Enquiry Form
                  </h2>
                  <p className="text-xs text-[#171717]/70 mt-1">
                    All fields marked with * are required to generate your reference number.
                  </p>
                </div>
                {whatsappDirectUrl && (
                  <a
                    href={whatsappDirectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 border border-[#641E2B] text-[#641E2B] text-xs font-semibold hover:bg-[#641E2B] hover:text-[#F8F4EA] transition-colors self-start"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    <span>Enquire via WhatsApp</span>
                  </a>
                )}
              </div>

              {error && (
                <div
                  role="alert"
                  className="p-4 bg-[#641E2B]/10 border border-[#641E2B] text-sm text-[#641E2B] font-medium"
                >
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1.5">
                  <label htmlFor="customerName" className="block text-xs font-semibold text-[#171717]">
                    Customer Name *
                  </label>
                  <input
                    id="customerName"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Full name"
                    className="w-full px-4 py-3 bg-[#F8F4EA] border border-[#C8A45D]/40 text-sm text-[#171717] focus:outline-none focus:border-[#641E2B]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="phone" className="block text-xs font-semibold text-[#171717]">
                    Phone Number *
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 ..."
                    className="w-full px-4 py-3 bg-[#F8F4EA] border border-[#C8A45D]/40 text-sm text-[#171717] focus:outline-none focus:border-[#641E2B]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="email" className="block text-xs font-semibold text-[#171717]">
                    Email Address *
                  </label>
                  <input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-4 py-3 bg-[#F8F4EA] border border-[#C8A45D]/40 text-sm text-[#171717] focus:outline-none focus:border-[#641E2B]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="eventType" className="block text-xs font-semibold text-[#171717]">
                    Event Type *
                  </label>
                  <select
                    id="eventType"
                    value={eventType}
                    onChange={(e) => setEventType(e.target.value)}
                    className="w-full px-4 py-3 bg-[#F8F4EA] border border-[#C8A45D]/40 text-sm text-[#171717] focus:outline-none focus:border-[#641E2B]"
                  >
                    {EVENT_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="eventDate" className="block text-xs font-semibold text-[#171717]">
                    Event Date *
                  </label>
                  <input
                    id="eventDate"
                    type="date"
                    min={minDate}
                    required
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full px-4 py-3 bg-[#F8F4EA] border border-[#C8A45D]/40 text-sm text-[#171717] focus:outline-none focus:border-[#641E2B]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="eventLocation" className="block text-xs font-semibold text-[#171717]">
                    Event Location *
                  </label>
                  <input
                    id="eventLocation"
                    type="text"
                    required
                    value={eventLocation}
                    onChange={(e) => setEventLocation(e.target.value)}
                    placeholder="e.g., Srinagar, Gulmarg, Pahalgam, Venue Name"
                    className="w-full px-4 py-3 bg-[#F8F4EA] border border-[#C8A45D]/40 text-sm text-[#171717] focus:outline-none focus:border-[#641E2B]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="guestCount" className="block text-xs font-semibold text-[#171717]">
                    Number of Guests *
                  </label>
                  <input
                    id="guestCount"
                    type="number"
                    min={10}
                    max={50000}
                    required
                    value={guestCount}
                    onChange={(e) => setGuestCount(e.target.value)}
                    className="w-full px-4 py-3 bg-[#F8F4EA] border border-[#C8A45D]/40 text-sm text-[#171717] tabular-nums focus:outline-none focus:border-[#641E2B]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="preferredCuisine" className="block text-xs font-semibold text-[#171717]">
                    Preferred Cuisine *
                  </label>
                  <select
                    id="preferredCuisine"
                    value={preferredCuisine}
                    onChange={(e) => setPreferredCuisine(e.target.value)}
                    className="w-full px-4 py-3 bg-[#F8F4EA] border border-[#C8A45D]/40 text-sm text-[#171717] focus:outline-none focus:border-[#641E2B]"
                  >
                    {CUISINE_OPTIONS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-2 space-y-1.5">
                  <label htmlFor="estimatedBudget" className="block text-xs font-semibold text-[#171717]">
                    Estimated Budget *
                  </label>
                  <select
                    id="estimatedBudget"
                    value={estimatedBudget}
                    onChange={(e) => setEstimatedBudget(e.target.value)}
                    className="w-full px-4 py-3 bg-[#F8F4EA] border border-[#C8A45D]/40 text-sm text-[#171717] focus:outline-none focus:border-[#641E2B]"
                  >
                    {BUDGET_RANGES.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-2 space-y-1.5">
                  <label
                    htmlFor="additionalRequirements"
                    className="block text-xs font-semibold text-[#171717]"
                  >
                    Additional Requirements
                  </label>
                  <textarea
                    id="additionalRequirements"
                    rows={4}
                    value={additionalRequirements}
                    onChange={(e) => setAdditionalRequirements(e.target.value)}
                    placeholder="Share dietary preferences (Jain, pure vegetarian, halal specifics), live stations, copper trami seating, or multi-day schedule..."
                    className="w-full px-4 py-3 bg-[#F8F4EA] border border-[#C8A45D]/40 text-sm text-[#171717] focus:outline-none focus:border-[#641E2B]"
                  />
                </div>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-xs text-[#171717]/65">
                  Submitting stores your enquiry securely and assigns a tracking reference number.
                </p>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-8 py-4 bg-[#641E2B] text-[#F8F4EA] text-sm font-semibold hover:bg-[#4B141E] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {submitting ? 'Submitting Enquiry...' : 'Submit Enquiry'}
                </button>
              </div>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
