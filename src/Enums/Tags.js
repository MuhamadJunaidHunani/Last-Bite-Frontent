export const DIET_TAGS = [
  { value: 'halal', label: 'Halal', emoji: '☪️' },
  { value: 'vegetarian', label: 'Vegetarian', emoji: '🥗' },
  { value: 'vegan', label: 'Vegan', emoji: '🌱' },
];

export const CONTENT_TAGS = [
  { value: 'spicy', label: 'Spicy', emoji: '🌶️' },
  { value: 'contains_nuts', label: 'Nuts', emoji: '🥜' },
  { value: 'contains_dairy', label: 'Dairy', emoji: '🧀' },
  { value: 'contains_eggs', label: 'Eggs', emoji: '🥚' },
  { value: 'contains_gluten', label: 'Gluten', emoji: '🌾' },
];

export const ALL_TAGS = [...DIET_TAGS, ...CONTENT_TAGS];
export const tagLabel = (value) => ALL_TAGS.find((tag) => tag.value === value);
