import React from 'react';
import { Link } from 'react-router-dom';
import { Download, ExternalLink, MessageCircle, Phone } from 'lucide-react';
import { useSiteData } from '../context/SiteContext';
import { usePageSeo } from '../utils/seo';
import { buildWhatsAppUrl } from '../components/WhatsAppWidget';

export function TermsPage() {
  const { settings } = useSiteData();

  usePageSeo(
    'Terms & Conditions – Zaffran Hospitality (Kashmiri Catering Services)',
    'Terms and Conditions governing Kashmiri Wazwan, wedding catering, menu customization, copperware, guest guarantees, and bookings with Zaffran Hospitality.',
    '/terms'
  );

  const phoneDisplay = settings.phone || '+91 7006770665';
  const telHref = `tel:${phoneDisplay.replace(/\s+/g, '')}`;
  const whatsappUrl =
    buildWhatsAppUrl(settings.whatsappNumber) || 'https://wa.me/917006770665';

  return (
    <div className="bg-[#F8F4EA]">
      <section className="bg-[#641E2B] text-[#F8F4EA] py-16 border-b border-[#C8A45D]/30">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="text-xs tracking-[0.2em] uppercase text-[#C8A45D]">
            Legal · Kashmiri Catering Services
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl">Terms &amp; Conditions</h1>
          <p className="text-sm text-[#F8F4EA]/80">
            Effective Date: December 11, 2026 &nbsp;·&nbsp; Last Updated: December 11, 2026
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <a
              href="/terms-and-conditions.html"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#C8A45D] text-[#171717] text-xs font-semibold hover:bg-[#DFC488] transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Open Standalone File</span>
            </a>
            <a
              href="/terms-and-conditions.html"
              download="Zaffran-Hospitality-Terms-and-Conditions.html"
              className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#F8F4EA]/50 text-[#F8F4EA] text-xs font-semibold hover:border-[#C8A45D] hover:text-[#C8A45D] transition-colors"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Download Terms File</span>
            </a>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 text-sm sm:text-base text-[#171717]/85 leading-relaxed">
          <div className="bg-[#EFE9DA] border border-[#C8A45D]/40 p-6 space-y-2 text-sm">
            <p>
              <strong className="text-[#641E2B]">Service Provider:</strong> {settings.businessName}
            </p>
            <p>
              <strong className="text-[#641E2B]">Founder &amp; Managing Contact:</strong>{' '}
              {settings.founderName}
            </p>
            <p>
              <strong className="text-[#641E2B]">Hospitality Office:</strong>{' '}
              {settings.officeAddress}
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
            <h2 className="font-serif text-2xl text-[#171717]">
              1. Scope of Catering &amp; Hospitality Services
            </h2>
            <p>
              These Terms &amp; Conditions govern all enquiries, menu consultations, and catering engagements undertaken by {settings.businessName} across Kashmir and Jammu &amp; Kashmir, including Traditional Kashmiri Wazwan, royal wedding catering, Kashmiri vegetarian feasts, corporate catering, private celebrations, outdoor catering, and luxury event dining.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="font-serif text-2xl text-[#171717]">
              2. Enquiries, Reference Numbers &amp; Booking Confirmations
            </h2>
            <p>
              Submitting an online booking enquiry with {settings.businessName} generates a unique reference number and initiates a consultation. An online enquiry or sample tier is provisional and does not constitute a binding catering contract until menu courses, guaranteed guest counts, venue arrangements, and payment terms are confirmed in writing with our management.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="font-serif text-2xl text-[#171717]">
              3. Sample Pricing, Menu Customization &amp; Seasonal Ingredients
            </h2>
            <ul className="list-disc pl-6 space-y-1.5">
              <li>
                <strong>Editorial Sample Pricing:</strong> Menu prices and budget tiers shown on this website are indicative placeholders only. Final event quotations reflect selected Wazwan or multi-cuisine courses, live food stations, service staffing, copperware/tableware, and regional venue access.
              </li>
              <li>
                <strong>Authentic Wazwan Preparation:</strong> Traditional Kashmiri Wazwan dishes are prepared fresh by master Wazas using heritage copperware and slow-cooking techniques.
              </li>
              <li>
                <strong>Seasonal Sourcing:</strong> If specific regional produce or specialty ingredients are unavailable due to seasonal or weather conditions, our culinary team may propose equivalent quality substitutions in advance.
              </li>
            </ul>
          </div>

          <div className="space-y-2">
            <h2 className="font-serif text-2xl text-[#171717]">
              4. Guest Count Guarantees &amp; Trami Service
            </h2>
            <p>
              For traditional seated <em>Trami</em> service (customarily four guests per <em>trami</em>) as well as luxury buffet or plated dining, clients must confirm the final guaranteed guest or <em>trami</em> count within the cut-off window stated in their written event agreement so fresh ingredients can be procured. Same-day increases above the guaranteed count are accommodated on a best-effort basis subject to kitchen capacity and additional charges.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="font-serif text-2xl text-[#171717]">
              5. Venue Access, Utilities &amp; Outdoor Logistics in Kashmir
            </h2>
            <p>
              For private residences, garden lawns, marquees, and destination venues across Srinagar, Pattan, Baramulla, Gulmarg, Sonamarg, Pahalgam, and surrounding areas, the client or venue agrees to provide unobstructed access for kitchen transport, clean potable water supply, reliable lighting and electrical/generator power where required, and safe designated preparation areas.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="font-serif text-2xl text-[#171717]">
              6. Halal Standards, Vegetarian Separation &amp; Allergen Disclosures
            </h2>
            <p>
              All meat dishes prepared for Traditional Kashmiri Wazwan, Indian, and Mughlai spreads adhere strictly to Halal preparation standards. Dedicated vegetarian kitchens and separate utensils for Kashmiri Pandit, pure vegetarian, or Jain menus can be arranged when contracted in advance. Clients must disclose severe food allergies (nuts, dairy, gluten, saffron, or spices) in writing during event planning.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="font-serif text-2xl text-[#171717]">
              7. Heritage Copperware, Tableware &amp; Equipment Care
            </h2>
            <p>
              Traditional copperware (<em>tramis</em>, <em>majmas</em>, <em>tasht-naris</em>, Kashmiri <em>samovars</em>), chafing vessels, linens, and luxury tableware supplied by {settings.businessName} remain our property and must be returned after service. Loss or damage caused at the venue outside normal wear may be billed at repair or replacement cost.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="font-serif text-2xl text-[#171717]">
              8. Payments, Rescheduling &amp; Cancellations
            </h2>
            <p>
              Advance booking retainers, milestone installments, and final balance settlement schedules are specified in each client&apos;s written catering quotation. Rescheduling or cancellation requests must be submitted in writing; date changes remain subject to Waza and kitchen availability, and refund eligibility reflects notice timing and perishable procurement commitments already incurred.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="font-serif text-2xl text-[#171717]">
              9. Food Safety &amp; Post-Service Leftovers
            </h2>
            <p>
              Our team maintains strict culinary hygiene throughout preparation and active dining hours. Because freshly simmered Wazwan and yogurt-based dishes (<em>Yakhni</em>) are perishable, {settings.businessName} is not liable for food quality or safety once leftover food is packed or stored by guests outside temperature-controlled service windows.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="font-serif text-2xl text-[#171717]">
              10. Force Majeure &amp; Governing Law
            </h2>
            <p>
              Neither party is liable for delays or non-performance caused by circumstances beyond reasonable control, including severe winter weather, snowfall, landslides, highway closures, administrative restrictions, or natural calamities in Jammu &amp; Kashmir. These Terms &amp; Conditions are governed by the laws of India, with hospitality operations headquartered in Pattan, Jammu &amp; Kashmir. For enquiries, please{' '}
              <Link to="/book" className="text-[#641E2B] underline">
                book an event consultation
              </Link>{' '}
              or visit our{' '}
              <Link to="/contact" className="text-[#641E2B] underline">
                Contact page
              </Link>
              .
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

