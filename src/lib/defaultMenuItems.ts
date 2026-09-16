export interface SeedAddonOption {
  name: string;
  priceDelta: number;
  calorieDelta: number;
}

export interface SeedAddonGroup {
  groupName: string;
  required: boolean;
  multiSelect: boolean;
  options: SeedAddonOption[];
}

export type HealthTag = 'light' | 'balanced' | 'indulgent';

export interface SeedItem {
  name: string;
  category: string;
  price: number;
  calories: number;
  healthTag: HealthTag;
  hasExtras: boolean;
  description: string;
  imageUrl: string;
}

export const EXTRAS_GROUP: SeedAddonGroup = {
  groupName: 'Extras',
  required: false,
  multiSelect: true,
  options: [
    { name: 'Extra Ketchup', priceDelta: 2, calorieDelta: 20 },
    { name: 'Extra Butter', priceDelta: 8, calorieDelta: 70 },
    { name: 'Extra Cheese', priceDelta: 10, calorieDelta: 60 },
  ],
};

export const DEFAULT_MENU_ITEMS: SeedItem[] = [
  // Healthy Snacks
  {
    name: 'Bread Butter / Jam',
    category: 'Healthy Snacks',
    price: 10,
    calories: 150,
    healthTag: 'light',
    hasExtras: true,
    description: 'Crisp golden toasted bread with rich melted butter or sweet fruit jam spread.',
    imageUrl: 'https://images.unsplash.com/photo-1584776296944-ab6fb57b0bdd?w=800&auto=format&fit=crop&q=80',
  },
  {
    name: 'Sandwich',
    category: 'Healthy Snacks',
    price: 20,
    calories: 200,
    healthTag: 'balanced',
    hasExtras: true,
    description: 'Crisp cucumber, juicy tomato & mint green chutney layered in toasted sandwich bread.',
    imageUrl: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=800&auto=format&fit=crop&q=80',
  },
  {
    name: 'Bread Omelette',
    category: 'Healthy Snacks',
    price: 17,
    calories: 250,
    healthTag: 'balanced',
    hasExtras: true,
    description: 'Street-style golden masala omelette folded inside warm toasted bread slices.',
    imageUrl: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?w=800&auto=format&fit=crop&q=80',
  },
  {
    name: 'Omelette / Poach',
    category: 'Healthy Snacks',
    price: 12,
    calories: 180,
    healthTag: 'balanced',
    hasExtras: false,
    description: 'Fresh eggs prepared to order — fluffy masala omelette or warm sunny side up poach.',
    imageUrl: 'https://images.unsplash.com/photo-1510693206972-df098062cb71?w=800&auto=format&fit=crop&q=80',
  },
  {
    name: 'Boiled Egg',
    category: 'Healthy Snacks',
    price: 10,
    calories: 78,
    healthTag: 'light',
    hasExtras: false,
    description: 'Pantry fresh hard-boiled egg seasoned with cracked pepper and chaat masala.',
    imageUrl: 'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=800&auto=format&fit=crop&q=80',
  },
  {
    name: 'Oats',
    category: 'Healthy Snacks',
    price: 20,
    calories: 150,
    healthTag: 'light',
    hasExtras: false,
    description: 'Wholesome warm rolled oats bowl prepared lightly with mild seasoning and herbs.',
    imageUrl: 'https://images.unsplash.com/photo-1517673400267-0251440c45dc?w=800&auto=format&fit=crop&q=80',
  },

  // Sandwiches
  {
    name: 'Single Cheese Veggie Sandwich',
    category: 'Sandwiches',
    price: 20,
    calories: 220,
    healthTag: 'balanced',
    hasExtras: true,
    description: 'Grilled sandwich layered with fresh veggies, herbs, and a slice of melted cheese.',
    imageUrl: 'https://images.unsplash.com/photo-1528736235302-52922df5c122?w=800&auto=format&fit=crop&q=80',
  },
  {
    name: 'Double Cheese Sandwich',
    category: 'Sandwiches',
    price: 30,
    calories: 320,
    healthTag: 'balanced',
    hasExtras: true,
    description: 'Golden grilled sandwich packed with double layers of melted, stretchy cheese.',
    imageUrl: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=800&auto=format&fit=crop&q=80',
  },
  {
    name: 'Egg Cheese Sandwich with Veggies',
    category: 'Sandwiches',
    price: 40,
    calories: 350,
    healthTag: 'indulgent',
    hasExtras: true,
    description: 'Fluffy spiced omelette topped with melted cheese, crisp cucumber, and tomatoes.',
    imageUrl: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=800&auto=format&fit=crop&q=80',
  },

  // Maggi / Pasta
  {
    name: 'Maggi',
    category: 'Maggi / Pasta',
    price: 25,
    calories: 350,
    healthTag: 'indulgent',
    hasExtras: true,
    description: 'Hot 2-minute masala Maggi noodles cooked fresh with aromatic tastemaker herbs.',
    imageUrl: 'https://images.unsplash.com/photo-1612927601601-6638404737ce?w=800&auto=format&fit=crop&q=80',
  },
  {
    name: 'Egg Maggi',
    category: 'Maggi / Pasta',
    price: 35,
    calories: 430,
    healthTag: 'indulgent',
    hasExtras: true,
    description: 'Classic pantry Maggi noodles tossed with freshly scrambled masala egg and herbs.',
    imageUrl: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=800&auto=format&fit=crop&q=80',
  },
  {
    name: 'Egg Maggi Special Masala',
    category: 'Maggi / Pasta',
    price: 40,
    calories: 450,
    healthTag: 'indulgent',
    hasExtras: true,
    description: 'Rich Maggi packed with extra roasted spices, butter, fresh veggies, and scrambled egg.',
    imageUrl: 'https://images.unsplash.com/photo-1552611052-33e04de081de?w=800&auto=format&fit=crop&q=80',
  },
  {
    name: 'Maggi Special Masala',
    category: 'Maggi / Pasta',
    price: 30,
    calories: 370,
    healthTag: 'indulgent',
    hasExtras: true,
    description: 'Steaming Maggi noodles infused with extra pantry spices, diced onions, and herbs.',
    imageUrl: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=800&auto=format&fit=crop&q=80',
  },
  {
    name: 'Pasta',
    category: 'Maggi / Pasta',
    price: 30,
    calories: 300,
    healthTag: 'balanced',
    hasExtras: true,
    description: 'Tender penne pasta tossed in rich tangy tomato herb sauce with sweet corn & butter.',
    imageUrl: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=800&auto=format&fit=crop&q=80',
  },
  {
    name: 'Egg Pasta',
    category: 'Maggi / Pasta',
    price: 40,
    calories: 380,
    healthTag: 'indulgent',
    hasExtras: true,
    description: 'Tangy red sauce penne pasta tossed with fresh scrambled eggs and herbs.',
    imageUrl: 'https://images.unsplash.com/photo-1555949258-eb67b1ef0ceb?w=800&auto=format&fit=crop&q=80',
  },

  // Beverages
  {
    name: 'Maaza / Slice',
    category: 'Beverages',
    price: 20,
    calories: 150,
    healthTag: 'light',
    hasExtras: false,
    description: 'Chilled thick sweet mango juice served ice cold straight from the cooler.',
    imageUrl: 'https://images.unsplash.com/photo-1546173159-315724a31696?w=800&auto=format&fit=crop&q=80',
  },
  {
    name: 'Coke / Thums Up',
    category: 'Beverages',
    price: 20,
    calories: 140,
    healthTag: 'light',
    hasExtras: false,
    description: 'Ice-cold bubbly cola to recharge your afternoon focus session.',
    imageUrl: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=800&auto=format&fit=crop&q=80',
  },
  {
    name: 'Limca / Sprite / 7UP',
    category: 'Beverages',
    price: 20,
    calories: 130,
    healthTag: 'light',
    hasExtras: false,
    description: 'Crisp and fizzy lemon-lime soda served chilled with refreshing citrus zest.',
    imageUrl: 'https://images.unsplash.com/photo-1625772299848-391b6a87d7b3?w=800&auto=format&fit=crop&q=80',
  },
  {
    name: 'Tea',
    category: 'Beverages',
    price: 15,
    calories: 40,
    healthTag: 'light',
    hasExtras: false,
    description: 'Steaming hot freshly brewed milk chai infused with ginger and cardamom.',
    imageUrl: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=800&auto=format&fit=crop&q=80',
  },
  {
    name: 'Coffee',
    category: 'Beverages',
    price: 20,
    calories: 60,
    healthTag: 'light',
    hasExtras: false,
    description: 'Hot frothy instant pantry coffee brewed with fresh warm milk.',
    imageUrl: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=800&auto=format&fit=crop&q=80',
  },

  // Specials
  {
    name: 'Popcorn',
    category: 'Specials',
    price: 10,
    calories: 110,
    healthTag: 'light',
    hasExtras: false,
    description: 'Freshly popped warm salted popcorn tub with buttery crunch.',
    imageUrl: 'https://images.unsplash.com/photo-1578849278619-e73505e9610f?w=800&auto=format&fit=crop&q=80',
  },
];

