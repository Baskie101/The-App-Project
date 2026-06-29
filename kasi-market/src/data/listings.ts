/**
 * Sample listings for Kasi Market.
 *
 * This is "fake" demo data so we can see and feel the app right now.
 * In the next step we replace this with a real database (Supabase) so that
 * real businesses can sign up and post their own listings.
 */

export type Listing = {
  id: string;
  title: string;
  price: number; // in Rand
  category: string;
  business: string;
  location: string;
  description: string;
  image: string;
  phone: string; // international format for call + WhatsApp, e.g. 27821234567
  rating: number;
  featured?: boolean;
};

export const CATEGORIES = [
  'All',
  'Food',
  'Fashion',
  'Beauty',
  'Electronics',
  'Services',
  'Groceries',
] as const;

// Reliable demo photos (random but stable per id).
const img = (seed: string) => `https://picsum.photos/seed/${seed}/800/600`;

export const LISTINGS: Listing[] = [
  {
    id: '1',
    title: 'Bunny Chow & Kota Combo',
    price: 45,
    category: 'Food',
    business: "Mama Thandi's Kitchen",
    location: 'Soweto, JHB',
    description:
      'Famous full kota with chips, polony, cheese, egg and our secret sauce. Cooked fresh to order. Feeds one hungry person — or two snackers!',
    image: img('kota'),
    phone: '27821112233',
    rating: 4.8,
    featured: true,
  },
  {
    id: '2',
    title: 'Custom Sneakers Cleaning & Restore',
    price: 120,
    category: 'Services',
    business: 'Fresh Kicks Co.',
    location: 'Tembisa, JHB',
    description:
      'We bring your old sneakers back to life. Deep clean, sole whitening and protection spray. Drop-off or we collect in the area.',
    image: img('sneakers'),
    phone: '27821112244',
    rating: 4.9,
    featured: true,
  },
  {
    id: '3',
    title: 'Ladies Summer Dresses',
    price: 250,
    category: 'Fashion',
    business: "Lerato's Boutique",
    location: 'Mamelodi, PTA',
    description:
      'Trendy summer dresses, sizes S–XXL. New stock every week. Cash or transfer. Delivery available in Pretoria.',
    image: img('dress'),
    phone: '27821112255',
    rating: 4.6,
  },
  {
    id: '4',
    title: 'Gel Nails & Lashes',
    price: 180,
    category: 'Beauty',
    business: 'Glow by Naledi',
    location: 'Khayelitsha, CPT',
    description:
      'Professional gel overlays, acrylics and classic lash sets. Home studio, clean and comfortable. Book your slot on WhatsApp.',
    image: img('nails'),
    phone: '27821112266',
    rating: 5.0,
    featured: true,
  },
  {
    id: '5',
    title: 'Used iPhone 11 (64GB)',
    price: 3500,
    category: 'Electronics',
    business: 'TechPlug SA',
    location: 'Durban CBD',
    description:
      'iPhone 11 in great condition, battery health 87%. Comes with charger and a free case. Test before you pay. No scammers.',
    image: img('iphone'),
    phone: '27821112277',
    rating: 4.4,
  },
  {
    id: '6',
    title: 'Fresh Veggie Boxes',
    price: 90,
    category: 'Groceries',
    business: "Bra Sipho's Produce",
    location: 'Alexandra, JHB',
    description:
      'Weekly veggie box: potatoes, onions, tomatoes, spinach, carrots and more. Straight from the market to your door.',
    image: img('veggies'),
    phone: '27821112288',
    rating: 4.7,
  },
  {
    id: '7',
    title: 'Braids, Cornrows & Weaves',
    price: 350,
    category: 'Beauty',
    business: 'Zama Hair Studio',
    location: 'Umlazi, DBN',
    description:
      'All styles done with care — knotless braids, cornrows, weaves and wig installs. Hair sold separately or bring your own.',
    image: img('braids'),
    phone: '27821112299',
    rating: 4.9,
  },
  {
    id: '8',
    title: 'Vetkoek & Mince (6 pack)',
    price: 60,
    category: 'Food',
    business: "Gogo's Treats",
    location: 'Katlehong, JHB',
    description:
      'Soft homemade vetkoek filled with savoury mince. Perfect for the family or to resell. Order a day in advance for big batches.',
    image: img('vetkoek'),
    phone: '27821113300',
    rating: 4.8,
  },
];

export function getListing(id: string): Listing | undefined {
  return LISTINGS.find((l) => l.id === id);
}
