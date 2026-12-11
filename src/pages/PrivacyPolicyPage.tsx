import React from 'react';
import { Link } from 'react-router-dom';
import { Download, ExternalLink, MessageCircle, Phone } from 'lucide-react';
import { useSiteData } from '../context/SiteContext';
import { usePageSeo } from '../utils/seo';
import { buildWhatsAppUrl } from '../components/WhatsAppWidget';

export function PrivacyPolicyPage() {
  const { settings } = useSiteData();

  usePageSeo(
    'Privacy Policy – Zaffran Hospitality',
    'Privacy Policy describing how Zaffran Hospitality collects, stores, and protects event enquiry and contact information.',
    '/privacy-policy'
  );

  const phoneDisplay = settings.phone || '+91 7006770665';
  const telHref = `tel:${phoneDisplay.replace(/\s+/g, '')}`;
  const whatsappUrl =
    buildWhatsAppUrl(settings.whatsappNumber) || 'https://wa.me/917006770665';

  return (
    <div className="bg-[#F8F4EA]">
      <section className="bg-[#641E2B] text-[#F8F4EA] py-16 border-b border-[#C8A45D]/30">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="text-xs tracking-[0.2em] uppercase text-[#C8A45D]">Legal</p>
          <h1 className="font-serif text-4xl sm:text-5xl">Privacy Policy</h1>
          <p className="text-sm text-[#F8F4EA]/80">
            Effective Date: December 11, 2026 &nbsp;·&nbsp; Last Updated: December 11, 2026
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <a
              href="/privacy-policy.html"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#C8A45D] text-[#171717] text-xs font-semibold hover:bg-[#DFC488] transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Open Standalone File</span>
            </a>
            <a
              href="/privacy-policy.html"
              download="Zaffran-Hospitality-Privacy-Policy.html"
              className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#F8F4EA]/50 text-[#F8F4EA] text-xs font-semibold hover:border-[#C8A45D] hover:text-[#C8A45D] transition-colors"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Download Policy File</span>
            </a>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 text-sm sm:text-base text-[#171717]/85 leading-relaxed">
          <div className="bg-[#EFE9DA] border border-[#C8A45D]/40 p-6 space-y-2 text-sm">
            <p>
              <strong className="text-[#641E2B]">Business Name:</strong> {settings.businessName}
            </p>
            <p>
              <strong className="text-[#641E2B]">Founder &amp; Data Controller Contact:</strong>{' '}
              {settings.founderName}
            </p>
            <p>
              <strong className="text-[#641E2B]">Address:</strong> {settings.officeAddress}
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <a
                href={telHref}
                className="inline-flex items-center gap-1.5 text-[#641E2B] font-medium hover:underline"
              >
                <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{phoneDisplay}</span>
              </a>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#641E2B] font-medium hover:underline"
              >
                <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>WhatsApp Concierge</span>
              </a>
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="font-serif text-2xl text-[#171717]">1. Introduction</h2>
            <p>
              {settings.businessName} respects your privacy and is committed to protecting the personal and event-planning details you share with us when browsing our website or submitting a catering enquiry. This Privacy Policy explains what information we collect, how we use and protect it, and your rights regarding your records.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="font-serif text-2xl text-[#171717]">2. Information We Collect</h2>
            <p>
              When you submit a catering enquiry or contact message to {settings.businessName}, we collect only the personal and event details you voluntarily provide:
            </p>
            <ul className="list-disc pl-6 space-y-1.5">
              <li>
                <strong>Catering Booking Enquiries:</strong> Customer name, phone number, email address, event type, event date, venue location, guest count, preferred cuisine, estimated budget tier, and additional requirements or dietary preferences.
              </li>
              <li>
                <strong>Contact Messages:</strong> Name, email address, phone number, subject, and message content.
              </li>
              <li>
                <strong>Administrator Accounts:</strong> Authorized hospitality administrators sign in via Firebase Authentication to manage menus, galleries, testimonials, website settings, and enquiries.
              </li>
            </ul>
          </div>

          <div className="space-y-2">
            <h2 className="font-serif text-2xl text-[#171717]">3. How We Use Your Details</h2>
            <p>
              Submitted details are stored securely in our PostgreSQL database strictly to generate enquiry reference numbers, prepare catering proposals, coordinate menu tastings, manage confirmed event logistics in Kashmir, Jammu &amp; Kashmir, and respond to consultation requests. We do not sell, rent, or trade client contact details to third parties.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="font-serif text-2xl text-[#171717]">
              4. Third-Party Services &amp; Google Maps
            </h2>
            <p>
              Our Contact page integrates Google Maps features to help guests locate our hospitality desk in {settings.officeAddress}. Use of Google Maps features is subject to the Google Maps/Google Earth Additional Terms of Service and the Google Privacy Policy. WhatsApp concierge links open WhatsApp only upon your explicit click.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="font-serif text-2xl text-[#171717]">
              5. Data Storage, Security &amp; Retention
            </h2>
            <p>
              Enquiries and messages are stored in a secured PostgreSQL database with server-side validation, parameterized database queries, and authenticated role-based access control for administrator exports and updates. Records are retained only as long as necessary to coordinate your event or fulfill applicable Indian legal obligations.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="font-serif text-2xl text-[#171717]">6. Your Rights &amp; Requests</h2>
            <p>
              You may request access to, correction of, or removal of your enquiry record at any time by calling{' '}
              <a href={telHref} className="text-[#641E2B] underline">
                {phoneDisplay}
              </a>{' '}
              or submitting a request through our{' '}
              <Link to="/contact" className="text-[#641E2B] underline">
                Contact page
              </Link>
              .
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="font-serif text-2xl text-[#171717]">7. Children&apos;s Privacy</h2>
            <p>
              Our catering enquiry services are intended for adults and authorized event planners. We do not knowingly collect personal information directly from minors.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="font-serif text-2xl text-[#171717]">8. Policy Updates</h2>
            <p>
              We may revise this Privacy Policy periodically as our services evolve. Updates take effect upon publication on this page and in our standalone{' '}
              <a
                href="/privacy-policy.html"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#641E2B] underline"
              >
                privacy-policy.html
              </a>{' '}
              document.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

