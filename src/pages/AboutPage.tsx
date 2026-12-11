import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useSiteData } from '../context/SiteContext';
import { usePageSeo } from '../utils/seo';
import { ResilientImage } from '../components/ResilientImage';

const ABOUT_IMG = '/src/assets/images/corporate_gala_dining_1796972295103.jpg';
const KITCHEN_IMG = '/src/assets/images/live_food_station_1796972293765.jpg';

const VALUES = [
  {
    number: '01',
    title: 'Authentic Kashmiri Lineage',
    body: 'Our Wazas honour generations-old preparation methods—hand-pounding prime cuts on walnut stone blocks and slow-simmering over fragrant wood fires.',
  },
  {
    number: '02',
    title: 'Five-Star Hygiene & Sourcing',
    body: 'Every spice, saffron strand from Pampore, and copper vessel passes strict food-safety and sanitation protocols before service.',
  },
  {
    number: '03',
    title: 'Gracious Guest-First Service',
    body: 'Kashmiri Mehmaan Nawazi is at the heart of every event—ensuring elders, families, and international guests feel genuinely cared for.',
  },
];

export function AboutPage() {
  const { settings } = useSiteData();

  usePageSeo(
    'About Us – Kashmiri Culinary Heritage & Luxury Catering',
    'Learn about Zaffran Hospitality in Kashmir, Jammu & Kashmir. Discover our master Wazas, multi-cuisine culinary teams, and dedication to fine event hospitality.',
    '/about'
  );

  return (
    <div className="bg-[#F8F4EA]">
      <section className="bg-[#641E2B] text-[#F8F4EA] py-20 lg:py-24 border-b border-[#C8A45D]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl space-y-5">
          <p className="text-xs tracking-[0.2em] uppercase text-[#C8A45D]">About Zaffran Hospitality</p>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-balance">
            {settings.introHeading}
          </h1>
          <p className="text-base sm:text-lg text-[#F8F4EA]/85 leading-relaxed max-w-2xl">
            “{settings.tagline}” — Founded by {settings.founderName} in {settings.officeAddress}
          </p>
        </div>
      </section>

      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
          <div className="lg:col-span-6 space-y-6 flex flex-col justify-center">
            <h2 className="font-serif text-3xl sm:text-4xl text-[#171717]">
              Where Royal Valley Tradition Meets Contemporary Banquet Precision
            </h2>
            <p className="text-base text-[#171717]/80 leading-relaxed">{settings.introBody}</p>
            <p className="text-base text-[#171717]/80 leading-relaxed">
              Headquartered in {settings.officeAddress} under the leadership of Founder{' '}
              <strong>{settings.founderName}</strong>, our brigade handles menu engineering, live kitchens, fine tableware, and uniformed service for celebrations across Srinagar, Pattan, Gulmarg, Pahalgam, and Jammu &amp; Kashmir.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                to="/book"
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#641E2B] text-[#F8F4EA] text-sm font-semibold hover:bg-[#4B141E] transition-colors"
              >
                <span>Book Your Event</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <a
                href={`tel:${(settings.phone || '+91 7006770665').replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-2 px-6 py-3 border border-[#641E2B] text-[#641E2B] text-sm font-semibold hover:bg-[#641E2B] hover:text-[#F8F4EA] transition-colors"
              >
                <span>Call Now</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="border border-[#C8A45D]/30 overflow-hidden min-h-[280px]">
              <ResilientImage
                src={ABOUT_IMG}
                alt="Luxury formal banquet table setting"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="border border-[#C8A45D]/30 overflow-hidden min-h-[280px]">
              <ResilientImage
                src={KITCHEN_IMG}
                alt="Live catering culinary station with samovar"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-[#EFE9DA] border-t border-[#C8A45D]/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-serif text-3xl sm:text-4xl text-[#171717] mb-12">
            Our Guiding Pillars
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {VALUES.map((val) => (
              <div key={val.number} className="bg-[#F8F4EA] border border-[#C8A45D]/30 p-8 space-y-3">
                <span className="font-serif text-3xl text-[#C8A45D] tabular-nums block">
                  {val.number}
                </span>
                <h3 className="font-serif text-2xl text-[#171717]">{val.title}</h3>
                <p className="text-sm text-[#171717]/75 leading-relaxed">{val.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
