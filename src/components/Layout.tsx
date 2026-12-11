import React, { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Menu, MessageCircle, Phone, X } from 'lucide-react';
import { useSiteData } from '../context/SiteContext';
import { WhatsAppWidget, buildWhatsAppUrl } from './WhatsAppWidget';

const PRIMARY_NAV = [
  { to: '/services', label: 'Services' },
  { to: '/wazwan', label: 'Wazwan' },
  { to: '/menu', label: 'Menu' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/contact', label: 'Contact' },
];

const ALL_PAGES = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About Us' },
  { to: '/services', label: 'Our Services' },
  { to: '/wazwan', label: 'Kashmiri Wazwan' },
  { to: '/menu', label: 'Our Menu' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/book', label: 'Book an Event' },
  { to: '/contact', label: 'Contact Us' },
  { to: '/privacy-policy', label: 'Privacy Policy' },
  { to: '/terms', label: 'Terms & Conditions' },
];

export function Layout() {
  const { settings } = useSiteData();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const telHref = settings.phone
    ? `tel:${settings.phone.replace(/\s+/g, '')}`
    : 'tel:+917006770665';
  const whatsappUrl =
    buildWhatsAppUrl(settings.whatsappNumber) ||
    'https://wa.me/917006770665?text=' +
      encodeURIComponent(
        'Hello Zaffran Hospitality, I am interested in your catering services. I would like to discuss my upcoming event.'
      );

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F4EA] text-[#171717]">
      {/* Non-sticky Top Contact Utility Strip (Desktop) */}
      <div className="hidden lg:block bg-[#171717] text-[#F8F4EA] border-b border-[#C8A45D]/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-6 text-xs">
          <p className="text-[#F8F4EA]/85 truncate">
            <span>Founder: {settings.founderName}</span>
            <span className="mx-2 text-[#C8A45D]" aria-hidden="true">·</span>
            <span>{settings.officeAddress}</span>
          </p>
          <div className="flex items-center gap-5 shrink-0">
            <a
              href={telHref}
              className="inline-flex items-center gap-1.5 text-[#F8F4EA] hover:text-[#C8A45D] transition-colors whitespace-nowrap"
            >
              <Phone className="w-3.5 h-3.5 text-[#C8A45D]" aria-hidden="true" />
              <span className="tabular-nums">Call Now: {settings.phone || '+91 7006770665'}</span>
            </a>
            <span className="text-[#F8F4EA]/25" aria-hidden="true">|</span>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[#C8A45D] hover:text-[#DFC488] transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>
        </div>
      </div>

      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-[#F8F4EA]/95 backdrop-blur-sm border-b border-[#C8A45D]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 md:h-20 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <Link
            to="/"
            className="font-serif text-lg md:text-2xl font-semibold tracking-wide text-[#641E2B] whitespace-nowrap shrink-0"
          >
            {settings.businessName}
          </Link>

          {/* Zone 2: 5 concise single-line text nav links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#171717]/80"
          >
            {PRIMARY_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'border-[#C8A45D] text-[#641E2B]'
                      : 'border-transparent hover:border-[#C8A45D]/60 hover:text-[#641E2B]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: 1 primary CTA + Mobile Drawer Trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/book"
              className="hidden md:inline-flex items-center justify-center px-5 py-2.5 bg-[#641E2B] text-[#F8F4EA] text-sm font-medium hover:bg-[#4B141E] transition-colors whitespace-nowrap shrink-0"
            >
              Book Your Event
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden min-h-[44px] min-w-[44px] flex items-center justify-center text-[#171717] hover:text-[#641E2B] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#F8F4EA] border-t border-[#C8A45D]/30 px-6 py-6 space-y-5">
            <div className="p-4 bg-[#EFE9DA] border border-[#C8A45D]/30 space-y-2 text-xs">
              <p className="font-semibold text-[#641E2B]">{settings.businessName}</p>
              <p className="text-[#171717]/80">Founder: {settings.founderName}</p>
              <p className="text-[#171717]/80">{settings.officeAddress}</p>
              <div className="flex flex-wrap gap-2 pt-2">
                <a
                  href={telHref}
                  className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#641E2B] text-[#F8F4EA] font-semibold"
                >
                  <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Call Now</span>
                </a>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#641E2B] text-[#641E2B] font-semibold"
                >
                  <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Chat on WhatsApp</span>
                </a>
              </div>
            </div>

            <nav aria-label="Mobile Navigation" className="flex flex-col space-y-1">
              {ALL_PAGES.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `py-2.5 text-base font-medium border-b border-[#171717]/5 ${
                      isActive ? 'text-[#641E2B]' : 'text-[#171717]/85'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <Link
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2.5 text-base font-medium text-[#641E2B]"
              >
                Admin Dashboard
              </Link>
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      {/* Luxury Footer */}
      <footer className="bg-[#171717] text-[#F8F4EA] border-t border-[#C8A45D]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12">
            <div className="md:col-span-4 space-y-4">
              <Link
                to="/"
                className="font-serif text-2xl font-semibold tracking-wide text-[#C8A45D] block"
              >
                {settings.businessName}
              </Link>
              <p className="font-serif italic text-lg text-[#F8F4EA]/90">
                “{settings.tagline}”
              </p>
              <p className="text-sm text-[#F8F4EA]/70 leading-relaxed">
                Founded by {settings.founderName}. Premium Kashmiri Wazwan, luxury wedding catering, corporate galas, and bespoke event dining across Jammu &amp; Kashmir.
              </p>
              <div className="pt-2 flex flex-wrap gap-2.5">
                <a
                  href={telHref}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#641E2B] text-[#F8F4EA] text-xs font-semibold hover:bg-[#4B141E] transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-[#C8A45D]" aria-hidden="true" />
                  <span>Call Now</span>
                </a>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#C8A45D]/60 text-[#C8A45D] text-xs font-semibold hover:bg-[#C8A45D] hover:text-[#171717] transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Chat on WhatsApp</span>
                </a>
              </div>
            </div>

            <div className="md:col-span-3 space-y-3">
              <h3 className="font-serif text-lg text-[#C8A45D]">Explore</h3>
              <ul className="space-y-2 text-sm text-[#F8F4EA]/75">
                <li>
                  <Link to="/" className="hover:text-[#C8A45D] transition-colors">
                    Home
                  </Link>
                </li>
                <li>
                  <Link to="/about" className="hover:text-[#C8A45D] transition-colors">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link to="/services" className="hover:text-[#C8A45D] transition-colors">
                    Our Services
                  </Link>
                </li>
                <li>
                  <Link to="/wazwan" className="hover:text-[#C8A45D] transition-colors">
                    Kashmiri Wazwan
                  </Link>
                </li>
                <li>
                  <Link to="/menu" className="hover:text-[#C8A45D] transition-colors">
                    Our Menu
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-2 space-y-3">
              <h3 className="font-serif text-lg text-[#C8A45D]">Reservations</h3>
              <ul className="space-y-2 text-sm text-[#F8F4EA]/75">
                <li>
                  <Link to="/gallery" className="hover:text-[#C8A45D] transition-colors">
                    Gallery
                  </Link>
                </li>
                <li>
                  <Link to="/book" className="hover:text-[#C8A45D] transition-colors">
                    Book Your Event
                  </Link>
                </li>
                <li>
                  <Link to="/book" className="hover:text-[#C8A45D] transition-colors">
                    Request a Catering Quote
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-[#C8A45D] transition-colors">
                    Contact Us
                  </Link>
                </li>
                <li>
                  <Link to="/admin" className="hover:text-[#C8A45D] transition-colors">
                    Admin Dashboard
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-3 space-y-3">
              <h3 className="font-serif text-lg text-[#C8A45D]">Hospitality Desk</h3>
              <div className="space-y-2 text-sm text-[#F8F4EA]/75">
                <p>Founder: {settings.founderName}</p>
                <p>{settings.officeAddress}</p>
                <p>{settings.businessHours}</p>
                <p>
                  Phone:{' '}
                  <a
                    href={telHref}
                    className="text-[#F8F4EA] hover:text-[#C8A45D] transition-colors tabular-nums"
                  >
                    {settings.phone || '+91 7006770665'}
                  </a>
                </p>
                <p>
                  WhatsApp:{' '}
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#C8A45D] hover:underline tabular-nums"
                  >
                    {settings.whatsappNumber || '+91 7006770665'}
                  </a>
                </p>
                {settings.email && (
                  <p>
                    Email:{' '}
                    <a
                      href={`mailto:${settings.email}`}
                      className="text-[#F8F4EA] hover:text-[#C8A45D] transition-colors"
                    >
                      {settings.email}
                    </a>
                  </p>
                )}
                {(settings.instagramUrl || settings.facebookUrl) && (
                  <div className="flex items-center gap-4 pt-2">
                    {settings.instagramUrl && (
                      <a
                        href={settings.instagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#C8A45D] hover:underline"
                      >
                        Instagram
                      </a>
                    )}
                    {settings.facebookUrl && (
                      <a
                        href={settings.facebookUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#C8A45D] hover:underline"
                      >
                        Facebook
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="mt-12 pt-8 border-t border-[#F8F4EA]/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#F8F4EA]/60">
            <p>
              © {new Date().getFullYear()} {settings.businessName}. All rights reserved.
            </p>
            <div className="flex items-center gap-6">
              <Link to="/privacy-policy" className="hover:text-[#C8A45D] transition-colors">
                Privacy Policy
              </Link>
              <Link to="/terms" className="hover:text-[#C8A45D] transition-colors">
                Terms &amp; Conditions
              </Link>
            </div>
          </div>
        </div>
      </footer>

      <WhatsAppWidget />
    </div>
  );
}
