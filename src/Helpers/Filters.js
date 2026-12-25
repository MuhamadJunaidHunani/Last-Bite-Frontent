// The buyer's filters live in the page address, so going back keeps them
const lists = ['reason', 'category', 'sellerType', 'diet', 'avoid'];
const values = ['mode', 'maxPrice', 'minDiscount', 'delivery', 'maxKm', 'endsWithin', 'minQuantity', 'sort'];

export const SORTS = [
  { value: 'recommended', label: 'Recommended' },
  { value: 'nearest', label: 'Nearest' },
  { value: 'ending', label: 'Ending soon' },
  { value: 'price', label: 'Lowest price' },
  { value: 'discount', label: 'Biggest discount' },
  { value: 'rating', label: 'Top rated' },
  { value: 'newest', label: 'Newest' },
];

export const parseFilters = (params) => ({
  ...Object.fromEntries(values.map((key) => [key, params.get(key) ?? ''])),
  ...Object.fromEntries(lists.map((key) => [key, params.get(key)?.split(',').filter(Boolean) ?? []])),
});

// Only what the server understands, and only what is set
export const toQuery = (filters, q = '') => {
  const params = new URLSearchParams();
  // Not trimmed here: that would delete the space while someone is still typing
  if (q.trim()) params.set('q', q);
  for (const key of values) if (filters[key] && !(key === 'sort' && filters[key] === 'recommended')) params.set(key, filters[key]);
  for (const key of lists) if (filters[key]?.length) params.set(key, filters[key].join(','));
  return params;
};

export const countFilters = (filters) => values.filter((key) => key !== 'sort' && filters[key]).length + lists.reduce((total, key) => total + filters[key].length, 0);
