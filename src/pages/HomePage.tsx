import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, Check } from 'lucide-react';
import { useSiteData } from '../context/SiteContext';
import { GALLERY_CATEGORIES } from '../types';
import { usePageSeo } from '../utils/seo';
import { ResilientImage } from '../components/ResilientImage';
import { LightboxModal } from '../components/LightboxModal';

const HERO_IMAGE = '/src/assets/images/hero_wazwan_banquet_1796972291147.jpg';
const INTRO_IMAGE = '/src/assets/images/dish_wazwan_trami_1796972292557.jpg';
const WAZWAN_IMAGE = '/src/assets/images/kashmiri_desserts_kahwa_1796972294992.jpg';

const SIGNATURE_EXPERIENCES = [
  {
    number: '01',
    title: 'Traditional Kashmiri Wazwan',
    detail:
      'Authentic multi-course Wazwan prepared by master Kashmiri Wazas over aromatic wood fires and served on hand-engraved copper tramis.',
  },
  {
    number: '02',
    title: 'Royal Wedding Dining',
    detail:
      'Choreographed multi-day banquet hospitality for Mehndi, Nikah, Baraat, and Walima gatherings with fine porcelain and uniformed stewards.',
  },
  {
    number: '03',
    title: 'Premium Multi-Cuisine Catering',
    detail:
      'Seamless culinary execution across Kashmiri, Mughlai, North Indian, and Continental kitchens tailored for diverse guest palates.',
  },
  {
    number: '04',
    title: 'Bespoke Event Menus',
    detail:
      'Custom tasting consultations and curated course sequences shaped around your guest profile, venue logistics, and seasonal ingredients.',
  },
];

const WHY_CHOOSE_US = [
  {
    title: 'Quality Ingredients',
    description:
      'Pure Pampore saffron, whole Kashmiri spices, fresh valley produce, and ethically sourced meats inspected daily.',
  },
  {
    title: 'Professional Service',
    description:
      'Trained banquet captains and uniformed stewards delivering warm, attentive five-star Kashmiri hospitality.',
  },
  {
    title: 'Customised Menus',
    description:
      'Tailored vegetarian, non-vegetarian, Jain, and regional spreads designed around every celebration.',
  },
  {
    title: 'Elegant Food Presentation',
    description:
      'Hand-hammered copper tramis, brass chafing vessels, porcelain plating, and curated floral tablescapes.',
  },
  {
    title: 'Experienced Catering Team',
    description:
      'Seasoned master Wazas, multi-cuisine executive chefs, and disciplined event logistics specialists.',
  },
  {
    title: 'Attention to Every Detail',
    description:
      'From timing the first cup of samovar kahwa to spotless post-event clearance, nothing is left to chance.',
  },
];

