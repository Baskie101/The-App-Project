/**
 * 🔄 Swaps (barter) — starter data.
 *
 * A *swap* lets people trade something they have for something they need — no
 * cash required. You list what you're **offering** and what you'd take in
 * **return**; someone with a match makes you an offer and you sort out the trade
 * directly. It's the oldest kind of market there is, and it helps most when money
 * is tight but goods aren't.
 *
 * This is seed data so the board looks alive on day one — the same single-phone
 * prototype approach as listings and group buys. `estValue` is a rough worth so
 * people can gauge a fair trade. When the real backend arrives we swap where this
 * list comes from and the screens won't change.
 */

import type { CurrencyCode } from '@/constants/currencies';

export type SwapCondition = 'new' | 'good' | 'fair';

export type SwapItem = {
  id: string;
  title: string;
  description: string;
  image: string;
  category: string;
  /** What the owner is giving away. */
  offering: string;
  /** What they'd like in return. */
  wants: string;
  /** Rough condition of the item on offer. */
  condition: SwapCondition;
  /** Broad area, e.g. "Soweto, Gauteng". */
  area: string;
  country: string;
  currency: CurrencyCode;
  /** Rough worth, so both sides can judge a fair swap. */
  estValue: number;
  /** Who's offering the swap. */
  owner: string;
  /** International format for call + WhatsApp, e.g. 27821234567. */
  phone: string;
  featured?: boolean;
};

// Stable demo photos, same helper style as the listings & group-buy seeds.
const img = (seed: string) => `https://picsum.photos/seed/${seed}/800/600`;

export const SEED_SWAPS: SwapItem[] = [
  {
    id: 'sw-bike',
    title: 'Working bicycle',
    description:
      'A single-speed bicycle in good running order — perfect for getting to work or the shops. Tyres are decent. Would rather trade than sell.',
    image: img('bicycletrade'),
    category: 'Transport',
    offering: 'A working bicycle',
    wants: 'A decent smartphone',
    condition: 'good',
    area: 'Soweto, Gauteng',
    country: 'South Africa',
    currency: 'ZAR',
    estValue: 800,
    owner: 'Tebogo M.',
    phone: '27821234511',
    featured: true,
  },
  {
    id: 'sw-clothes',
    title: 'Bundle of kids’ clothes (age 3–5)',
    description:
      'A big bag of toddler clothes my kids outgrew — jerseys, trousers, shoes. All clean and folded. Looking to trade for groceries or nappies.',
    image: img('kidsclothes'),
    category: 'Fashion',
    offering: 'Bag of kids’ clothes',
    wants: 'Groceries or nappies',
    condition: 'good',
    area: 'Tembisa, Gauteng',
    country: 'South Africa',
    currency: 'ZAR',
    estValue: 350,
    owner: 'Nomsa D.',
    phone: '27821234512',
  },
  {
    id: 'sw-tools',
    title: 'Set of hand tools',
    description:
      'Hammer, spanners, screwdrivers and pliers in a carry case. Barely used. Happy to swap for airtime/data or a bit of both.',
    image: img('handtools'),
    category: 'Tools',
    offering: 'Hand tool set',
    wants: 'Airtime & data',
    condition: 'good',
    area: 'Katlehong, Gauteng',
    country: 'South Africa',
    currency: 'ZAR',
    estValue: 400,
    owner: 'Bra Jack',
    phone: '27821234513',
  },
  {
    id: 'sw-gas',
    title: 'Full 9kg gas bottle',
    description:
      'A full 9kg gas cylinder, ideal for cooking through load-shedding. Would swap for a working two-plate stove or a paraffin heater.',
    image: img('gasbottle'),
    category: 'Home',
    offering: 'Full 9kg gas bottle',
    wants: 'Two-plate stove',
    condition: 'good',
    area: 'Mamelodi, Pretoria',
    country: 'South Africa',
    currency: 'ZAR',
    estValue: 500,
    owner: 'Grace K.',
    phone: '27821234514',
    featured: true,
  },
  {
    id: 'sw-phone',
    title: 'Older smartphone (still good)',
    description:
      'An Android phone, screen perfect, battery holds well. Upgrading, so I want to trade it towards a bicycle or a bit of cash top-up.',
    image: img('oldsmartphone'),
    category: 'Electronics',
    offering: 'Android smartphone',
    wants: 'A bicycle',
    condition: 'fair',
    area: 'Umlazi, Durban',
    country: 'South Africa',
    currency: 'ZAR',
    estValue: 900,
    owner: 'Sanele P.',
    phone: '27821234515',
  },
  {
    id: 'sw-chickens',
    title: 'Four laying hens',
    description:
      'Four healthy hens that lay well — start your own egg supply. Looking to trade for building material (blocks or corrugated sheets).',
    image: img('layinghens'),
    category: 'Livestock',
    offering: 'Four laying hens',
    wants: 'Building blocks or sheets',
    condition: 'good',
    area: 'Ga-Rankuwa, Pretoria',
    country: 'South Africa',
    currency: 'ZAR',
    estValue: 600,
    owner: 'Ntate Molefe',
    phone: '27821234516',
  },
  {
    id: 'sw-books',
    title: 'Grade 10–12 textbooks',
    description:
      'A set of high-school textbooks in good shape — maths, science, accounting. Trade for a school bag, a calculator, or younger-grade books.',
    image: img('textbooks'),
    category: 'Education',
    offering: 'High-school textbooks',
    wants: 'Scientific calculator',
    condition: 'good',
    area: 'Khayelitsha, Cape Town',
    country: 'South Africa',
    currency: 'ZAR',
    estValue: 300,
    owner: 'Amahle S.',
    phone: '27821234517',
  },
  {
    id: 'sw-heater',
    title: 'Bar heater (winter)',
    description:
      'An electric bar heater that still works well — keeps a room warm fast. Don’t need it anymore. Would swap for a fan or a kettle.',
    image: img('barheater'),
    category: 'Home',
    offering: 'Electric bar heater',
    wants: 'A fan or a kettle',
    condition: 'fair',
    area: 'Soweto, Gauteng',
    country: 'South Africa',
    currency: 'ZAR',
    estValue: 250,
    owner: 'Lungile R.',
    phone: '27821234518',
  },
];
