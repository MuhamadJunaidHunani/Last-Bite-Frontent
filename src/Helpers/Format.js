// Prices are in Pakistani rupees. Change them here.
const number = new Intl.NumberFormat('en-PK', { maximumFractionDigits: 2 });

export const formatPrice = (amount) => `Rs ${number.format(amount ?? 0)}`;

// A missing price only happens in the preview of a post that is still being typed
export const priceLabel = ({ price, mode }) => (mode === 'donate' || price === 0 ? 'Free' : price == null ? 'Your price' : formatPrice(price));

// "free", "57% cheaper" or "cheaper", to finish the sentence "Why it is ..."
export const priceTag = ({ price, discount }) => (price === 0 ? 'free' : discount > 0 ? `${discount}% cheaper` : 'cheaper');

const singular = { portions: 'portion', plates: 'plate', items: 'item', boxes: 'box', bags: 'bag', packs: 'pack', litres: 'litre' };

export const unitName = (unit) => singular[unit] ?? unit;

export const formatQuantity = (count, unit) => `${count} ${count === 1 ? unitName(unit) : unit}`;

export const formatDistance = (km) => {
  if (km == null) return null;
  if (km < 0.2) return 'Very near';
  return km < 1 ? `${Math.round(km * 10) * 100} m` : `${km} km`;
};

const dayStart = (date) => new Date(date).setHours(0, 0, 0, 0);

export const formatClock = (date) => new Date(date).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

export const formatDay = (date, now = Date.now()) => {
  const days = Math.round((dayStart(date) - dayStart(now)) / 86400000);
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  if (days === -1) return 'Yesterday';
  return new Date(date).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
};

export const formatDateTime = (date) => `${formatDay(date)}, ${formatClock(date)}`;

// "9:30 PM today", or "1:00 AM, Sat 27 Dec" further out
export const clockAndDay = (date, now = Date.now()) => {
  const day = formatDay(date, now);
  return ['Today', 'Tomorrow', 'Yesterday'].includes(day) ? `${formatClock(date)} ${day.toLowerCase()}` : `${formatClock(date)}, ${day}`;
};

// "Very near", "600 m away" or "2.4 km away"
export const distanceAway = (km) => (km < 0.2 ? formatDistance(km) : `${formatDistance(km)} away`);

export const timeLeft = (until, now) => {
  const milliseconds = new Date(until) - now;
  if (milliseconds <= 0) return 'Ended';

  const minutes = Math.floor(milliseconds / 60000);
  if (minutes < 60) return `${minutes}m ${Math.floor(milliseconds / 1000) % 60}s`;
  if (minutes < 24 * 60) return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
  return `${Math.ceil(minutes / 1440)} days`;
};

export const isUrgent = (until, now) => new Date(until) - now < 2 * 3600000;

// The clock on a post: packaged food goes by its date, the rest by how long is left
export const urgencyLabel = ({ availableFrom, availableUntil, bestBefore }, now = Date.now()) => {
  const left = new Date(availableUntil) - now;
  if (left <= 0) return 'Ended';
  if (availableFrom && new Date(availableFrom) > now + 60000) return `From ${clockAndDay(availableFrom, now)}`;
  if (bestBefore) return `Best before ${formatDay(bestBefore, now).replace('Today', 'today').replace('Tomorrow', 'tomorrow')}`;

  const minutes = Math.ceil(left / 60000);
  if (minutes < 60) return `${minutes} min left`;
  if (minutes < 24 * 60) return `${Math.floor(minutes / 60)}h ${minutes % 60}m left`;
  return `${Math.ceil(minutes / 1440)} days left`;
};

export const relativeTime = (date, now = Date.now()) => {
  const seconds = (now - new Date(date)) / 1000;
  if (seconds < 60) return 'Just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} h ago`;
  return formatDay(date, now);
};

// "Today 11:00 PM to 1:00 AM" for a window that has not started, otherwise "Until 10:30 PM today"
export const pickupLabel = ({ availableFrom, availableUntil }, now = Date.now()) => {
  if (new Date(availableFrom) > now + 60000) return `${formatDay(availableFrom, now)} ${formatClock(availableFrom)} to ${formatClock(availableUntil)}`;

  const day = formatDay(availableUntil, now);
  if (day === 'Today' || day === 'Tomorrow') return `Until ${formatClock(availableUntil)} ${day.toLowerCase()}`;
  return `Until ${day}`;
};

// Opening hours such as { open: "09:00", close: "01:00" }, which may run past midnight
export const isOpenNow = (hours, now = new Date()) => {
  if (!hours?.open || !hours?.close) return null;
  const minutes = (value) => Number(value.slice(0, 2)) * 60 + Number(value.slice(3));
  const current = now.getHours() * 60 + now.getMinutes();
  const open = minutes(hours.open);
  const close = minutes(hours.close);
  return open <= close ? current >= open && current < close : current >= open || current < close;
};

export const formatHour = (value) => {
  const date = new Date();
  date.setHours(Number(value.slice(0, 2)), Number(value.slice(3)), 0, 0);
  return formatClock(date);
};
