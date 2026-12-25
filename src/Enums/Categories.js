// Kinds of food. Must match FOOD_CATEGORIES and MAX_HOURS in the backend (Utils/Constants.js).
// timing "expiry": packed food with a date on it. timing "countdown": to be collected within hours or days.
export const CATEGORIES = [
  { value: 'surprise', label: 'Surprise bags', icon8: 'gift', tint: '#f1e3c4', unit: 'bags', timing: 'countdown', maxHours: 24, presets: ['1h', '2h', '4h', 'close'], names: ['Bakery surprise bag', 'Dinner surprise box', 'Mixed snack bag'] },
  { value: 'meals', label: 'Cooked meals', icon8: 'meal', tint: '#f8dfbf', unit: 'plates', timing: 'countdown', maxHours: 12, presets: ['1h', '2h', '4h', '8h', 'close'], names: ['Chicken biryani', 'Qorma with naan', 'Daal chawal', 'Chicken karahi'] },
  { value: 'bread', label: 'Bread & roti', icon8: 'bread', tint: '#eee0c2', unit: 'items', timing: 'countdown', maxHours: 48, presets: ['1h', '2h', 'close', '1d'], names: ['Tandoori roti', 'Naan', 'Bread loaves', 'Buns'] },
  { value: 'bakery', label: 'Bakery', icon8: 'croissant', tint: '#f6e2c6', unit: 'items', timing: 'countdown', maxHours: 96, presets: ['1h', 'close', '1d', '2d', '3d'], names: ['Butter croissants', 'Chocolate cake', 'Chicken patties', 'Pastries'] },
  { value: 'sweets', label: 'Sweets', icon8: 'cupcake', tint: '#f7d9df', unit: 'boxes', timing: 'countdown', presets: ['close', '1d', '2d', '3d', '1w'], names: ['Mixed mithai box', 'Gulab jamun', 'Laddu', 'Barfi'] },
  { value: 'snacks', label: 'Snacks', icon8: 'samosa', tint: '#fbe0c4', unit: 'items', timing: 'countdown', maxHours: 24, presets: ['1h', '2h', '4h', 'close'], names: ['Samosas', 'Chicken rolls', 'Zinger burgers', 'Pizza'] },
  { value: 'grocery', label: 'Grocery', icon8: 'basket', tint: '#dfe9cc', unit: 'packs', timing: 'expiry', names: ['Biscuit and chips bundle', 'Rice and pasta box', 'Masala packs'] },
  { value: 'dairy', label: 'Dairy & eggs', icon8: 'milk', tint: '#dceaf1', unit: 'litres', timing: 'expiry', names: ['Fresh milk', 'Yoghurt', 'Eggs', 'Cheese'] },
  { value: 'fruit_veg', label: 'Fruit & veg', icon8: 'vegetables', tint: '#d9ecd2', unit: 'kg', timing: 'countdown', presets: ['close', '1d', '2d', '3d'], names: ['Ripe fruit basket', 'Vegetable bundle', 'Bananas', 'Tomatoes'] },
  { value: 'drinks', label: 'Drinks', icon8: 'juice', tint: '#fde4b4', unit: 'packs', timing: 'expiry', names: ['Juice packs', 'Soft drinks', 'Flavoured milk'] },
  { value: 'meat', label: 'Meat', icon8: 'meat', tint: '#f3d6cf', unit: 'kg', timing: 'countdown', maxHours: 48, presets: ['2h', '6h', '1d'], names: ['Chicken', 'Beef', 'Mutton'] },
  { value: 'frozen', label: 'Frozen', icon8: 'frozen', tint: '#d8e6ef', unit: 'packs', timing: 'expiry', names: ['Frozen parathas', 'Nuggets', 'Kebabs'] },
  { value: 'other', label: 'Other food', icon8: 'takeaway', tint: '#e8e4d6', unit: 'items', timing: 'expiry', names: [] },
];

export const category = (value) => CATEGORIES.find((item) => item.value === value) ?? CATEGORIES.at(-1);

export const UNITS = ['portions', 'plates', 'items', 'boxes', 'bags', 'packs', 'dozen', 'kg', 'litres'];

// The units that make sense first for each kind of food
export const unitsFor = (value) => {
  const likely = { meals: ['plates', 'portions', 'boxes', 'kg'], surprise: ['bags', 'boxes'], bread: ['items', 'dozen', 'packs'], sweets: ['boxes', 'kg', 'items'], dairy: ['litres', 'packs', 'items', 'dozen', 'kg'], fruit_veg: ['kg', 'bags', 'dozen', 'boxes'], drinks: ['packs', 'items', 'litres'], meat: ['kg', 'packs'] };
  return likely[value] ?? ['items', 'packs', 'boxes', 'dozen', 'kg'];
};
