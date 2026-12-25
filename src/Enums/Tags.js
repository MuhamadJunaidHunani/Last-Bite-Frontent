export const DIET_TAGS = [
  { value: 'halal', label: 'Halal', icon8: 'halal' },
  { value: 'vegetarian', label: 'Vegetarian', icon8: 'vegetarian' },
  { value: 'vegan', label: 'Vegan', icon8: 'vegan' },
];

export const CONTENT_TAGS = [
  { value: 'spicy', label: 'Spicy', icon8: 'chili' },
  { value: 'contains_nuts', label: 'Nuts', icon8: 'nuts' },
  { value: 'contains_dairy', label: 'Dairy', icon8: 'cheese' },
  { value: 'contains_eggs', label: 'Eggs', icon8: 'egg' },
  { value: 'contains_gluten', label: 'Gluten', icon8: 'wheat' },
];

export const ALL_TAGS = [...DIET_TAGS, ...CONTENT_TAGS];
export const tagLabel = (value) => ALL_TAGS.find((tag) => tag.value === value);