const FOOD_IMAGE_MAP: Record<string, string> = {
  'bread butter / jam': 'https://images.unsplash.com/photo-1584776296944-ab6fb57b0bdd?w=800&auto=format&fit=crop&q=80',
  'sandwich': 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=800&auto=format&fit=crop&q=80',
  'veggie sandwich': 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=800&auto=format&fit=crop&q=80',
  'bread omelette': 'https://images.unsplash.com/photo-1525351484163-7529414344d8?w=800&auto=format&fit=crop&q=80',
  'omelette / poach': 'https://images.unsplash.com/photo-1510693206972-df098062cb71?w=800&auto=format&fit=crop&q=80',
  'boiled egg': 'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=800&auto=format&fit=crop&q=80',
  'oats': 'https://images.unsplash.com/photo-1517673400267-0251440c45dc?w=800&auto=format&fit=crop&q=80',
  'single cheese veggie sandwich': 'https://images.unsplash.com/photo-1528736235302-52922df5c122?w=800&auto=format&fit=crop&q=80',
  'double cheese sandwich': 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=800&auto=format&fit=crop&q=80',
  'egg cheese sandwich with veggies': 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=800&auto=format&fit=crop&q=80',
  'maggi': 'https://images.unsplash.com/photo-1612927601601-6638404737ce?w=800&auto=format&fit=crop&q=80',
  'egg maggi': 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=800&auto=format&fit=crop&q=80',
  'egg maggi special masala': 'https://images.unsplash.com/photo-1552611052-33e04de081de?w=800&auto=format&fit=crop&q=80',
  'maggi special masala': 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=800&auto=format&fit=crop&q=80',
  'pasta': 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=800&auto=format&fit=crop&q=80',
  'egg pasta': 'https://images.unsplash.com/photo-1555949258-eb67b1ef0ceb?w=800&auto=format&fit=crop&q=80',
  'maaza / slice': 'https://images.unsplash.com/photo-1546173159-315724a31696?w=800&auto=format&fit=crop&q=80',
  'coke / thums up': 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=800&auto=format&fit=crop&q=80',
  'limca / sprite / 7up': 'https://images.unsplash.com/photo-1625772299848-391b6a87d7b3?w=800&auto=format&fit=crop&q=80',
  'tea': 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=800&auto=format&fit=crop&q=80',
  'coffee': 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=800&auto=format&fit=crop&q=80',
  'popcorn': 'https://images.unsplash.com/photo-1578849278619-e73505e9610f?w=800&auto=format&fit=crop&q=80',
};

