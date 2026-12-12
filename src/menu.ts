/** Published menu reference for Phil's Cheesesteaks & More, checked 2026-12-11.
 * Listed prices are the restaurant site's in-store pickup display prices.
 * They are reference content; the game's ingredient costs and payouts are fictional.
 */
export const MENU_SOURCE_URL = 'https://www.bakersfieldcheesesteak.com/';

export type MenuCategory = 'cheesesteaks' | 'sides' | 'burgers' | 'combos' | 'drinks' | 'extras';

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  listedPrice: number;
  priceNote?: string;
  description: string;
  ingredients: string[];
  requiresGrill: boolean;
  requiresFryer: boolean;
  unlockDay: number;
  sourceUrl: string;
}

type ItemInput = Omit<MenuItem, 'sourceUrl' | 'requiresGrill' | 'requiresFryer' | 'unlockDay'> &
  Partial<Pick<MenuItem, 'requiresGrill' | 'requiresFryer' | 'unlockDay'>>;

const item = (input: ItemInput): MenuItem => ({
  requiresGrill: false,
  requiresFryer: false,
  unlockDay: 2,
  sourceUrl: MENU_SOURCE_URL,
  ...input,
});

export const MENU_ITEMS: MenuItem[] = [
  item({ id: 'philly-cheesesteak', name: 'Philly Cheesesteak', category: 'cheesesteaks', listedPrice: 12.98, priceNote: '$11.99 + tax', description: 'Thinly sliced steak with white American cheese, bell pepper, onion, and mayonnaise.', ingredients: ['hoagie roll', 'steak', 'white American cheese', 'bell pepper', 'onion', 'mayonnaise'], requiresGrill: true, unlockDay: 1 }),
  item({ id: 'cheesesteak-whiz', name: 'Cheesesteak Whiz', category: 'cheesesteaks', listedPrice: 12.98, priceNote: '$11.99 + tax', description: 'Classic cheesesteak with Cheez Whiz, mayonnaise, bell peppers, and onions.', ingredients: ['hoagie roll', 'steak', 'Cheez Whiz', 'bell pepper', 'onion', 'mayonnaise'], requiresGrill: true, unlockDay: 1 }),
  item({ id: 'chop-cheese-whiz-philly', name: 'Chop Cheese Whiz Philly', category: 'cheesesteaks', listedPrice: 12.98, priceNote: '$11.99 + tax', description: 'Chopped cheesesteak with Cheez Whiz, bell peppers, onions, and mayonnaise on a hoagie roll.', ingredients: ['hoagie roll', 'steak', 'Cheez Whiz', 'bell pepper', 'onion', 'mayonnaise'], requiresGrill: true }),
  item({ id: 'hoagie', name: 'Hoagie', category: 'cheesesteaks', listedPrice: 12.98, priceNote: '$11.99 + tax', description: 'Cold cheesesteak sandwich with lettuce, tomatoes, and mayonnaise on a hoagie roll.', ingredients: ['hoagie roll', 'steak', 'lettuce', 'tomato', 'mayonnaise'] }),
  item({ id: 'pizza-steak', name: 'Pizza Steak', category: 'cheesesteaks', listedPrice: 12.98, priceNote: '$11.99 + tax', description: 'Cheesesteak with marinara sauce and melted American cheese.', ingredients: ['hoagie roll', 'steak', 'marinara sauce', 'American cheese'], requiresGrill: true }),
  item({ id: 'western-cheesesteak', name: 'Western Cheesesteak', category: 'cheesesteaks', listedPrice: 12.99, priceNote: '$12.00 + tax', description: 'Philly steak with BBQ sauce, crispy onion rings, and melted cheese.', ingredients: ['hoagie roll', 'steak', 'BBQ sauce', 'onion rings', 'cheese'], requiresGrill: true, requiresFryer: true, unlockDay: 3 }),
  item({ id: 'fries-steak-sandwich', name: 'Fries Steak Sandwich', category: 'cheesesteaks', listedPrice: 12.99, priceNote: '$12.00 + tax', description: 'Cheesesteak with bell peppers, onions, American cheese, and fries inside.', ingredients: ['hoagie roll', 'steak', 'bell pepper', 'onion', 'American cheese', 'fries'], requiresGrill: true, requiresFryer: true, unlockDay: 1 }),

  item({ id: 'chicken-strips-basket', name: 'Chicken Strips Basket', category: 'sides', listedPrice: 10.99, priceNote: '$10.15 + tax', description: 'Three chicken strips, three onion rings, and crinkle fries.', ingredients: ['chicken strips', 'onion rings', 'fries'], requiresFryer: true, unlockDay: 3 }),
  item({ id: 'three-chicken-strips', name: '3 Chicken Strips', category: 'sides', listedPrice: 6.48, priceNote: '$5.99 + tax', description: 'Three crispy chicken tenders.', ingredients: ['chicken strips'], requiresFryer: true, unlockDay: 3 }),
  item({ id: 'cheesesteak-fries', name: 'Cheesesteak Fries', category: 'sides', listedPrice: 12.99, priceNote: '$12.00 + tax', description: 'Fries topped with ribeye steak, bell peppers, onions, and six slices of American cheese.', ingredients: ['fries', 'steak', 'bell pepper', 'onion', 'American cheese'], requiresGrill: true, requiresFryer: true, unlockDay: 1 }),
  item({ id: 'pizza-fries', name: 'Pizza Fries', category: 'sides', listedPrice: 12.99, priceNote: '$12.00 + tax', description: 'Fries loaded with cheesesteak meat, marinara, and melted cheese.', ingredients: ['fries', 'steak', 'marinara sauce', 'cheese'], requiresGrill: true, requiresFryer: true, unlockDay: 3 }),
  item({ id: 'small-french-fries', name: 'Small French Fries', category: 'sides', listedPrice: 4.33, priceNote: '$4.00 + tax', description: 'Crispy golden fries with black pepper.', ingredients: ['fries', 'black pepper'], requiresFryer: true, unlockDay: 1 }),
  item({ id: 'large-french-fries', name: 'Large French Fries', category: 'sides', listedPrice: 6.50, priceNote: '$6.00 + tax', description: 'Large straight-cut fries.', ingredients: ['fries'], requiresFryer: true }),
  item({ id: 'onion-rings', name: 'Onion Rings', category: 'sides', listedPrice: 5.40, priceNote: '$4.99 + tax', description: 'Crispy battered onion rings.', ingredients: ['onion rings'], requiresFryer: true, unlockDay: 3 }),
  item({ id: 'sub-onion-rings', name: 'Sub Onion Rings', category: 'extras', listedPrice: 2.17, priceNote: '$2.00 + tax', description: 'Substitute onion rings for fries in a combo.', ingredients: ['onion rings'], requiresFryer: true, unlockDay: 3 }),

  item({ id: 'hamburger', name: 'Hamburger', category: 'burgers', listedPrice: 7.57, priceNote: '$6.99 + tax', description: 'Beef burger with lettuce, tomato, onion, pickles, ketchup, and mustard.', ingredients: ['burger bun', 'beef patty', 'lettuce', 'tomato', 'onion', 'pickles', 'ketchup', 'mustard'], requiresGrill: true, unlockDay: 2 }),
  item({ id: 'cheeseburger', name: 'Cheeseburger', category: 'burgers', listedPrice: 8.11, priceNote: '$7.49 + tax', description: 'Beef burger with American cheese, lettuce, tomato, onion, pickles, ketchup, and mustard.', ingredients: ['burger bun', 'beef patty', 'American cheese', 'lettuce', 'tomato', 'onion', 'pickles', 'ketchup', 'mustard'], requiresGrill: true, unlockDay: 2 }),
  item({ id: 'smash-burger', name: 'Smash Burger (Classic)', category: 'burgers', listedPrice: 7.04, priceNote: '$6.50 + tax', description: 'Smash burger with pickles, lettuce, tomato, grilled onions, and special thousand island sauce.', ingredients: ['burger bun', 'beef patty', 'pickles', 'lettuce', 'tomato', 'onion', 'special sauce'], requiresGrill: true, unlockDay: 2 }),
  item({ id: 'western-smash', name: 'Western Smash', category: 'burgers', listedPrice: 8.12, priceNote: '$7.50 + tax', description: 'Smash burger with lettuce, tomato, grilled onions, onion rings, BBQ sauce, and pickles.', ingredients: ['burger bun', 'beef patty', 'lettuce', 'tomato', 'onion', 'onion rings', 'BBQ sauce', 'pickles'], requiresGrill: true, requiresFryer: true, unlockDay: 3 }),
  item({ id: 'double-burger', name: 'Double Burger', category: 'burgers', listedPrice: 9.62, priceNote: '$8.89 + tax', description: 'Two beef patties with lettuce, tomato, onion, pickles, ketchup, and mustard.', ingredients: ['burger bun', 'beef patty', 'beef patty', 'lettuce', 'tomato', 'onion', 'pickles', 'ketchup', 'mustard'], requiresGrill: true, unlockDay: 3 }),
  item({ id: 'double-cheeseburger', name: 'Double Cheeseburger', category: 'burgers', listedPrice: 10.81, priceNote: '$9.99 + tax', description: 'Two beef patties with American cheese, lettuce, tomato, onion, pickles, ketchup, and mustard.', ingredients: ['burger bun', 'beef patty', 'beef patty', 'American cheese', 'lettuce', 'tomato', 'onion', 'pickles', 'ketchup', 'mustard'], requiresGrill: true, unlockDay: 3 }),
  item({ id: 'bacon-cheeseburger', name: 'Bacon Cheeseburger', category: 'burgers', listedPrice: 9.73, priceNote: '$8.99 + tax', description: 'Beef burger with bacon, American cheese, lettuce, tomato, onion, and pickles.', ingredients: ['burger bun', 'beef patty', 'bacon', 'American cheese', 'lettuce', 'tomato', 'onion', 'pickles'], requiresGrill: true, unlockDay: 3 }),
  item({ id: 'double-bacon-cheeseburger', name: 'Double Bacon Cheeseburger', category: 'burgers', listedPrice: 12.44, priceNote: '$11.49 + tax', description: 'Double beef patties with bacon, melted cheese, lettuce, tomato, onion, and pickles.', ingredients: ['burger bun', 'beef patty', 'beef patty', 'bacon', 'cheese', 'lettuce', 'tomato', 'onion', 'pickles'], requiresGrill: true, unlockDay: 4 }),
  item({ id: 'western-burger', name: 'Western Burger', category: 'burgers', listedPrice: 10.27, priceNote: '$9.49 + tax', description: 'Beef burger with lettuce, tomato, grilled onion, onion rings, BBQ sauce, and pickles.', ingredients: ['burger bun', 'beef patty', 'lettuce', 'tomato', 'onion', 'onion rings', 'BBQ sauce', 'pickles'], requiresGrill: true, requiresFryer: true, unlockDay: 3 }),
  item({ id: 'fresh-jalapeno-burger', name: 'Fresh Jalapeno Burger', category: 'burgers', listedPrice: 8.21, priceNote: '$7.58 + tax', description: 'Burger with lettuce, tomato, grilled onion, pickles, special sauce, jalapeños, and American cheese.', ingredients: ['burger bun', 'beef patty', 'lettuce', 'tomato', 'onion', 'pickles', 'special sauce', 'jalapeños', 'American cheese'], requiresGrill: true, unlockDay: 3 }),
  item({ id: 'fresh-pineapple-burger', name: 'Fresh Pineapple Burger', category: 'burgers', listedPrice: 8.21, priceNote: '$7.58 + tax', description: 'Burger with grilled pineapple, lettuce, tomato, grilled onion, and special sauce.', ingredients: ['burger bun', 'beef patty', 'pineapple', 'lettuce', 'tomato', 'onion', 'special sauce'], requiresGrill: true, unlockDay: 3 }),

  item({ id: 'summer-sale-best-of-2026', name: 'Summer Sale Best of 2026', category: 'combos', listedPrice: 15.99, priceNote: 'Limited time; availability unverified', description: 'Cheesesteak, three chicken wings, crinkle fries, and Coca-Cola or Sprite.', ingredients: ['hoagie roll', 'steak', 'cheese', 'chicken wings', 'fries', 'drink'], requiresGrill: true, requiresFryer: true, unlockDay: 4 }),
  item({ id: 'combo-all-day', name: 'Combo All Day', category: 'combos', listedPrice: 17.32, priceNote: '$16.00 + tax', description: 'Choice of sandwich with small fries and Coca-Cola or Sprite.', ingredients: ['sandwich', 'fries', 'drink'], requiresGrill: true, requiresFryer: true, unlockDay: 1 }),
  item({ id: 'cheeseburger-combo', name: 'Cheeseburger Combo', category: 'combos', listedPrice: 14.07, priceNote: '$13.00 + tax', description: 'Cheeseburger with small fries and Coca-Cola or Sprite.', ingredients: ['cheeseburger', 'fries', 'drink'], requiresGrill: true, requiresFryer: true, unlockDay: 3 }),
  item({ id: 'double-bacon-combo', name: 'Double Bacon Combo', category: 'combos', listedPrice: 15.70, priceNote: '$14.50 + tax', description: 'Double bacon cheeseburger with small fries and Coca-Cola or Sprite.', ingredients: ['double bacon cheeseburger', 'fries', 'drink'], requiresGrill: true, requiresFryer: true, unlockDay: 4 }),
  item({ id: 'jalapeno-cheese-combo', name: 'Jalapeno Cheese Combo', category: 'combos', listedPrice: 12.45, priceNote: '$11.50 + tax', description: 'Fresh jalapeño burger with small fries and Coca-Cola or Sprite.', ingredients: ['jalapeño burger', 'fries', 'drink'], requiresGrill: true, requiresFryer: true, unlockDay: 4 }),
  item({ id: 'pineapple-combo', name: 'Pineapple Combo', category: 'combos', listedPrice: 12.45, priceNote: '$11.50 + tax', description: 'Fresh pineapple burger with small fries and Coca-Cola or Sprite.', ingredients: ['pineapple burger', 'fries', 'drink'], requiresGrill: true, requiresFryer: true, unlockDay: 4 }),
  item({ id: 'make-it-a-combo', name: 'Make it a Combo', category: 'extras', listedPrice: 5.14, priceNote: '$4.75 + tax', description: 'Add small fries and a drink to a sandwich or burger.', ingredients: ['fries', 'drink'], requiresFryer: true, unlockDay: 2 }),
  item({ id: 'soda-can', name: 'Soda (Can)', category: 'drinks', listedPrice: 2.21, priceNote: '$2.04 + tax', description: 'Coca-Cola or Sprite.', ingredients: ['drink'], unlockDay: 1 }),
  item({ id: 'bottled-water', name: 'Bottled Water', category: 'drinks', listedPrice: 1.89, priceNote: '$1.75 + tax', description: 'Bottled water.', ingredients: ['water'], unlockDay: 1 }),
  item({ id: 'cup-of-ice', name: 'Cup of Ice', category: 'drinks', listedPrice: 1.08, priceNote: '$1.00 + tax', description: 'Large cup of ice.', ingredients: ['ice'], unlockDay: 2 }),
  item({ id: 'extra-meat', name: 'Extra Meat', category: 'extras', listedPrice: 2.17, description: 'Extra steak portion.', ingredients: ['steak'], unlockDay: 2 }),
  item({ id: 'add-extra-patty', name: 'Add Extra Patty', category: 'extras', listedPrice: 2.17, description: 'Additional burger patty.', ingredients: ['beef patty'], requiresGrill: true, unlockDay: 3 }),
  item({ id: 'extra-cheese', name: 'Extra Cheese', category: 'extras', listedPrice: 1.62, description: 'Additional cheese.', ingredients: ['cheese'], unlockDay: 2 }),
];

/** Focused first-day selection; the rest of the catalog can unlock in later days. */
export const STARTING_MENU_IDS = [
  'philly-cheesesteak',
  'cheesesteak-whiz',
  'cheesesteak-fries',
  'fries-steak-sandwich',
  'combo-all-day',
] as const;

/** Options described on the official site. Prices are listed separately above where published. */
export const ORDER_OPTIONS = {
  onions: ['wit', 'witout'],
  cheese: ['Cheez Whiz', 'American'],
  drink: ['Coca-Cola', 'Sprite'],
  addOns: ['peppers', 'extra cheese', 'extra meat', 'extra patty'],
  comboSwap: ['sub onion rings'],
} as const;

export const RESTAURANT = {
  name: "Phil's Cheesesteaks & More",
  address: '1112 19th St, Bakersfield, CA 93301',
  hours: 'Monday–Saturday, 10:30 AM–3:00 PM; closed Sunday',
  phone: '(661) 323-1084',
  website: MENU_SOURCE_URL,
  story: 'North Philadelphia roots; started from a food trailer and later moved into the historic Burger Hut location.',
} as const;
