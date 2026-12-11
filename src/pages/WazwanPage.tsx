import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useSiteData } from '../context/SiteContext';
import { usePageSeo } from '../utils/seo';
import { ResilientImage } from '../components/ResilientImage';

const WAZWAN_HERO = '/src/assets/images/dish_wazwan_trami_1796972292557.jpg';
const WAZWAN_TABLE = '/src/assets/images/hero_wazwan_banquet_1796972291147.jpg';

const RITUAL_STEPS = [
  {
    step: '01',
    title: 'Tash-t-Naer Welcome',
    text: 'Before the feast begins, guests are greeted with warm rose-scented water poured from an engraved copper Tash-t-Naer ewer.',
  },
  {
    step: '02',
    title: 'The Copper Trami',
    text: 'Four guests gather around a single gleaming copper trami mounded with fragrant Pampore saffron rice and delicate seekh kababs.',
  },
  {
    step: '03',
    title: 'Sequential Course Mastery',
    text: 'Master Wazas serve Tabak Maaz, Rista, Rogan Josh, Dhaniwal Korma, Aab Gosht, and Yakhni in unbroken ceremonial rhythm.',
  },
  {
    step: '04',
    title: 'Gushtaba & Samovar Kahwa',
    text: 'Velvety Gushtaba in spiced yoghurt gravy marks the traditional culmination, followed by saffron Phirni and steaming Kahwa.',
  },
];

export function WazwanPage() {
  const { menuItems } = useSiteData();

  usePageSeo(
    'Kashmiri Wazwan Catering – Authentic Copper Trami & Master Wazas in Srinagar',
    'Book authentic Traditional Kashmiri Wazwan catering in Srinagar and across Kashmir. Prepared by master Wazas over wood fires and served on ceremonial copper tramis.',
    '/wazwan'
  );

  const wazwanDishes = menuItems.filter(
    (item) => item.category === 'Traditional Kashmiri Wazwan'
  );

  return (
    <div className="bg-[#F8F4EA]">
      <section className="bg-[#171717] text-[#F8F4EA] border-b border-[#C8A45D]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <p className="text-xs tracking-[0.2em] uppercase text-[#C8A45D]">
              Royal Culinary Heritage
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-balance">
              Traditional Kashmiri Wazwan
            </h1>
            <p className="text-base sm:text-lg text-[#F8F4EA]/85 leading-relaxed">
              More than a banquet, Kashmiri Wazwan is a living art form. Our master Wazas prepare each course overnight over aromatic hardwood embers, honouring authentic spice proportions and ceremonial copper trami service.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                to="/book?cuisine=Traditional%20Kashmiri%20Wazwan"
                className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#C8A45D] text-[#171717] text-sm font-semibold hover:bg-[#DFC488] transition-colors"
              >
                <span>Book a Wazwan Feast</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                to="/menu"
                className="inline-flex items-center gap-2 px-7 py-3.5 border border-[#C8A45D]/50 text-[#F8F4EA] text-sm font-semibold hover:border-[#C8A45D] transition-colors"
              >
                <span>View Full Menu</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[320px] border border-[#C8A45D]/40 overflow-hidden">
              <ResilientImage
                src={WAZWAN_HERO}
                alt="Ceremonial Kashmiri Wazwan copper trami"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-[#EFE9DA] border-b border-[#C8A45D]/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12 space-y-3">
            <p className="text-xs tracking-[0.2em] uppercase text-[#641E2B] font-semibold">
              Ceremonial Etiquette
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#171717]">
              The Ritual of the Copper Trami
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {RITUAL_STEPS.map((item) => (
              <div key={item.step} className="bg-[#F8F4EA] border border-[#C8A45D]/30 p-7 space-y-3">
                <span className="font-serif text-3xl text-[#C8A45D] tabular-nums block">
                  {item.step}
                </span>
                <h3 className="font-serif text-2xl text-[#171717]">{item.title}</h3>
                <p className="text-sm text-[#171717]/75 leading-relaxed">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5 space-y-6">
              <h2 className="font-serif text-3xl sm:text-4xl text-[#171717]">
                Signature Wazwan Courses
              </h2>
              <p className="text-base text-[#171717]/80 leading-relaxed">
                From seven-course intimate family gatherings to full 36-dish royal wedding feasts, every Wazwan menu is customised to your celebration.
              </p>
              <div className="aspect-[4/3] border border-[#C8A45D]/30 overflow-hidden">
                <ResilientImage
                  src={WAZWAN_TABLE}
                  alt="Royal Kashmiri wedding banquet setting"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-7 divide-y divide-[#C8A45D]/30 border-y border-[#C8A45D]/30">
              {wazwanDishes.map((dish) => (
                <div key={dish.id} className="py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h3 className="font-serif text-2xl text-[#171717]">{dish.name}</h3>
                    <p className="text-sm text-[#171717]/75 max-w-xl leading-relaxed">
                      {dish.description}
                    </p>
                  </div>
                  {dish.samplePrice && (
                    <span className="text-xs text-[#641E2B] font-medium whitespace-nowrap shrink-0">
                      {dish.samplePrice}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
