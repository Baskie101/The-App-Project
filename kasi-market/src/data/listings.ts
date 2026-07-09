/**
 * Sample listings for the marketplace — now from sellers around the world.
 *
 * This is the starter ("seed") data so a brand-new app already looks alive.
 * Real listings that people post are saved in the backend (see src/data/backend)
 * and shown alongside / instead of these.
 */

import type { CurrencyCode } from '@/constants/currencies';

export type Listing = {
  id: string;
  title: string;
  price: number;
  currency: CurrencyCode; // each seller prices in their own money
  category: string;
  business: string;
  location: string; // city
  country: string;
  description: string;
  image: string;
  phone: string; // international format for call + WhatsApp, e.g. 27821234567
  rating: number;
  featured?: boolean;
  /**
   * The seller's own trade-agreement terms for THIS product (optional). When
   * set, these are folded into the agreement both people sign when trading on
   * this listing — e.g. "sold as-is, no refunds", "deposit required", etc.
   */
  agreementTerms?: string;
  /** True for listings a real user posted (vs. the seed demo data). */
  userPosted?: boolean;
};

export const CATEGORIES = [
  'All',
  'Food',
  'Fashion',
  'Beauty',
  'Electronics',
  'Services',
  'Home',
  'Crafts',
] as const;

// Reliable demo photos (random but stable per seed).
const img = (seed: string) => `https://picsum.photos/seed/${seed}/800/600`;

export const SEED_LISTINGS: Listing[] = [
  {
    id: 'seed-1',
    title: 'Handmade Leather Tote Bag',
    price: 89,
    currency: 'USD',
    category: 'Fashion',
    business: 'Brooklyn Leather Co.',
    location: 'New York, USA',
    country: 'United States',
    description:
      'Full-grain leather tote, hand-stitched and built to last a lifetime. Fits a 15" laptop. Ships worldwide in 3–5 days.',
    image: img('totebag'),
    phone: '12025550143',
    rating: 4.9,
    featured: true,
  },
  {
    id: 'seed-2',
    title: 'Ankara Print Maxi Dress',
    price: 18500,
    currency: 'NGN',
    category: 'Fashion',
    business: 'Lagos Threads',
    location: 'Lagos, Nigeria',
    country: 'Nigeria',
    description:
      'Vibrant Ankara maxi dress, tailored to fit. Custom sizes available — message us your measurements. Bold, beautiful, one of a kind.',
    image: img('ankara'),
    phone: '2348012345678',
    rating: 4.8,
    featured: true,
  },
  {
    id: 'seed-3',
    title: 'Single-Origin Coffee Beans (1kg)',
    price: 24.5,
    currency: 'EUR',
    category: 'Food',
    business: 'Berlin Roastery',
    location: 'Berlin, Germany',
    country: 'Germany',
    description:
      'Freshly roasted Ethiopian beans, notes of blueberry and dark chocolate. Roasted to order, shipped within 24 hours.',
    image: img('coffee'),
    phone: '4915123456789',
    rating: 4.7,
  },
  {
    id: 'seed-4',
    title: 'Gel Nails & Lash Set',
    price: 350,
    currency: 'ZAR',
    category: 'Beauty',
    business: 'Glow by Naledi',
    location: 'Cape Town, South Africa',
    country: 'South Africa',
    description:
      'Professional gel overlays, acrylics and classic lash sets. Clean home studio. Book your slot on WhatsApp.',
    image: img('nails'),
    phone: '27821112266',
    rating: 5.0,
    featured: true,
  },
  {
    id: 'seed-5',
    title: 'Refurbished iPhone 13 (128GB)',
    price: 32999,
    currency: 'INR',
    category: 'Electronics',
    business: 'Mumbai Mobiles',
    location: 'Mumbai, India',
    country: 'India',
    description:
      'Certified refurbished iPhone 13, battery health 90%+. 6-month warranty. Cash on delivery available in Mumbai.',
    image: img('iphone13'),
    phone: '919812345678',
    rating: 4.4,
  },
  {
    id: 'seed-6',
    title: 'Hand-Woven Rattan Basket',
    price: 1250,
    currency: 'PHP',
    category: 'Home',
    business: 'Cebu Weavers',
    location: 'Cebu, Philippines',
    country: 'Philippines',
    description:
      'Eco-friendly rattan storage basket, woven by local artisans. Perfect for plants, laundry or décor. Supports a women’s co-op.',
    image: img('basket'),
    phone: '639171234567',
    rating: 4.9,
  },
  {
    id: 'seed-7',
    title: 'Custom Sneaker Cleaning & Restore',
    price: 25,
    currency: 'GBP',
    category: 'Services',
    business: 'Fresh Kicks London',
    location: 'London, UK',
    country: 'United Kingdom',
    description:
      'We bring tired sneakers back to life — deep clean, sole whitening and protection. Drop-off or local collection.',
    image: img('sneakers'),
    phone: '447700900123',
    rating: 4.9,
    featured: true,
  },
  {
    id: 'seed-8',
    title: 'Beaded Maasai Bracelets (Set of 5)',
    price: 1800,
    currency: 'KES',
    category: 'Crafts',
    business: 'Nairobi Beadworks',
    location: 'Nairobi, Kenya',
    country: 'Kenya',
    description:
      'Hand-beaded bracelets made by Maasai artisans. Bright traditional patterns. Every purchase supports the community.',
    image: img('beads'),
    phone: '254712345678',
    rating: 4.8,
  },
  {
    id: 'seed-9',
    title: 'Artisan Sourdough Loaf',
    price: 9,
    currency: 'CAD',
    category: 'Food',
    business: 'Toronto Bake House',
    location: 'Toronto, Canada',
    country: 'Canada',
    description:
      'Naturally leavened sourdough, 48-hour ferment, crackly crust. Baked fresh daily. Local pickup or same-day delivery.',
    image: img('sourdough'),
    phone: '14165550198',
    rating: 4.7,
  },
  {
    id: 'seed-10',
    title: 'Handmade Soy Candles (3-pack)',
    price: 39,
    currency: 'AUD',
    category: 'Home',
    business: 'Byron Bay Candles',
    location: 'Byron Bay, Australia',
    country: 'Australia',
    description:
      'Natural soy wax candles with essential oils. Clean burn, 40+ hours each. Gift-boxed and ready to ship.',
    image: img('candles'),
    phone: '61412345678',
    rating: 4.9,
  },
  {
    id: 'seed-11',
    title: 'Açaí Bowl Meal Kit',
    price: 49.9,
    currency: 'BRL',
    category: 'Food',
    business: 'Rio Açaí',
    location: 'Rio de Janeiro, Brazil',
    country: 'Brazil',
    description:
      'Make café-quality açaí bowls at home. Frozen pulp, granola and toppings for 6 servings. Delivered chilled.',
    image: img('acai'),
    phone: '5521987654321',
    rating: 4.6,
  },
  {
    id: 'seed-12',
    title: 'Kente Cloth Throw Pillow',
    price: 180,
    currency: 'GHS',
    category: 'Crafts',
    business: 'Accra Home Crafts',
    location: 'Accra, Ghana',
    country: 'Ghana',
    description:
      'Authentic Kente-woven throw pillow cover. Adds warmth and colour to any room. Handmade by Ghanaian weavers.',
    image: img('kente'),
    phone: '233241234567',
    rating: 4.8,
  },
];