export function HomePage() {
  const { settings, services, galleryItems, testimonials, loading } = useSiteData();
  const [galleryFilter, setGalleryFilter] = useState<string>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  usePageSeo(
    'Zaffran Hospitality – Best Catering Services & Kashmiri Wazwan in Kashmir',
    'Experience the art of fine hospitality. Zaffran Hospitality offers royal Kashmiri Wazwan, luxury wedding catering, corporate galas, and bespoke event dining across Srinagar and Jammu & Kashmir.',
    '/'
  );

  const filteredGallery = useMemo(() => {
    if (galleryFilter === 'All') return galleryItems.slice(0, 6);
    return galleryItems.filter((item) => item.category === galleryFilter).slice(0, 6);
  }, [galleryItems, galleryFilter]);

  return (
    <div>
      {/* 1. Hero Section */}
      <section className="relative min-h-[84vh] flex items-center bg-[#171717] overflow-hidden">
        <img
          src={HERO_IMAGE}
          alt="Luxury Kashmiri wedding banquet dining arrangement with copper Wazwan trami"
          className="absolute inset-0 w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#171717]/90 via-[#171717]/72 to-[#641E2B]/55"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 w-full">
          <motion.div
            initial={{ opacity: 0.92, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-3xl space-y-6"
          >
            <p className="text-xs sm:text-sm tracking-[0.2em] uppercase text-[#C8A45D] font-medium">
              Kashmir, Jammu &amp; Kashmir · {settings.tagline}
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold text-[#F8F4EA] leading-[1.08] text-balance">
              {settings.heroHeading}
            </h1>
            <p className="text-base sm:text-lg text-[#F8F4EA]/90 max-w-2xl leading-relaxed">
              {settings.heroSubheading}
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-4">
              <Link
                to="/services"
                className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#C8A45D] text-[#171717] text-sm font-semibold hover:bg-[#DFC488] transition-colors whitespace-nowrap"
              >
                <span>Explore Our Services</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                to="/book"
                className="inline-flex items-center gap-2 px-7 py-3.5 border border-[#F8F4EA]/60 bg-[#171717]/40 text-[#F8F4EA] text-sm font-semibold hover:border-[#C8A45D] hover:text-[#C8A45D] transition-colors whitespace-nowrap"
              >
                <span>Book Your Event</span>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. Brand Introduction */}
      <section className="py-20 lg:py-28 bg-[#F8F4EA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="text-xs tracking-[0.2em] uppercase text-[#641E2B] font-semibold">
                Heritage &amp; Craftsmanship
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#171717] leading-tight text-balance">
                {settings.introHeading}
              </h2>
              <p className="text-base text-[#171717]/80 leading-relaxed max-w-xl">
                {settings.introBody}
              </p>
              <div className="grid grid-cols-2 gap-6 pt-4 border-t border-[#C8A45D]/30">
                <div>
                  <p className="font-serif text-2xl sm:text-3xl text-[#641E2B]">Master Wazas</p>
                  <p className="text-sm text-[#171717]/70 mt-1">
                    Traditional copper trami &amp; wood-fired deg preparation
                  </p>
                </div>
                <div>
                  <p className="font-serif text-2xl sm:text-3xl text-[#641E2B]">Full Kashmir</p>
                  <p className="text-sm text-[#171717]/70 mt-1">
                    Srinagar, Gulmarg, Pahalgam &amp; destination estates
                  </p>
                </div>
              </div>
              <div className="pt-2">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#641E2B] border-b border-[#C8A45D] pb-1 hover:text-[#4B141E] transition-colors"
                >
                  <span>Discover Our Story</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[340px] border border-[#C8A45D]/30 overflow-hidden bg-[#EFE9DA]">
                <ResilientImage
                  src={INTRO_IMAGE}
                  alt="Authentic Kashmiri Wazwan copper trami platter"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Our Services */}
      <section className="py-20 lg:py-24 bg-[#EFE9DA] border-y border-[#C8A45D]/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs tracking-[0.2em] uppercase text-[#641E2B] font-semibold">
                Curated Hospitality
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#171717] text-balance">
                Our Catering Services
              </h2>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#641E2B] border-b border-[#C8A45D] pb-1 hover:text-[#4B141E] whitespace-nowrap self-start md:self-auto"
            >
              <span>View All Services</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-96 bg-[#F8F4EA] border border-[#C8A45D]/20 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {services.map((service, index) => (
                <article
                  key={service.id}
                  className="bg-[#F8F4EA] border border-[#C8A45D]/30 flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <div>
                    <div className="aspect-[4/3] overflow-hidden bg-[#171717]">
                      <ResilientImage
                        src={service.imageUrl}
                        alt={service.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-6 space-y-3">
                      <p className="text-xs text-[#641E2B] font-medium">
                        <span className="tabular-nums">0{index + 1}.</span>
                        <span className="mx-2" aria-hidden="true">·</span>
                        <span>{service.subtitle}</span>
                      </p>
                      <h3 className="font-serif text-2xl text-[#171717]">{service.title}</h3>
                      <p className="text-sm text-[#171717]/75 leading-relaxed">
                        {service.description}
                      </p>
                    </div>
                  </div>
                  <div className="px-6 pb-6 pt-2 flex items-center justify-between border-t border-[#171717]/5">
                    <Link
                      to={`/book?service=${encodeURIComponent(service.title)}`}
                      className="inline-flex items-center gap-2 text-sm font-semibold text-[#641E2B] hover:text-[#4B141E] transition-colors"
                    >
                      <span>Enquire for Event</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. Signature Experiences */}
      <section className="py-20 lg:py-24 bg-[#641E2B] text-[#F8F4EA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <p className="text-xs tracking-[0.2em] uppercase text-[#C8A45D] font-medium">
                  Signature Experiences
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#F8F4EA] text-balance">
                  Royal Kashmiri Traditions &amp; Bespoke Gastronomy
                </h2>
                <p className="text-base text-[#F8F4EA]/80 leading-relaxed">
                  Every celebration carries its own rhythm. We pair heirloom Kashmiri Wazwan rituals with contemporary culinary precision.
                </p>
              </div>
              <div className="aspect-[4/3] border border-[#C8A45D]/40 overflow-hidden">
                <ResilientImage
                  src={WAZWAN_IMAGE}
                  alt="Traditional Kashmiri saffron phirni and brass samovar kahwa"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col justify-center">
              <div className="divide-y divide-[#C8A45D]/25 border-y border-[#C8A45D]/25">
                {SIGNATURE_EXPERIENCES.map((exp) => (
                  <div key={exp.number} className="py-6 flex flex-col sm:flex-row gap-4 sm:gap-8">
                    <span className="font-serif text-2xl text-[#C8A45D] tabular-nums shrink-0">
                      {exp.number}
                    </span>
                    <div className="space-y-1.5">
                      <h3 className="font-serif text-2xl text-[#F8F4EA]">{exp.title}</h3>
                      <p className="text-sm text-[#F8F4EA]/80 leading-relaxed">{exp.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="pt-8 flex flex-wrap gap-4">
                <Link
                  to="/wazwan"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#C8A45D] text-[#171717] text-sm font-semibold hover:bg-[#DFC488] transition-colors"
                >
                  <span>Explore Kashmiri Wazwan</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/menu"
                  className="inline-flex items-center gap-2 px-6 py-3 border border-[#C8A45D]/50 text-[#F8F4EA] text-sm font-semibold hover:border-[#C8A45D] transition-colors"
                >
                  <span>Browse Full Menu</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Why Choose Us */}
      <section className="py-20 lg:py-24 bg-[#F8F4EA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-14 space-y-3">
            <p className="text-xs tracking-[0.2em] uppercase text-[#641E2B] font-semibold">
              The Zaffran Standard
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#171717] text-balance">
              Why Families &amp; Institutions Choose Us
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-t border-l border-[#C8A45D]/30">
            {WHY_CHOOSE_US.map((item, idx) => (
              <div
                key={item.title}
                className="p-8 border-r border-b border-[#C8A45D]/30 bg-[#F8F4EA] space-y-3"
              >
                <div className="flex items-center justify-between text-xs text-[#641E2B] font-medium">
                  <span className="tabular-nums">0{idx + 1}</span>
                  <Check className="w-4 h-4 text-[#C8A45D]" aria-hidden="true" />
                </div>
                <h3 className="font-serif text-2xl text-[#171717]">{item.title}</h3>
                <p className="text-sm text-[#171717]/75 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Gallery Preview with Filter & Lightbox */}
      <section className="py-20 lg:py-24 bg-[#EFE9DA] border-y border-[#C8A45D]/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div className="space-y-3">
              <p className="text-xs tracking-[0.2em] uppercase text-[#641E2B] font-semibold">
                Visual Portfolio
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#171717]">
                From the Kitchens &amp; Banquets
              </h2>
            </div>
            <Link
              to="/gallery"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#641E2B] border-b border-[#C8A45D] pb-1 hover:text-[#4B141E] whitespace-nowrap self-start lg:self-auto"
            >
              <span>Open Full Gallery</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="flex flex-wrap gap-2 mb-10" role="tablist" aria-label="Gallery categories">
            {['All', ...GALLERY_CATEGORIES].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setGalleryFilter(cat)}
                className={`px-4 py-2 text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                  galleryFilter === cat
                    ? 'bg-[#641E2B] text-[#F8F4EA] border-[#641E2B]'
                    : 'bg-[#F8F4EA] text-[#171717]/80 border-[#C8A45D]/35 hover:border-[#641E2B]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredGallery.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightboxIndex(idx)}
                className="group text-left bg-[#F8F4EA] border border-[#C8A45D]/30 overflow-hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C8A45D]"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#171717]">
                  <ResilientImage
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="p-5 space-y-1.5">
                  <p className="text-xs text-[#641E2B] font-medium">{item.category}</p>
                  <h3 className="font-serif text-xl text-[#171717]">{item.title}</h3>
                  <p className="text-xs text-[#171717]/70 line-clamp-2">{item.caption}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Customer Testimonials (Clearly Labelled Demo Content) */}
      <section className="py-20 lg:py-24 bg-[#F8F4EA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div className="space-y-2">
              <p className="text-xs tracking-[0.2em] uppercase text-[#641E2B] font-semibold">
                Guest Reflections
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#171717]">
                Words from Celebrations
              </h2>
            </div>
            {testimonials.some((t) => t.isDemo) && (
              <p className="text-xs text-[#641E2B]/80">
                Sample demonstration reviews shown · Manage or replace with verified client reviews in Admin
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((item) => (
              <blockquote
                key={item.id}
                className="p-8 bg-[#EFE9DA] border border-[#C8A45D]/30 flex flex-col justify-between space-y-6"
              >
                <p className="font-serif text-lg sm:text-xl text-[#171717] leading-relaxed italic">
                  “{item.quote}”
                </p>
                <footer className="pt-4 border-t border-[#171717]/10 space-y-1">
                  <p className="text-sm font-semibold text-[#641E2B]">{item.clientName}</p>
                  <p className="text-xs text-[#171717]/70">
                    {item.eventType}
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    {item.eventLocation}
                  </p>
                  {item.isDemo && (
                    <p className="text-[11px] text-[#641E2B]/75 pt-1">
                      Demonstration placeholder review
                    </p>
                  )}
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Call to Action */}
      <section className="py-20 lg:py-24 bg-[#171717] text-[#F8F4EA] border-t border-[#C8A45D]/30">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <p className="text-xs tracking-[0.2em] uppercase text-[#C8A45D] font-medium">
            Reserve Your Celebration Date
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#F8F4EA] text-balance">
            {settings.ctaHeading}
          </h2>
          <p className="text-base text-[#F8F4EA]/75 max-w-2xl mx-auto leading-relaxed">
            Share your guest count, venue in Kashmir, and preferred culinary traditions. Our hospitality planners will prepare a tailored tasting and event proposal.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/book"
              className="inline-flex items-center gap-2 px-8 py-4 bg-[#C8A45D] text-[#171717] text-sm font-semibold hover:bg-[#DFC488] transition-colors"
            >
              <span>Request a Catering Quote</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <a
              href={`tel:${(settings.phone || '+91 7006770665').replace(/\s+/g, '')}`}
              className="inline-flex items-center gap-2 px-7 py-4 border border-[#F8F4EA]/50 text-[#F8F4EA] text-sm font-semibold hover:border-[#C8A45D] hover:text-[#C8A45D] transition-colors"
            >
              <span>Call Now</span>
            </a>
            <a
              href={
                'https://wa.me/' +
                (settings.whatsappNumber || '917006770665').replace(/\D/g, '') +
                '?text=' +
                encodeURIComponent(
                  'Hello Zaffran Hospitality, I am interested in your catering services. I would like to discuss my upcoming event.'
                )
              }
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-7 py-4 border border-[#C8A45D]/60 text-[#C8A45D] text-sm font-semibold hover:bg-[#C8A45D] hover:text-[#171717] transition-colors"
            >
              <span>Chat on WhatsApp</span>
            </a>
          </div>
        </div>
      </section>

      <LightboxModal
        items={filteredGallery}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />
    </div>
  );
}
