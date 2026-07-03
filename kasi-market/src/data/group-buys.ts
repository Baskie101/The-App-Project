/**
 * 🤝 Group buys (stokvel-style bulk buying) — starter data.
 *
 * A *group buy* lets neighbours club together to buy in bulk and unlock a lower
 * price — the way stokvels and buyer's clubs have always worked in SA. Each deal
 * needs a **target** number of people to join before the **group price** kicks
 * in for everyone. Until then it shows the normal retail price and a progress
 * bar ticking towards the goal.
 *
 * This is seed data so the feature looks alive on day one. Whose members are
 * these? For now it's a single-phone prototype (like listings & accounts): the
 * `joined` number is the crowd already in, and joining adds you on top. When the
 * real backend arrives we swap where this list comes from — screens won't change.
 */

import type { CurrencyCode } from '@/constants/currencies';

export type GroupBuy = {
  id: string;
  title: string;
  description: string;
  image: string;
  category: string;
  organizer: string; // the person / club running the group buy
  location: string; // area or township
  country: string;
  currency: CurrencyCode;
  /** Normal price for one share if you bought it alone. */
  retailPrice: number;
  /** The lower price everyone pays once the target is reached. */
  groupPrice: number;
  /** What one "share" is, e.g. "per 10kg bag" or "per hamper". */
  unit: string;
  /** How many people must join to unlock the group price. */
  target: number;
  /** How many have already joined (the seed crowd, not counting you). */
  joined: number;
  /** Days until the group buy closes (counted from when the app loads). */
  endsInDays: number;
  featured?: boolean;
};

// Stable demo photos, same helper style as the listings seed.
const img = (seed: string) => `https://picsum.photos/seed/${seed}/800/600`;

export const SEED_GROUP_BUYS: GroupBuy[] = [
  {
    id: 'gb-hamper',
    title: 'December Grocery Hamper',
    description:
      'The classic year-end stokvel hamper — maize meal, rice, oil, tinned food, sugar, tea and more, boxed per family. The more families join, the cheaper each hamper.',
    image: img('hamper'),
    category: 'Food',
    organizer: "Naledi's Stokvel",
    location: 'Soweto, Gauteng',
    country: 'South Africa',
    currency: 'ZAR',
    retailPrice: 1200,
    groupPrice: 950,
    unit: 'per hamper',
    target: 25,
    joined: 18,
    endsInDays: 12,
    featured: true,
  },
  {
    id: 'gb-maize',
    title: 'Maize Meal — 10kg Shares (from a pallet)',
    description:
      'We split a wholesale pallet of Iwisa super maize meal into 10kg shares. Pallet price beats shop price by a mile once the group is full.',
    image: img('maizemeal'),
    category: 'Food',
    organizer: 'Kasi Grocery Group',
    location: 'Tembisa, Gauteng',
    country: 'South Africa',
    currency: 'ZAR',
    retailPrice: 520,
    groupPrice: 430,
    unit: 'per 10kg bag',
    target: 20,
    joined: 14,
    endsInDays: 6,
  },
  {
    id: 'gb-oil',
    title: 'Sunflower Cooking Oil — 4 × 5L Case',
    description:
      'A full case of 5L sunflower oil at wholesale. Perfect for a household that cooks in bulk, or split a case between two homes.',
    image: img('cookingoil'),
    category: 'Food',
    organizer: 'Mama Grace Buyers Club',
    location: 'Mamelodi, Pretoria',
    country: 'South Africa',
    currency: 'ZAR',
    retailPrice: 680,
    groupPrice: 560,
    unit: 'per case',
    target: 15,
    joined: 9,
    endsInDays: 9,
  },
  {
    id: 'gb-braai',
    title: 'Frozen Braai Pack — 10kg Chicken',
    description:
      'Bulk 10kg chicken braai packs straight from the supplier. Great for month-end, functions and church gatherings.',
    image: img('braaipack'),
    category: 'Food',
    organizer: 'Ekasi Meat Club',
    location: 'Khayelitsha, Cape Town',
    country: 'South Africa',
    currency: 'ZAR',
    retailPrice: 450,
    groupPrice: 360,
    unit: 'per 10kg pack',
    target: 30,
    joined: 22,
    endsInDays: 4,
    featured: true,
  },
  {
    id: 'gb-shoes',
    title: 'Toughees School Shoes — Bulk Order',
    description:
      'Genuine Toughees school shoes ordered in bulk before the school term. Give your child’s size when you join. Everyone saves per pair.',
    image: img('schoolshoes'),
    category: 'Fashion',
    organizer: 'Parents United — Soweto',
    location: 'Soweto, Gauteng',
    country: 'South Africa',
    currency: 'ZAR',
    retailPrice: 430,
    groupPrice: 330,
    unit: 'per pair',
    target: 40,
    joined: 12,
    endsInDays: 18,
  },
  {
    id: 'gb-cement',
    title: 'Cement 42.5N — Bulk Bags Pool',
    description:
      'Building or renovating? Pool with other builders to buy cement by the truckload and save on every bag. Collect from the depot.',
    image: img('cementbags'),
    category: 'Home',
    organizer: 'Kasi Builders Co-op',
    location: 'Katlehong, Gauteng',
    country: 'South Africa',
    currency: 'ZAR',
    retailPrice: 95,
    groupPrice: 78,
    unit: 'per bag',
    target: 50,
    joined: 33,
    endsInDays: 10,
  },
  {
    id: 'gb-washing',
    title: 'Washing Powder — 6 × 3kg Bulk',
    description:
      'Six 3kg boxes of washing powder at wholesale price. Almost full — just a few more homes needed to unlock the deal!',
    image: img('washingpowder'),
    category: 'Home',
    organizer: 'Block C Neighbours',
    location: 'Umlazi, Durban',
    country: 'South Africa',
    currency: 'ZAR',
    retailPrice: 390,
    groupPrice: 310,
    unit: 'per 6-pack',
    target: 18,
    joined: 16,
    endsInDays: 3,
  },
  {
    id: 'gb-cooldrink',
    title: 'Cooldrink — 6 × 2L Case (for functions)',
    description:
      'Assorted 2L cooldrinks by the case for parties, weddings and church events. This one has already hit its target — join before it closes!',
    image: img('cooldrink'),
    category: 'Food',
    organizer: 'Sisters Events Club',
    location: 'Ga-Rankuwa, Pretoria',
    country: 'South Africa',
    currency: 'ZAR',
    retailPrice: 210,
    groupPrice: 170,
    unit: 'per case',
    target: 20,
    joined: 20,
    endsInDays: 5,
  },
];
