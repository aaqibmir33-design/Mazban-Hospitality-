import React, { useMemo, useState } from 'react';
import { useSiteData } from '../context/SiteContext';
import { GALLERY_CATEGORIES } from '../types';
import { usePageSeo } from '../utils/seo';
import { ResilientImage } from '../components/ResilientImage';
import { LightboxModal } from '../components/LightboxModal';

export function GalleryPage() {
  const { galleryItems, loading } = useSiteData();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  usePageSeo(
    'Gallery – Kashmiri Wazwan, Wedding Buffets & Luxury Dining',
    'Explore Zaffran Hospitality photographic portfolio featuring Kashmiri Wazwan copper tramis, wedding buffets, luxury dining tablescapes, and live food stations.',
    '/gallery'
  );

  const filteredItems = useMemo(() => {
    if (selectedCategory === 'All') return galleryItems;
    return galleryItems.filter((item) => item.category === selectedCategory);
  }, [galleryItems, selectedCategory]);

  return (
    <div className="bg-[#F8F4EA]">
      <section className="bg-[#641E2B] text-[#F8F4EA] py-20 border-b border-[#C8A45D]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="text-xs tracking-[0.2em] uppercase text-[#C8A45D]">Portfolio</p>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl">Hospitality Gallery</h1>
          <p className="text-base sm:text-lg text-[#F8F4EA]/85 max-w-2xl leading-relaxed">
            A visual chronicle of ceremonial copper tramis, floral wedding buffets, candlelit formal tablescapes, and live culinary stations across Kashmir.
          </p>
        </div>
      </section>

      <section className="py-10 bg-[#EFE9DA] border-b border-[#C8A45D]/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter gallery by category">
            {['All', ...GALLERY_CATEGORIES].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-[#641E2B] text-[#F8F4EA] border-[#641E2B]'
                    : 'bg-[#F8F4EA] text-[#171717]/80 border-[#C8A45D]/35 hover:border-[#641E2B]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="h-72 bg-[#EFE9DA] animate-pulse border border-[#C8A45D]/20" />
              ))}
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="p-12 text-center bg-[#EFE9DA] border border-[#C8A45D]/30">
              <p className="font-serif text-2xl text-[#171717]">No photographs in this category yet</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredItems.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  className="group text-left bg-[#EFE9DA] border border-[#C8A45D]/30 overflow-hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C8A45D]"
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
                    <h2 className="font-serif text-xl text-[#171717]">{item.title}</h2>
                    <p className="text-xs text-[#171717]/75 leading-relaxed">{item.caption}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      <LightboxModal
        items={filteredItems}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />
    </div>
  );
}
