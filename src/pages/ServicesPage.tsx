import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { useSiteData } from '../context/SiteContext';
import { usePageSeo } from '../utils/seo';
import { ResilientImage } from '../components/ResilientImage';

export function ServicesPage() {
  const { services, loading } = useSiteData();

  usePageSeo(
    'Our Services – Wedding, Wazwan, Corporate & Luxury Catering in Kashmir',
    'Explore Zaffran Hospitality services: Wedding Catering, Traditional Kashmiri Wazwan, Corporate Catering, Private Parties, Outdoor Catering, and Luxury Event Dining in Srinagar & Kashmir.',
    '/services'
  );

  return (
    <div className="bg-[#F8F4EA]">
      <section className="bg-[#641E2B] text-[#F8F4EA] py-20 border-b border-[#C8A45D]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="text-xs tracking-[0.2em] uppercase text-[#C8A45D]">Bespoke Hospitality</p>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl">Our Catering Services</h1>
          <p className="text-base sm:text-lg text-[#F8F4EA]/85 max-w-2xl leading-relaxed">
            Tailored culinary and banquet execution for grand Kashmiri weddings, corporate summits, private residences, and valley destination celebrations.
          </p>
        </div>
      </section>

      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          {loading ? (
            <div className="space-y-8">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-72 bg-[#EFE9DA] animate-pulse border border-[#C8A45D]/20" />
              ))}
            </div>
          ) : (
            services.map((service, index) => (
              <article
                key={service.id}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 bg-[#EFE9DA] border border-[#C8A45D]/30 items-stretch"
              >
                <div
                  className={`lg:col-span-5 min-h-[280px] overflow-hidden bg-[#171717] ${
                    index % 2 === 1 ? 'lg:order-2' : ''
                  }`}
                >
                  <ResilientImage
                    src={service.imageUrl}
                    alt={service.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="lg:col-span-7 p-8 lg:p-10 flex flex-col justify-between space-y-6">
                  <div className="space-y-4">
                    <p className="text-xs text-[#641E2B] font-semibold">
                      <span className="tabular-nums">0{index + 1}</span>
                      <span className="mx-2" aria-hidden="true">·</span>
                      <span>{service.subtitle}</span>
                    </p>
                    <h2 className="font-serif text-3xl sm:text-4xl text-[#171717]">
                      {service.title}
                    </h2>
                    <p className="text-base text-[#171717]/80 leading-relaxed">
                      {service.description}
                    </p>
                    {service.highlights.length > 0 && (
                      <ul className="space-y-2 pt-2">
                        {service.highlights.map((hl) => (
                          <li key={hl} className="flex items-start gap-2.5 text-sm text-[#171717]/85">
                            <Check className="w-4 h-4 text-[#641E2B] mt-0.5 shrink-0" aria-hidden="true" />
                            <span>{hl}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="pt-4 border-t border-[#171717]/10 flex flex-wrap items-center gap-4">
                    <Link
                      to={`/book?service=${encodeURIComponent(service.title)}`}
                      className="inline-flex items-center gap-2 px-6 py-3 bg-[#641E2B] text-[#F8F4EA] text-sm font-semibold hover:bg-[#4B141E] transition-colors"
                    >
                      <span>Enquire About {service.title}</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                    <Link
                      to="/menu"
                      className="text-sm font-semibold text-[#641E2B] hover:underline"
                    >
                      View Sample Menus
                    </Link>
                  </div>
                </div>
              </article>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
