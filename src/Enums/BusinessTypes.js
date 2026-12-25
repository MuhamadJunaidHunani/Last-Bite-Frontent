// Every kind of place that can share food. Must match BUSINESS_TYPES in the backend (Utils/Constants.js).
// `categories` are offered first when this kind of shop posts food.
export const BUSINESS_TYPES = [
  { value: 'restaurant', label: 'Restaurant', emoji: '🍽️', hint: 'Cooked meals', categories: ['meals', 'surprise', 'snacks', 'drinks'] },
  { value: 'fast_food', label: 'Fast food', emoji: '🍔', hint: 'Burgers, pizza, rolls', categories: ['snacks', 'meals', 'surprise', 'drinks'] },
  { value: 'cafe', label: 'Café / chai hotel', emoji: '☕', hint: 'Tea, buns, sandwiches', categories: ['snacks', 'bakery', 'drinks', 'surprise'] },
  { value: 'bakery', label: 'Bakery', emoji: '🥐', hint: 'Bread, cakes, puffs', categories: ['surprise', 'bread', 'bakery', 'sweets'] },
  { value: 'sweets', label: 'Sweet shop', emoji: '🍬', hint: 'Mithai and snacks', categories: ['sweets', 'snacks', 'surprise'] },
  { value: 'tandoor', label: 'Tandoor', emoji: '🫓', hint: 'Naan and roti', categories: ['bread', 'meals'] },
  { value: 'wedding_hall', label: 'Wedding hall', emoji: '💍', hint: 'Marquee or banquet', categories: ['meals', 'sweets', 'bread', 'drinks'] },
  { value: 'caterer', label: 'Caterer / events', emoji: '🍲', hint: 'Function food', categories: ['meals', 'sweets', 'surprise'] },
  { value: 'hotel', label: 'Hotel', emoji: '🏨', hint: 'Buffet and kitchen', categories: ['meals', 'bakery', 'surprise', 'drinks'] },
  { value: 'canteen', label: 'Canteen / mess', emoji: '🍛', hint: 'Office, hostel, university', categories: ['meals', 'snacks', 'bread'] },
  { value: 'home_kitchen', label: 'Home', emoji: '🏠', hint: 'Party or family leftovers', categories: ['meals', 'bakery', 'sweets'] },
  { value: 'grocery', label: 'General store', emoji: '🛒', hint: 'Items near expiry', categories: ['grocery', 'drinks', 'dairy', 'frozen'] },
  { value: 'supermarket', label: 'Supermarket', emoji: '🏪', hint: 'Shelf and chilled items', categories: ['grocery', 'dairy', 'drinks', 'frozen', 'fruit_veg', 'surprise'] },
  { value: 'dairy', label: 'Dairy shop', emoji: '🥛', hint: 'Milk, yoghurt, eggs', categories: ['dairy', 'drinks'] },
  { value: 'fruit_veg', label: 'Fruit and veg', emoji: '🥦', hint: 'Cart or shop', categories: ['fruit_veg', 'surprise'] },
  { value: 'meat', label: 'Meat and poultry', emoji: '🍗', hint: 'Fresh or frozen', categories: ['meat', 'frozen'] },
  { value: 'distributor', label: 'Factory / distributor', emoji: '🏭', hint: 'Bulk unsold stock', categories: ['grocery', 'drinks', 'dairy', 'frozen', 'other'] },
  { value: 'other', label: 'Something else', emoji: '✨', hint: 'Any other food', categories: ['other', 'surprise', 'meals', 'grocery'] },
];

export const businessType = (value) => BUSINESS_TYPES.find((type) => type.value === value) ?? BUSINESS_TYPES.at(-1);
