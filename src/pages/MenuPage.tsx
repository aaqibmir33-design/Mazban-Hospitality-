import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import { useSiteData } from '../context/SiteContext';
import { MENU_CATEGORIES } from '../types';
import { usePageSeo } from '../utils/seo';
import { ResilientImage } from '../components/ResilientImage';

export function MenuPage() {
  const { menuItems, loading } = useSiteData();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [vegOnly, setVegOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  usePageSeo(
    'Our Menu – Kashmiri Wazwan, Indian, Mughlai & Continental Cuisine',
    'Browse Zaffran Hospitality culinary offerings across Traditional Kashmiri Wazwan, Kashmiri Vegetarian Dishes, Indian, Mughlai, Continental, Desserts, and Beverages.',
    '/menu'
  );

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return menuItems.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (vegOnly && !item.isVegetarian) return false;
      if (q && !item.name.toLowerCase().includes(q) && !item.description.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [menuItems, selectedCategory, vegOnly, searchQuery]);

  return (
    <div className="bg-[#F8F4EA]">
      <section className="bg-[#641E2B] text-[#F8F4EA] py-20 border-b border-[#C8A45D]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="text-xs tracking-[0.2em] uppercase text-[#C8A45D]">Culinary Repertoire</p>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl">Our Catering Menu</h1>
          <p className="text-base sm:text-lg text-[#F8F4EA]/85 max-w-2xl leading-relaxed">
            Seven curated culinary traditions crafted for bespoke wedding feasts, corporate receptions, and private celebrations. Pricing placeholders shown are editable samples—final quotes depend on guest count and service style.
          </p>
        </div>
      </section>

      <section className="py-12 border-b border-[#C8A45D]/25 bg-[#EFE9DA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search
                className="w-4 h-4 text-[#171717]/50 absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search dishes, ingredients, or cuisines..."
                aria-label="Search menu dishes"
                className="w-full pl-10 pr-4 py-2.5 bg-[#F8F4EA] border border-[#C8A45D]/40 text-sm text-[#171717] focus:outline-none focus:border-[#641E2B]"
              />
            </div>

            <label className="inline-flex items-center gap-2.5 text-sm font-medium text-[#171717] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={vegOnly}
                onChange={(e) => setVegOnly(e.target.checked)}
                className="w-4 h-4 accent-[#641E2B]"
              />
              <span>Vegetarian Dishes Only</span>
            </label>
          </div>

          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Menu categories">
            {['All', ...MENU_CATEGORIES].map((cat) => (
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
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="h-80 bg-[#EFE9DA] animate-pulse border border-[#C8A45D]/20" />
              ))}
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="p-12 text-center bg-[#EFE9DA] border border-[#C8A45D]/30 space-y-3">
              <p className="font-serif text-2xl text-[#171717]">No matching dishes found</p>
              <p className="text-sm text-[#171717]/70">
                Try clearing your search or switching menu categories.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredItems.map((dish) => (
                <article
                  key={dish.id}
                  className="bg-[#EFE9DA] border border-[#C8A45D]/30 flex flex-col justify-between overflow-hidden"
                >
                  <div>
                    <div className="aspect-[4/3] overflow-hidden bg-[#171717]">
                      <ResilientImage
                        src={dish.imageUrl}
                        alt={dish.name}
                        fallbackTitle={dish.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-6 space-y-2.5">
                      <p className="text-xs text-[#641E2B] font-medium">
                        <span>{dish.category}</span>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span>{dish.isVegetarian ? 'Vegetarian' : 'Non-Vegetarian'}</span>
                        {dish.isSignature && (
                          <>
                            <span className="mx-1.5" aria-hidden="true">·</span>
                            <span>House Signature</span>
                          </>
                        )}
                      </p>
                      <h2 className="font-serif text-2xl text-[#171717]">{dish.name}</h2>
                      <p className="text-sm text-[#171717]/75 leading-relaxed">
                        {dish.description}
                      </p>
                    </div>
                  </div>
                  <div className="px-6 py-4 border-t border-[#171717]/10 flex items-center justify-between gap-2 bg-[#F8F4EA]/60">
                    <span className="text-xs text-[#171717]/65 tabular-nums">
                      {dish.samplePrice || 'Custom quote per guest'}
                    </span>
                    <Link
                      to={`/book?cuisine=${encodeURIComponent(dish.category)}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#641E2B] hover:underline whitespace-nowrap"
                    >
                      <span>Request Quote</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
