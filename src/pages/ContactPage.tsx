import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  User,
} from 'lucide-react';
import { useSiteData } from '../context/SiteContext';
import { usePageSeo } from '../utils/seo';
import { LocationMap } from '../components/LocationMap';
import { buildWhatsAppUrl } from '../components/WhatsAppWidget';

export function ContactPage() {
  const { settings } = useSiteData();

  usePageSeo(
    'Contact Us – Zaffran Hospitality · Singhpora, Pattan, Kashmir',
    'Contact Zaffran Hospitality (Founder: Aaqib Ahmad Mir) in Singhpora, Pattan, Jammu & Kashmir. Call +91 7006770665, chat on WhatsApp, or request a catering quote.',
    '/contact'
  );

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentRef, setSentRef] = useState<string | null>(null);

  const phoneDisplay = settings.phone || '+91 7006770665';
  const whatsappDisplay = settings.whatsappNumber || '+91 7006770665';
  const telHref = `tel:${phoneDisplay.replace(/\s+/g, '')}`;
  const whatsappUrl =
    buildWhatsAppUrl(whatsappDisplay) ||
    'https://wa.me/917006770665?text=' +
      encodeURIComponent(
        'Hello Zaffran Hospitality, I am interested in your catering services. I would like to discuss my upcoming event.'
      );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim() || !email.trim() || !phone.trim() || !subject.trim() || !message.trim()) {
      setError('Please complete all fields before sending your message.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          subject: subject.trim(),
          message: message.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Unable to send message.');
        return;
      }
      setSentRef(data.contactMessage?.referenceNumber ?? 'RECEIVED');
      setName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
    } catch {
      setError('Network error while sending message.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#F8F4EA]">
      <section className="bg-[#641E2B] text-[#F8F4EA] py-20 border-b border-[#C8A45D]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <p className="text-xs tracking-[0.2em] uppercase text-[#C8A45D]">Hospitality Desk</p>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl">Contact Us</h1>
          <p className="text-base sm:text-lg text-[#F8F4EA]/85 max-w-2xl leading-relaxed">
            Reach our event planners at {settings.officeAddress} to arrange tasting consultations or discuss venue catering logistics across Kashmir.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <a
              href={telHref}
              className="inline-flex items-center gap-2 px-5 py-3 bg-[#C8A45D] text-[#171717] text-sm font-semibold hover:bg-[#DFC488] transition-colors"
            >
              <Phone className="w-4 h-4" aria-hidden="true" />
              <span>Call Now</span>
            </a>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 border border-[#F8F4EA]/60 text-[#F8F4EA] text-sm font-semibold hover:border-[#C8A45D] hover:text-[#C8A45D] transition-colors"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>Chat on WhatsApp</span>
            </a>
            <Link
              to="/book"
              className="inline-flex items-center gap-2 px-5 py-3 border border-[#C8A45D]/50 text-[#C8A45D] text-sm font-semibold hover:bg-[#C8A45D] hover:text-[#171717] transition-colors"
            >
              <span>Book Your Event</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Contact Details + Map */}
          <div className="lg:col-span-6 space-y-8">
            <div className="bg-[#EFE9DA] border border-[#C8A45D]/35 p-8 space-y-6">
              <div>
                <h2 className="font-serif text-3xl text-[#171717]">{settings.businessName}</h2>
                <p className="font-serif italic text-base text-[#641E2B] mt-1">
                  “{settings.tagline}”
                </p>
              </div>

              <div className="space-y-4 text-sm text-[#171717]/85">
                <div className="flex items-start gap-3">
                  <User className="w-5 h-5 text-[#641E2B] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-[#171717]">Founder</p>
                    <p>{settings.founderName}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#641E2B] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-[#171717]">Office Address</p>
                    <p>{settings.officeAddress}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-[#641E2B] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-[#171717]">Phone &amp; WhatsApp</p>
                    <a
                      href={telHref}
                      className="text-[#641E2B] font-medium hover:underline tabular-nums block"
                    >
                      {phoneDisplay}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-[#641E2B] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-[#171717]">Business Hours</p>
                    <p>{settings.businessHours}</p>
                  </div>
                </div>

                {settings.email && (
                  <div className="flex items-start gap-3">
                    <Mail className="w-5 h-5 text-[#641E2B] shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-[#171717]">Business Email</p>
                      <a
                        href={`mailto:${settings.email}`}
                        className="text-[#641E2B] hover:underline"
                      >
                        {settings.email}
                      </a>
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-5 border-t border-[#171717]/10 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <a
                  href={telHref}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#641E2B] text-[#F8F4EA] text-xs font-semibold hover:bg-[#4B141E] transition-colors"
                >
                  <Phone className="w-4 h-4 text-[#C8A45D]" aria-hidden="true" />
                  <span>Call Now</span>
                </a>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#171717] text-[#F8F4EA] text-xs font-semibold hover:bg-[#641E2B] transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#C8A45D]" aria-hidden="true" />
                  <span>Chat on WhatsApp</span>
                </a>
                <Link
                  to="/book"
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 border border-[#641E2B] text-[#641E2B] text-xs font-semibold hover:bg-[#641E2B] hover:text-[#F8F4EA] transition-colors"
                >
                  <span>Book Your Event</span>
                </Link>
                <Link
                  to="/book"
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#C8A45D] text-[#171717] text-xs font-semibold hover:bg-[#DFC488] transition-colors"
                >
                  <span>Request a Catering Quote</span>
                </Link>
              </div>

              {(settings.instagramUrl || settings.facebookUrl) && (
                <div className="flex items-center gap-4 pt-2 border-t border-[#171717]/10 text-sm">
                  {settings.instagramUrl && (
                    <a
                      href={settings.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-[#641E2B] hover:underline"
                    >
                      Instagram
                    </a>
                  )}
                  {settings.facebookUrl && (
                    <a
                      href={settings.facebookUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-[#641E2B] hover:underline"
                    >
                      Facebook
                    </a>
                  )}
                </div>
              )}
            </div>

            <LocationMap
              latStr={settings.mapLat}
              lngStr={settings.mapLng}
              label={settings.mapLocationLabel}
              address={settings.officeAddress}
            />
          </div>

          {/* Contact Enquiry Form */}
          <div className="lg:col-span-6">
            {sentRef ? (
              <div className="bg-[#EFE9DA] border border-[#C8A45D] p-8 space-y-4">
                <CheckCircle2 className="w-8 h-8 text-[#641E2B]" aria-hidden="true" />
                <h2 className="font-serif text-3xl text-[#171717]">Message Received</h2>
                <p className="text-sm text-[#171717]/80 leading-relaxed">
                  Your message has been logged in our hospitality inbox under reference{' '}
                  <strong className="text-[#641E2B] tabular-nums">{sentRef}</strong>.
                </p>
                <button
                  type="button"
                  onClick={() => setSentRef(null)}
                  className="px-5 py-2.5 bg-[#641E2B] text-[#F8F4EA] text-sm font-semibold cursor-pointer"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="bg-[#EFE9DA] border border-[#C8A45D]/35 p-8 space-y-6"
              >
                <div>
                  <h2 className="font-serif text-3xl text-[#171717]">Send a Direct Enquiry</h2>
                  <p className="text-xs text-[#171717]/70 mt-1">
                    For general questions, menu tastings, or bespoke event discussions.
                  </p>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="p-3.5 bg-[#641E2B]/10 border border-[#641E2B] text-sm text-[#641E2B]"
                  >
                    {error}
                  </div>
                )}

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label htmlFor="contactName" className="block text-xs font-semibold">
                      Your Name *
                    </label>
                    <input
                      id="contactName"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-4 py-3 bg-[#F8F4EA] border border-[#C8A45D]/40 text-sm focus:outline-none focus:border-[#641E2B]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label htmlFor="contactEmail" className="block text-xs font-semibold">
                        Email Address *
                      </label>
                      <input
                        id="contactEmail"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-4 py-3 bg-[#F8F4EA] border border-[#C8A45D]/40 text-sm focus:outline-none focus:border-[#641E2B]"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label htmlFor="contactPhone" className="block text-xs font-semibold">
                        Phone Number *
                      </label>
                      <input
                        id="contactPhone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full px-4 py-3 bg-[#F8F4EA] border border-[#C8A45D]/40 text-sm focus:outline-none focus:border-[#641E2B]"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="contactSubject" className="block text-xs font-semibold">
                      Subject *
                    </label>
                    <input
                      id="contactSubject"
                      type="text"
                      required
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="e.g., Menu Tasting Appointment"
                      className="w-full px-4 py-3 bg-[#F8F4EA] border border-[#C8A45D]/40 text-sm focus:outline-none focus:border-[#641E2B]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="contactMessage" className="block text-xs font-semibold">
                      Message *
                    </label>
                    <textarea
                      id="contactMessage"
                      rows={5}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="w-full px-4 py-3 bg-[#F8F4EA] border border-[#C8A45D]/40 text-sm focus:outline-none focus:border-[#641E2B]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 bg-[#641E2B] text-[#F8F4EA] text-sm font-semibold hover:bg-[#4B141E] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {submitting ? 'Sending Message...' : 'Send Message'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