/**
 * Return authoritative high-resolution food photograph for any menu item
 * by normalized name matching (Zomato/Swiggy visual presentation).
 */
export function getDefaultFoodImage(name: string): string {
  if (!name) return '';
  const key = name.toLowerCase().trim();
  if (FOOD_IMAGE_MAP[key]) {
    return FOOD_IMAGE_MAP[key];
  }

  // Keyword fuzzy matching
  if (key.includes('popcorn')) return FOOD_IMAGE_MAP['popcorn'];
  if (key.includes('tea') || key.includes('chai')) return FOOD_IMAGE_MAP['tea'];
  if (key.includes('coffee')) return FOOD_IMAGE_MAP['coffee'];
  if (key.includes('coke') || key.includes('thums')) return FOOD_IMAGE_MAP['coke / thums up'];
  if (key.includes('sprite') || key.includes('limca') || key.includes('7up')) return FOOD_IMAGE_MAP['limca / sprite / 7up'];
  if (key.includes('maaza') || key.includes('slice') || key.includes('mango')) return FOOD_IMAGE_MAP['maaza / slice'];
  if (key.includes('pasta')) return key.includes('egg') ? FOOD_IMAGE_MAP['egg pasta'] : FOOD_IMAGE_MAP['pasta'];
  if (key.includes('maggi')) {
    if (key.includes('egg') && key.includes('special')) return FOOD_IMAGE_MAP['egg maggi special masala'];
    if (key.includes('egg')) return FOOD_IMAGE_MAP['egg maggi'];
    if (key.includes('special')) return FOOD_IMAGE_MAP['maggi special masala'];
    return FOOD_IMAGE_MAP['maggi'];
  }
  if (key.includes('sandwich')) {
    if (key.includes('egg')) return FOOD_IMAGE_MAP['egg cheese sandwich with veggies'];
    if (key.includes('double')) return FOOD_IMAGE_MAP['double cheese sandwich'];
    return FOOD_IMAGE_MAP['single cheese veggie sandwich'];
  }
  if (key.includes('oats')) return FOOD_IMAGE_MAP['oats'];
  if (key.includes('boiled egg')) return FOOD_IMAGE_MAP['boiled egg'];
  if (key.includes('omelette') && key.includes('bread')) return FOOD_IMAGE_MAP['bread omelette'];
  if (key.includes('omelette') || key.includes('poach')) return FOOD_IMAGE_MAP['omelette / poach'];
  if (key.includes('bread') && (key.includes('butter') || key.includes('jam'))) return FOOD_IMAGE_MAP['bread butter / jam'];

  return '';
}
