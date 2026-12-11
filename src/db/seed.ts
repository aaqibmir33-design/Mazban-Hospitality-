import { sql } from 'drizzle-orm';
import { db } from './index.ts';
import {
  galleryItems,
  menuItems,
  services,
  siteSettings,
  testimonials,
} from './schema.ts';

let seedPromise: Promise<void> | null = null;
let hasSeeded = false;

const IMG_HERO = '/src/assets/images/hero_wazwan_banquet_1796972291147.jpg';
const IMG_TRAMI = '/src/assets/images/dish_wazwan_trami_1796972292557.jpg';
const IMG_BUFFET = '/src/assets/images/wedding_buffet_luxury_1796972294219.jpg';
const IMG_GALA = '/src/assets/images/corporate_gala_dining_1796972295103.jpg';
const IMG_LIVE = '/src/assets/images/live_food_station_1796972293765.jpg';
const IMG_DESSERT = '/src/assets/images/kashmiri_desserts_kahwa_1796972294992.jpg';

export async function ensureSeeded(): Promise<void> {
  if (hasSeeded) return;
  if (seedPromise) return seedPromise;

  seedPromise = (async () => {
    try {
      const settingsCount = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(siteSettings);

      if ((settingsCount[0]?.count ?? 0) === 0) {
        await db.insert(siteSettings).values({
          businessName: 'ZAFFRAN HOSPITALITY',
          founderName: 'Aaqib Ahmad Mir',
          tagline: 'Where Every Celebration Becomes a Feast.',
          heroHeading: 'EXPERIENCE THE ART OF FINE HOSPITALITY',
          heroSubheading:
            'From royal Kashmiri Wazwan to unforgettable wedding celebrations, we bring exceptional flavours and hospitality to every occasion.',
          introHeading: 'A Tradition of Taste. A Passion for Hospitality.',
          introBody:
            'Rooted in the culinary heritage of the Kashmir Valley, Zaffran Hospitality brings ceremonial Wazwan craftsmanship, refined multi-cuisine kitchens, and attentive five-star service to milestone weddings, corporate summits, and private gatherings across Jammu & Kashmir.',
          ctaHeading: 'LET US MAKE YOUR CELEBRATION UNFORGETTABLE.',
          phone: '+91 7006770665',
          whatsappNumber: '+91 7006770665',
          email: '',
          officeAddress: 'Singhpora, Pattan, Jammu & Kashmir, India.',
          businessHours: 'Monday – Sunday · 9:00 AM – 9:00 PM IST',
          instagramUrl: '',
          facebookUrl: '',
          mapLat: '34.1656',
          mapLng: '74.5582',
          mapLocationLabel: 'Zaffran Hospitality · Singhpora, Pattan, Jammu & Kashmir',
        });
      }

      const servicesCount = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(services);

      if ((servicesCount[0]?.count ?? 0) === 0) {
        await db.insert(services).values([
          {
            slug: 'wedding-catering',
            title: 'Wedding Catering',
            subtitle: 'Grand Celebrations & Multi-Day Banquets',
            description:
              'Complete culinary orchestration for Mehndi, Nikah, Baraat, and Walima receptions with white-glove uniformed hospitality staff, custom tableware, and coordinated banquet flow.',
            highlights: [
              'Bespoke multi-course wedding menus',
              'Dedicated banquet captain & uniformed stewards',
              'Fine porcelain, brassware & linen presentation',
            ],
            imageUrl: IMG_BUFFET,
            sortOrder: 1,
            isActive: true,
          },
          {
            slug: 'traditional-kashmiri-wazwan',
            title: 'Traditional Kashmiri Wazwan',
            subtitle: 'Authentic Copper Trami & Master Wazas',
            description:
              'Prepared over aromatic wood-fired degs by seasoned Kashmiri Wazas using Pampore saffron, sun-dried spices, and hand-pounded meats, served ceremonially on engraved copper tramis.',
            highlights: [
              'Up to 36 ceremonial Wazwan courses',
              'Traditional Tash-t-Naer handwashing ritual',
              'Authentic copper tramis & samovar kahwa',
            ],
            imageUrl: IMG_TRAMI,
            sortOrder: 2,
            isActive: true,
          },
          {
            slug: 'corporate-catering',
            title: 'Corporate Catering',
            subtitle: 'Executive Summits & Institutional Galas',
            description:
              'Punctual, discreet hospitality tailored for board retreats, diplomatic dinners, destination conferences, and cultural receptions in Srinagar and Gulmarg.',
            highlights: [
              'Plated executive dining & curated buffets',
              'Artisanal kahwa & Kashmiri bakery breaks',
              'Seamless dietary & allergen labelling',
            ],
            imageUrl: IMG_GALA,
            sortOrder: 3,
            isActive: true,
          },
          {
            slug: 'private-parties',
            title: 'Private Parties',
            subtitle: 'Intimate Residence & Milestone Dinners',
            description:
              'Elevated home celebrations, anniversaries, and family feasts where our culinary brigade transforms private gardens and dining rooms into five-star venues.',
            highlights: [
              'Tailored menus for 25 to 200 guests',
              'Private chef & tableside finishing service',
              'Full post-event kitchen & tableware care',
            ],
            imageUrl: IMG_DESSERT,
            sortOrder: 4,
            isActive: true,
          },
          {
            slug: 'outdoor-catering',
            title: 'Outdoor Catering',
            subtitle: 'Garden Lawns, Heritage Estates & Valley Resorts',
            description:
              'Self-contained mobile culinary kitchens engineered for lakeside lawns, orchard estates, Pahalgam meadows, and heritage houseboat gatherings.',
            highlights: [
              'Weather-ready live kitchen & chafing infrastructure',
              'Charcoal tandoor & live Wazwan grill stations',
              'High-volume precision service across large estates',
            ],
            imageUrl: IMG_LIVE,
            sortOrder: 5,
            isActive: true,
          },
          {
            slug: 'luxury-event-dining',
            title: 'Luxury Event Dining',
            subtitle: 'Bespoke Tablescapes & Multi-Cuisine Showcases',
            description:
              'Curated fusion of Kashmiri heritage, royal Mughlai, North Indian, and Continental gastronomy styled with floral candelabras and handloom textiles.',
            highlights: [
              'Multi-cuisine gourmet tasting menus',
              'Custom-printed menu cards & linen styling',
              'Artisanal mocktails, kahwa & dessert bars',
            ],
            imageUrl: IMG_HERO,
            sortOrder: 6,
            isActive: true,
          },
        ]);
      }

      const menuCount = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(menuItems);

      if ((menuCount[0]?.count ?? 0) === 0) {
        await db.insert(menuItems).values([
          {
            name: 'Rista',
            category: 'Traditional Kashmiri Wazwan',
            description:
              'Hand-pounded tender lamb meatballs simmered in a velvety crimson gravy infused with Kashmiri mirch, saffron, and green cardamom.',
            samplePrice: 'Sample Price · Editable in Admin',
            isVegetarian: false,
            isSignature: true,
            imageUrl: IMG_TRAMI,
            sortOrder: 1,
            isAvailable: true,
          },
          {
            name: 'Gushtaba',
            category: 'Traditional Kashmiri Wazwan',
            description:
              'The crowning finale of Wazwan: silken pounded mutton spheres poached gently in spiced yoghurt gravy scented with fennel and dried mint.',
            samplePrice: 'Sample Price · Editable in Admin',
            isVegetarian: false,
            isSignature: true,
            imageUrl: IMG_TRAMI,
            sortOrder: 2,
            isAvailable: true,
          },
          {
            name: 'Tabak Maaz',
            category: 'Traditional Kashmiri Wazwan',
            description:
              'Succulent lamb ribs braised in milk and aromatic whole spices, then pan-seared in pure ghee until crisp and golden.',
            samplePrice: 'Sample Price · Editable in Admin',
            isVegetarian: false,
            isSignature: true,
            imageUrl: IMG_HERO,
            sortOrder: 3,
            isAvailable: true,
          },
          {
            name: 'Kashmiri Rogan Josh',
            category: 'Traditional Kashmiri Wazwan',
            description:
              'Slow-cooked tender cuts of mutton in rich cockscomb flower and Kashmiri red chilli essence finished with saffron.',
            samplePrice: 'Sample Price · Editable in Admin',
            isVegetarian: false,
            isSignature: false,
            imageUrl: IMG_TRAMI,
            sortOrder: 4,
            isAvailable: true,
          },
          {
            name: 'Nadroo Yakhni',
            category: 'Kashmiri Vegetarian Dishes',
            description:
              'Crisp Dal Lake lotus stems delicately simmered in tempered yoghurt, dry ginger, black cardamom, and fragrant fennel.',
            samplePrice: 'Sample Price · Editable in Admin',
            isVegetarian: true,
            isSignature: true,
            imageUrl: IMG_TRAMI,
            sortOrder: 5,
            isAvailable: true,
          },
          {
            name: 'Kashmiri Dum Aloo',
            category: 'Kashmiri Vegetarian Dishes',
            description:
              'Golden-fried baby potatoes slow-braised in a vibrant ginger-fennel Kashmiri chilli emulsion without onion or garlic.',
            samplePrice: 'Sample Price · Editable in Admin',
            isVegetarian: true,
            isSignature: false,
            imageUrl: IMG_BUFFET,
            sortOrder: 6,
            isAvailable: true,
          },
          {
            name: 'Chaman Qaliya',
            category: 'Kashmiri Vegetarian Dishes',
            description:
              'Artisanal paneer cubes cooked in a luminous saffron and turmeric milk gravy scented with green cardamom and cloves.',
            samplePrice: 'Sample Price · Editable in Admin',
            isVegetarian: true,
            isSignature: false,
            imageUrl: IMG_BUFFET,
            sortOrder: 7,
            isAvailable: true,
          },
          {
            name: 'Dal Bukhara & Artisanal Naan',
            category: 'Indian Cuisine',
            description:
              'Overnight charcoal-simmered black lentils enriched with cultured butter and sun-ripened tomatoes, paired with flaky tandoori breads.',
            samplePrice: 'Sample Price · Editable in Admin',
            isVegetarian: true,
            isSignature: false,
            imageUrl: IMG_GALA,
            sortOrder: 8,
            isAvailable: true,
          },
          {
            name: 'Murgh Makhani Heritage',
            category: 'Indian Cuisine',
            description:
              'Char-grilled tandoori chicken folded into a silky smoked tomato, fenugreek, and heirloom cashew reduction.',
            samplePrice: 'Sample Price · Editable in Admin',
            isVegetarian: false,
            isSignature: false,
            imageUrl: IMG_LIVE,
            sortOrder: 9,
            isAvailable: true,
          },
          {
            name: 'Awadhi Subz & Gosht Dum Biryani',
            category: 'Mughlai Cuisine',
            description:
              'Aged basmati layered with rosewater, Pampore saffron, caramelised shallots, and slow-sealed dum aromatics.',
            samplePrice: 'Sample Price · Editable in Admin',
            isVegetarian: false,
            isSignature: true,
            imageUrl: IMG_HERO,
            sortOrder: 10,
            isAvailable: true,
          },
          {
            name: 'Galouti & Seekh Kabab Platter',
            category: 'Mughlai Cuisine',
            description:
              'Charcoal-kissed melt-in-the-mouth minced kababs served tableside with saffron warqi paratha and mint chutney.',
            samplePrice: 'Sample Price · Editable in Admin',
            isVegetarian: false,
            isSignature: false,
            imageUrl: IMG_LIVE,
            sortOrder: 11,
            isAvailable: true,
          },
          {
            name: 'Herb-Crusted Trout & Wild Mushroom Velouté',
            category: 'Continental Cuisine',
            description:
              'Kashmiri valley rainbow trout seared with thyme butter alongside charred asparagus and truffle-infused wild mushroom velouté.',
            samplePrice: 'Sample Price · Editable in Admin',
            isVegetarian: false,
            isSignature: false,
            imageUrl: IMG_GALA,
            sortOrder: 12,
            isAvailable: true,
          },
          {
            name: 'Roasted Burrata & Heirloom Fig Tartine',
            category: 'Continental Cuisine',
            description:
              'Creamy burrata plated with balsamic-glazed Kashmir figs, toasted walnuts, and micro-herbs for seated gala receptions.',
            samplePrice: 'Sample Price · Editable in Admin',
            isVegetarian: true,
            isSignature: false,
            imageUrl: IMG_GALA,
            sortOrder: 13,
            isAvailable: true,
          },
          {
            name: 'Shahi Saffron Phirni',
            category: 'Desserts',
            description:
              'Chilled stone-ground rice pudding infused with Pampore saffron, served in earthen kulhads with pistachios, rose petals, and silver varq.',
            samplePrice: 'Sample Price · Editable in Admin',
            isVegetarian: true,
            isSignature: true,
            imageUrl: IMG_DESSERT,
            sortOrder: 14,
            isAvailable: true,
          },
          {
            name: 'Badam & Shufta Halwa',
            category: 'Desserts',
            description:
              'Traditional Kashmiri celebratory sweet of toasted almonds, walnuts, figs, and saffron-kissed paneer cubes glazed in warm honeyed ghee.',
            samplePrice: 'Sample Price · Editable in Admin',
            isVegetarian: true,
            isSignature: false,
            imageUrl: IMG_DESSERT,
            sortOrder: 15,
            isAvailable: true,
          },
          {
            name: 'Samovar Kashmiri Kahwa',
            category: 'Beverages',
            description:
              'Poured steaming from an engraved copper samovar—green tea steeped with Pampore saffron, cinnamon bark, green cardamom, and toasted almonds.',
            samplePrice: 'Sample Price · Editable in Admin',
            isVegetarian: true,
            isSignature: true,
            imageUrl: IMG_DESSERT,
            sortOrder: 16,
            isAvailable: true,
          },
          {
            name: 'Noon Chai (Sheer Chai)',
            category: 'Beverages',
            description:
              'Velvety rose-tinted Kashmiri salted tea slow-whisked with milk and garnished with crushed pistachios for morning and evening receptions.',
            samplePrice: 'Sample Price · Editable in Admin',
            isVegetarian: true,
            isSignature: false,
            imageUrl: IMG_LIVE,
            sortOrder: 17,
            isAvailable: true,
          },
        ]);
      }

      const galleryCount = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(galleryItems);

      if ((galleryCount[0]?.count ?? 0) === 0) {
        await db.insert(galleryItems).values([
          {
            title: 'Ceremonial Copper Trami',
            category: 'Kashmiri Wazwan',
            caption:
              'Hand-hammered copper trami laden with Rista, Gushtaba, Tabak Maaz, and Pampore saffron rice.',
            imageUrl: IMG_TRAMI,
            sortOrder: 1,
          },
          {
            title: 'Mughal Garden Reception Pavilion',
            category: 'Wedding Buffets',
            caption:
              'Grand brass chafing stations styled beneath crystal chandeliers overlooking the Kashmir Valley.',
            imageUrl: IMG_BUFFET,
            sortOrder: 2,
          },
          {
            title: 'Royal Wazwan Banquet Seating',
            category: 'Traditional Food Presentation',
            caption:
              'Candlelit wedding dining table dressed in deep burgundy velvet and embroidered Kashmiri gold runners.',
            imageUrl: IMG_HERO,
            sortOrder: 3,
          },
          {
            title: 'Formal Gala Tablescape',
            category: 'Luxury Dining Arrangements',
            caption:
              'Fine ivory porcelain, brushed gold flatware, and bespoke printed menus for seated corporate & wedding dinners.',
            imageUrl: IMG_GALA,
            sortOrder: 4,
          },
          {
            title: 'Floral & Brass Styling',
            category: 'Catering Decorations',
            caption:
              'Burgundy dahlias, ivory garden roses, and heritage brassware curated for evening wedding receptions.',
            imageUrl: IMG_GALA,
            sortOrder: 5,
          },
          {
            title: 'Live Charcoal Grill & Samovar Station',
            category: 'Live Food Stations',
            caption:
              'Master chefs finishing seekh kababs over glowing coals beside a steaming copper Kashmiri kahwa samovar.',
            imageUrl: IMG_LIVE,
            sortOrder: 6,
          },
          {
            title: 'Saffron Phirni & Brass Kahwa Service',
            category: 'Traditional Food Presentation',
            caption:
              'Artisanal dessert and samovar tea presentation garnished with crushed pistachios and dried rose petals.',
            imageUrl: IMG_DESSERT,
            sortOrder: 7,
          },
        ]);
      }

      const testimonialsCount = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(testimonials);

      if ((testimonialsCount[0]?.count ?? 0) === 0) {
        await db.insert(testimonials).values([
          {
            clientName: 'Faisal & Zoya Mir (Sample Demonstration)',
            eventType: 'Royal Kashmiri Wedding · 450 Guests',
            eventLocation: 'Srinagar, Kashmir',
            quote:
              'Every trami arrived piping hot with impeccable timing, and our out-of-state guests could not stop talking about the Tabak Maaz, Saffron Phirni, and warm samovar kahwa hospitality.',
            isDemo: true,
            isPublished: true,
          },
          {
            clientName: 'Dr.Tariq Lone (Sample Demonstration)',
            eventType: 'Medical Conference Gala · 180 Guests',
            eventLocation: 'Gulmarg, Kashmir',
            quote:
              'From executive tea breaks to our formal three-course Kashmiri and Continental banquet, the service brigade operated with quiet five-star precision throughout.',
            isDemo: true,
            isPublished: true,
          },
          {
            clientName: 'Sana & Kabir Raina (Sample Demonstration)',
            eventType: 'Garden Walima Reception · 320 Guests',
            eventLocation: 'Pahalgam, Kashmir',
            quote:
              'Zaffran Hospitality transformed our family lawn into a royal dining sanctuary. Their custom vegetarian Kashmiri spread and live grill stations delighted every generation.',
            isDemo: true,
            isPublished: true,
          },
        ]);
      }

      hasSeeded = true;
    } catch (error) {
      seedPromise = null;
      console.error('Database seed failed:', error);
      throw error;
    }
  })();

  return seedPromise;
}
