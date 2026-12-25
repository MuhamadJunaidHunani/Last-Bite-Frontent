import { AlarmClock, CalendarClock, CalendarX2, CookingPot, Layers, PackageOpen, PartyPopper, Salad, Store } from 'lucide-react';

// Why food is going cheap or free. Buyers see this before anything else.
// The backend has the same keys in Utils/Constants.js.
export const REASONS = [
  { value: 'closing_time', label: 'Shop is closing', chip: 'Closing time', Icon: Store, explain: 'It will not be sold after closing today.' },
  { value: 'unsold_today', label: 'Made today, not sold', chip: 'Unsold today', Icon: AlarmClock, explain: 'Today’s batch did not all sell. It will not be as fresh tomorrow.' },
  { value: 'near_expiry', label: 'Expiry date is near', chip: 'Near expiry', Icon: CalendarClock, explain: 'Still within its date, but too close to it to sell at full price.' },
  { value: 'event_leftover', label: 'Left over from an event', chip: 'Event leftover', Icon: PartyPopper, explain: 'Cooked for a function and not served. It has to be eaten soon.' },
  { value: 'extra_cooked', label: 'Cooked more than needed', chip: 'Cooked extra', Icon: CookingPot, explain: 'More was cooked than people needed.' },
  { value: 'cancelled_order', label: 'Order was cancelled', chip: 'Cancelled order', Icon: CalendarX2, explain: 'Made for a customer who cancelled.' },
  { value: 'ripe', label: 'Very ripe, use soon', chip: 'Very ripe', Icon: Salad, explain: 'Good to eat now, but it will not last or look perfect.' },
  { value: 'damaged_pack', label: 'Dented or torn pack', chip: 'Dented pack', Icon: PackageOpen, explain: 'Only the packaging is damaged. The food inside is fine.' },
  { value: 'overstock', label: 'Too much stock', chip: 'Extra stock', Icon: Layers, explain: 'There is more stock than can be sold in time.' },
];

export const reasonOf = (value) => REASONS.find((item) => item.value === value);

// The likely reasons for each kind of seller come first
const LIKELY = {
  wedding_hall: ['event_leftover', 'extra_cooked', 'cancelled_order'],
  caterer: ['event_leftover', 'extra_cooked', 'cancelled_order'],
  hotel: ['event_leftover', 'extra_cooked', 'unsold_today'],
  home_kitchen: ['extra_cooked', 'event_leftover', 'cancelled_order'],
  restaurant: ['closing_time', 'extra_cooked', 'cancelled_order'],
  fast_food: ['closing_time', 'cancelled_order', 'extra_cooked'],
  canteen: ['extra_cooked', 'closing_time', 'unsold_today'],
  cafe: ['closing_time', 'unsold_today', 'cancelled_order'],
  bakery: ['closing_time', 'unsold_today', 'cancelled_order'],
  sweets: ['unsold_today', 'closing_time', 'near_expiry'],
  tandoor: ['closing_time', 'unsold_today', 'extra_cooked'],
  grocery: ['near_expiry', 'damaged_pack', 'overstock'],
  supermarket: ['near_expiry', 'damaged_pack', 'overstock'],
  distributor: ['near_expiry', 'overstock', 'damaged_pack'],
  dairy: ['near_expiry', 'unsold_today', 'overstock'],
  fruit_veg: ['ripe', 'unsold_today', 'overstock'],
  meat: ['closing_time', 'unsold_today', 'overstock'],
};

export const reasonsFor = (businessType) => {
  const first = LIKELY[businessType] ?? [];
  return [...first.map(reasonOf), ...REASONS.filter((item) => !first.includes(item.value))];
};
