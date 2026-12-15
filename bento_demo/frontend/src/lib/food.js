// The dataset has no photographs, so every dish gets a pastel "plate" tile:
// an emoji picked from the dish name + a gradient picked from its category.

const EMOJI_RULES = [
  [/biryani|pulao/, '🍛'],
  [/fried rice/, '🍚'],
  [/noodles/, '🍜'],
  [/pizza/, '🍕'],
  [/manchurian/, '🥡'],
  [/spring roll/, '🌯'],
  [/soup|rasam|sambar|dal |salan/, '🍲'],
  [/salad/, '🥗'],
  [/fries/, '🍟'],
  [/garlic bread/, '🥖'],
  [/naan|bhatura|papad/, '🫓'],
  [/pav/, '🍞'],
  [/kebab/, '🍢'],
  [/chicken/, '🍗'],
  [/paneer/, '🧀'],
  [/pasta/, '🍝'],
  [/dosa|uttapam|idli|vada/, '🥞'],
  [/coffee/, '☕'],
  [/lassi|chaas|shrikhand/, '🥛'],
  [/mojito/, '🍹'],
  [/brownie|lava|cake|tiramisu/, '🍰'],
  [/gulab|kheer|payasam/, '🍮'],
  [/kulfi/, '🍦'],
  [/raita|chutney/, '🥣'],
];

const CATEGORY_EMOJI = {
  Main: '🍛', Starter: '🥟', Side: '🥗', Extension: '🫓', Beverage: '🥤', Dessert: '🍰',
};

const CATEGORY_TONE = {
  Main: ['#ffe3cf', '#ffc4a0'],
  Starter: ['#fff0c2', '#ffd98a'],
  Side: ['#e3f3d6', '#bfe3a2'],
  Extension: ['#ffeed6', '#ffd29a'],
  Beverage: ['#d9eef7', '#a9d6ea'],
  Dessert: ['#fbe0ec', '#f4b6cf'],
};

export const CATEGORY_ORDER = ['Main', 'Starter', 'Side', 'Extension', 'Beverage', 'Dessert'];

export function foodVisual(item) {
  const name = `${item.item_name || ''} `.toLowerCase();
  const hit = EMOJI_RULES.find(([re]) => re.test(name));
  const [from, to] = CATEGORY_TONE[item.category] || CATEGORY_TONE.Main;
  return {
    emoji: hit ? hit[1] : CATEGORY_EMOJI[item.category] || '🍽️',
    gradient: `linear-gradient(145deg, ${from}, ${to})`,
  };
}

/** Stable small hash so "random-looking" values don't change between renders. */
export function hash(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return h;
}

export const rupee = (n) => `₹${Math.round(n || 0).toLocaleString('en-IN')}`;

const AVATARS = [
  ['#ffb86b', '#ff7a45'], ['#8ec5ff', '#5b8def'], ['#7fdcb4', '#2fb985'], ['#c4a6ff', '#8a63e8'],
  ['#ff9fb2', '#ef5f86'], ['#7fd6d6', '#26a6a6'], ['#ffd36b', '#f0a81a'], ['#ffa08a', '#e8643f'],
];
export function avatarGradient(id) {
  const [a, b] = AVATARS[hash(id) % AVATARS.length];
  return `linear-gradient(135deg, ${a}, ${b})`;
}

export const initials = (name) =>
  name.split(/\s+/).filter(Boolean).map((w) => w[0]).join('').slice(0, 2).toUpperCase();

export const etaMinutes = (id) => 20 + (hash(id) % 21);
export const PRICE_LABEL = { budget: '₹', mid: '₹₹', premium: '₹₹₹' };
export const FOR_TWO = { budget: 250, mid: 500, premium: 900 };

// The six candidate generators ("Hexagon nodes"), in plain language.
export const NODES = {
  Node1_Extension: { label: 'Completes the dish', short: 'Extension', hue: '#9a5b00', soft: '#fff3d6',
    detail: 'Items that physically belong with something already in the cart.' },
  Node2_Texture: { label: 'Adds contrast', short: 'Texture', hue: '#6d3fd1', soft: '#f0eafe',
    detail: 'A side that adds crunch or freshness next to what you picked.' },
  Node3_CoOccurrence: { label: 'Often paired', short: 'Co-purchase', hue: '#1f5fbf', soft: '#e4effe',
    detail: 'Other customers who ordered your items also added these.' },
  Node4_Beverage: { label: 'Drink pairing', short: 'Beverage', hue: '#0b7a5a', soft: '#ddf5ec',
    detail: 'A drink matched to the cuisine and the time of day.' },
  Node5_Dessert: { label: 'Sweet finish', short: 'Dessert', hue: '#b4235f', soft: '#fde6f0',
    detail: 'A dessert weighted by how much this persona likes sweets.' },
  Node6_BudgetHabit: { label: 'Fits your budget', short: 'Budget', hue: '#b34a0b', soft: '#ffe9da',
    detail: 'Cheap, familiar items that fit inside the remaining order budget.' },
};
export const nodeInfo = (key) =>
  NODES[key] || { label: key, short: key, hue: '#68635b', soft: '#f1ece3', detail: '' };

export const FEATURE_LABELS = {
  hexagon_node_enc: 'Which generator proposed it',
  is_hexagon_candidate: 'Proposed by the Hexagon engine',
  user_item_affinity: 'Your history with the item',
  item_popularity_score: 'How popular the item is',
  n_items_in_cart: 'Items already in the cart',
  candidate_category_enc: 'Item category',
  is_extension: 'Is a dish extension',
  user_cuisine_affinity: 'Cuisine you lean towards',
  dessert_affinity: 'Appetite for dessert',
  beverage_affinity: 'Appetite for drinks',
  price_ratio: 'Item price vs. cart value',
  user_historical_aov: 'Typical order value',
  aov_headroom: 'Budget left in the order',
  cart_value: 'Cart value',
  avg_rating: 'Restaurant rating',
  meal_time_enc: 'Time of day',
  price_sensitivity: 'Price sensitivity',
  embedding_variance: 'How mixed the cart is',
};
export const featureLabel = (f) => FEATURE_LABELS[f] || f.replaceAll('_', ' ');
