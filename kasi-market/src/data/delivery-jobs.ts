/**
 * 📦 Delivery jobs — starter data.
 *
 * A *delivery job* is a small parcel or errand someone nearby needs moved — a
 * grocery drop-off, a spaza restock, documents across town. Anyone looking to
 * earn can browse the board and **accept** a job to deliver it, then arrange the
 * pickup with the person who posted it. It's a way to turn a phone and a bit of
 * time into cash — built for areas where formal jobs are scarce.
 *
 * This is seed data so the board looks alive on day one — the same single-phone
 * prototype approach as listings and group buys. `pay` is what the courier earns
 * for the trip. When the real backend arrives we swap where this list comes from
 * and the screens won't change.
 */

import type { CurrencyCode } from '@/constants/currencies';

export type DeliverySize = 'small' | 'medium' | 'large';

export type DeliveryJob = {
  id: string;
  title: string;
  description: string;
  image: string;
  category: string;
  /** Where the courier collects from (area / landmark). */
  pickup: string;
  /** Where it must be dropped off. */
  dropoff: string;
  /** Broad area this job sits in, e.g. "Soweto, Gauteng". */
  area: string;
  country: string;
  currency: CurrencyCode;
  /** What the courier earns for completing the trip. */
  pay: number;
  /** Rough distance of the trip, in km. */
  distanceKm: number;
  /** How bulky the load is — helps a courier judge if they can carry it. */
  size: DeliverySize;
  /** When it needs doing, in plain words, e.g. "Today before 5pm". */
  whenNeeded: string;
  /** Who posted the job. */
  postedBy: string;
  /** International format for call + WhatsApp, e.g. 27821234567. */
  phone: string;
  featured?: boolean;
  /** True for jobs a real user posted from the app (vs. the seed demo data). */
  userPosted?: boolean;
};

// Stable demo photos, same helper style as the listings & group-buy seeds.
const img = (seed: string) => `https://picsum.photos/seed/${seed}/800/600`;

export const SEED_DELIVERY_JOBS: DeliveryJob[] = [
  {
    id: 'dj-groceries',
    title: 'Drop off month-end groceries',
    description:
      'Two bags of groceries to be collected from the Shoprite at the mall and dropped at a home about 3km away. Nothing heavy — just needs a reliable person before the shop closes.',
    image: img('groceriesbag'),
    category: 'Groceries',
    pickup: 'Maponya Mall, Soweto',
    dropoff: 'Zone 4, Pimville',
    area: 'Soweto, Gauteng',
    country: 'South Africa',
    currency: 'ZAR',
    pay: 60,
    distanceKm: 3,
    size: 'small',
    whenNeeded: 'Today before 5pm',
    postedBy: 'Mama Thandi',
    phone: '27821234501',
    featured: true,
  },
  {
    id: 'dj-spaza',
    title: 'Restock run for a spaza shop',
    description:
      'Collect a pre-paid box of stock (cooldrinks, chips, airtime cards) from the wholesaler and bring it to my spaza. Box is medium sized — a car or bakkie helps.',
    image: img('spazastock'),
    category: 'Shop stock',
    pickup: 'Cash & Carry, Tembisa',
    dropoff: 'Sethokga, Tembisa',
    area: 'Tembisa, Gauteng',
    country: 'South Africa',
    currency: 'ZAR',
    pay: 90,
    distanceKm: 5,
    size: 'medium',
    whenNeeded: 'Tomorrow morning',
    postedBy: "Bra Sipho's Spaza",
    phone: '27821234502',
  },
  {
    id: 'dj-documents',
    title: 'Deliver documents to an office',
    description:
      'A sealed envelope with ID copies and forms to be handed in at a government office across town. Small and light — perfect for someone on a taxi route.',
    image: img('documentsenvelope'),
    category: 'Documents',
    pickup: 'Mamelodi West',
    dropoff: 'Pretoria CBD',
    area: 'Pretoria, Gauteng',
    country: 'South Africa',
    currency: 'ZAR',
    pay: 70,
    distanceKm: 18,
    size: 'small',
    whenNeeded: 'Today, urgent',
    postedBy: 'Lerato M.',
    phone: '27821234503',
    featured: true,
  },
  {
    id: 'dj-food',
    title: 'Collect a hot food order',
    description:
      'Pick up a kota and wings order from a local kitchen and bring it to a house nearby while it is still warm. Quick 1.5km trip.',
    image: img('kotafood'),
    category: 'Food',
    pickup: 'Kasi Kitchen, Katlehong',
    dropoff: 'Phola Park, Katlehong',
    area: 'Katlehong, Gauteng',
    country: 'South Africa',
    currency: 'ZAR',
    pay: 40,
    distanceKm: 2,
    size: 'small',
    whenNeeded: 'Today, within the hour',
    postedBy: 'Kasi Kitchen',
    phone: '27821234504',
  },
  {
    id: 'dj-furniture',
    title: 'Move a small couch',
    description:
      'A two-seater couch that needs moving to a new flat two suburbs over. You will need a bakkie and one extra hand to lift. Fair pay for the effort.',
    image: img('couchmove'),
    category: 'Furniture',
    pickup: 'Umlazi Section G',
    dropoff: 'Umlazi Section V',
    area: 'Umlazi, Durban',
    country: 'South Africa',
    currency: 'ZAR',
    pay: 250,
    distanceKm: 6,
    size: 'large',
    whenNeeded: 'This weekend',
    postedBy: 'Nkosi B.',
    phone: '27821234505',
  },
  {
    id: 'dj-medicine',
    title: 'Fetch medicine from the clinic',
    description:
      'Collect a repeat prescription for my gogo from the clinic pharmacy and bring it home. She struggles to stand in the long queue. Bless.',
    image: img('medicinebag'),
    category: 'Errands',
    pickup: 'Khayelitsha Day Hospital',
    dropoff: 'Site B, Khayelitsha',
    area: 'Khayelitsha, Cape Town',
    country: 'South Africa',
    currency: 'ZAR',
    pay: 55,
    distanceKm: 4,
    size: 'small',
    whenNeeded: 'Weekday mornings',
    postedBy: 'Aphiwe N.',
    phone: '27821234506',
  },
  {
    id: 'dj-parcel',
    title: 'Courier a parcel to the taxi rank',
    description:
      'A wrapped parcel to be taken to the main taxi rank and handed to a driver going to Polokwane (I will send his details). Needs someone trustworthy.',
    image: img('parcelbox'),
    category: 'Parcel',
    pickup: 'Ga-Rankuwa Zone 1',
    dropoff: 'Bloed Street Taxi Rank, Pretoria',
    area: 'Pretoria, Gauteng',
    country: 'South Africa',
    currency: 'ZAR',
    pay: 120,
    distanceKm: 22,
    size: 'medium',
    whenNeeded: 'Tomorrow before noon',
    postedBy: 'Kgomotso T.',
    phone: '27821234507',
  },
  {
    id: 'dj-water',
    title: 'Carry water bottles to an elder',
    description:
      'Collect 4 × 5L bottled water from the shop and carry them to an elderly neighbour on the next street. Short walk, just a bit heavy.',
    image: img('waterbottles'),
    category: 'Errands',
    pickup: 'Spar, Ga-Rankuwa',
    dropoff: 'Unit 3, Ga-Rankuwa',
    area: 'Pretoria, Gauteng',
    country: 'South Africa',
    currency: 'ZAR',
    pay: 45,
    distanceKm: 1,
    size: 'medium',
    whenNeeded: 'Any afternoon this week',
    postedBy: 'Community Care Group',
    phone: '27821234508',
  },
];
