// Every kind of place that can share food. Must match BUSINESS_TYPES in the backend (Utils/Constants.js).
// `categories` are offered first when this kind of shop posts food.
export const BUSINESS_TYPES = [
  { value: 'restaurant', label: 'Restaurant', icon8: 'restaurant', hint: 'Cooked meals', categories: ['meals', 'surprise', 'snacks', 'drinks'] },
  { value: 'fast_food', label: 'Fast food', icon8: 'burger', hint: 'Burgers, pizza, rolls', categories: ['snacks', 'meals', 'surprise', 'drinks'] },
  { value: 'cafe', label: 'Café / chai hotel', icon8: 'cafe', hint: 'Tea, buns, sandwiches', categories: ['snacks', 'bakery', 'drinks', 'surprise'] },
  { value: 'bakery', label: 'Bakery', icon8: 'croissant', hint: 'Bread, cakes, puffs', categories: ['surprise', 'bread', 'bakery', 'sweets'] },
  { value: 'sweets', label: 'Sweet shop', icon8: 'sweets', hint: 'Mithai and snacks', categories: ['sweets', 'snacks', 'surprise'] },
  { value: 'tandoor', label: 'Tandoor', icon8: 'flatbread', hint: 'Naan and roti', categories: ['bread', 'meals'] },
  { value: 'wedding_hall', label: 'Wedding hall', icon8: 'wedding', hint: 'Marquee or banquet', categories: ['meals', 'sweets', 'bread', 'drinks'] },
  { value: 'caterer', label: 'Caterer / events', icon8: 'catering', hint: 'Function food', categories: ['meals', 'sweets', 'surprise'] },
  { value: 'hotel', label: 'Hotel', icon8: 'hotel', hint: 'Buffet and kitchen', categories: ['meals', 'bakery', 'surprise', 'drinks'] },
  { value: 'canteen', label: 'Canteen / mess', icon8: 'canteen', hint: 'Office, hostel, university', categories: ['meals', 'snacks', 'bread'] },
  { value: 'home_kitchen', label: 'Home', icon8: 'home', hint: 'Party or family leftovers', categories: ['meals', 'bakery', 'sweets'] },
  { value: 'grocery', label: 'General store', icon8: 'basket', hint: 'Items near expiry', categories: ['grocery', 'drinks', 'dairy', 'frozen'] },
  { value: 'supermarket', label: 'Supermarket', icon8: 'cart', hint: 'Shelf and chilled items', categories: ['grocery', 'dairy', 'drinks', 'frozen', 'fruit_veg', 'surprise'] },
  { value: 'dairy', label: 'Dairy shop', icon8: 'milk', hint: 'Milk, yoghurt, eggs', categories: ['dairy', 'drinks'] },
  { value: 'fruit_veg', label: 'Fruit and veg', icon8: 'vegetables', hint: 'Cart or shop', categories: ['fruit_veg', 'surprise'] },
  { value: 'meat', label: 'Meat and poultry', icon8: 'meat', hint: 'Fresh or frozen', categories: ['meat', 'frozen'] },
  { value: 'distributor', label: 'Factory / distributor', icon8: 'factory', hint: 'Bulk unsold stock', categories: ['grocery', 'drinks', 'dairy', 'frozen', 'other'] },
  { value: 'other', label: 'Something else', icon8: 'other', hint: 'Any other food', categories: ['other', 'surprise', 'meals', 'grocery'] },
];

export const businessType = (value) => BUSINESS_TYPES.find((type) => type.value === value) ?? BUSINESS_TYPES.at(-1);
