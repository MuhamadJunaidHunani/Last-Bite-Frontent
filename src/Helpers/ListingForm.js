// The "share food" form: its starting values, times, checks and what is sent to the server.
// The limits here mirror Utils/ListingSchemas.js in the backend.
import { businessType } from '../Enums/BusinessTypes';
import { category } from '../Enums/Categories';
import { formatHour } from './Format';

const HOUR = 3600000;
const DAY = 24 * HOUR;

const PRESETS = {
  '1h': { label: '1 hour', hours: 1 },
  '2h': { label: '2 hours', hours: 2 },
  '4h': { label: '4 hours', hours: 4 },
  '6h': { label: '6 hours', hours: 6 },
  '8h': { label: '8 hours', hours: 8 },
  '1d': { label: '1 day', hours: 24 },
  '2d': { label: '2 days', hours: 48 },
  '3d': { label: '3 days', hours: 72 },
  '1w': { label: '1 week', hours: 168 },
};

const DEFAULT_UNTIL = { surprise: '2h', meals: '2h', snacks: '2h', bread: 'close', bakery: '1d', sweets: '2d', fruit_veg: '1d', meat: '6h' };

export const BEST_BEFORE = [
  { days: 3, label: 'In 3 days' },
  { days: 7, label: '1 week' },
  { days: 14, label: '2 weeks' },
  { days: 30, label: '1 month' },
  { days: 60, label: '2 months' },
];

const pad = (number) => String(number).padStart(2, '0');

// Values for date and time inputs, in the user's own time zone
export const toDateTimeInput = (value) => {
  const date = new Date(value);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};
export const toDateInput = (value) => toDateTimeInput(value).slice(0, 10);
export const dateAfter = (days, now) => toDateInput(now + days * DAY);

const endOfDay = (date) => new Date(`${date}T23:59:00`);

// The next time the shop closes after `from`
const nextClosing = (close, from) => {
  const date = new Date(from);
  date.setHours(Number(close.slice(0, 2)), Number(close.slice(3)), 0, 0);
  if (date <= from) date.setDate(date.getDate() + 1);
  return date;
};

const startOf = (form, now) => (form.start === 'later' && form.startAt ? new Date(form.startAt) : new Date(now));

export const scheduleOf = (form, business, now) => {
  const from = startOf(form, now);
  let until = null;

  if (category(form.category).timing === 'expiry') {
    if (form.bestBefore) until = new Date(Math.min(endOfDay(form.bestBefore), now + 89 * DAY));
  } else if (form.until === 'close' && business.hours?.close) until = nextClosing(business.hours.close, from);
  else if (form.until === 'custom') until = form.untilAt ? new Date(form.untilAt) : null;
  else if (PRESETS[form.until]) until = new Date(from.getTime() + PRESETS[form.until].hours * HOUR);

  return { from, until };
};

// Ready made choices for "until when", leaving out ones that are too long for this kind of food
export const untilOptions = (form, business, now) => {
  const { presets = [], maxHours } = category(form.category);
  const from = startOf(form, now);
  const close = business.hours?.close;

  const options = presets
    .filter((key) => {
      if (key === 'close') return Boolean(close) && (!maxHours || nextClosing(close, from) - from <= maxHours * HOUR);
      return !maxHours || PRESETS[key].hours <= maxHours;
    })
    .map((key) => ({ value: key, label: key === 'close' ? `Till closing (${formatHour(close)})` : PRESETS[key].label }));

  return [...options, { value: 'custom', label: 'Pick a time', icon8: 'calendar' }];
};

export const cookedTime = (form, now) => {
  if (form.cooked === 'custom') return form.cookedAt ? new Date(form.cookedAt) : null;
  return form.cooked === '' ? null : new Date(now - Number(form.cooked) * HOUR);
};

export const blankForm = (business) => ({
  reason: '',
  reasonNote: '',
  category: '',
  title: '',
  description: '',
  photo: null,
  unit: '',
  quantity: 5,
  // Halls, caterers and homes usually give food away
  mode: ['wedding_hall', 'caterer', 'home_kitchen'].includes(business.category) ? 'donate' : 'sell',
  price: '',
  originalPrice: '',
  limit: '',
  start: 'now',
  startAt: '',
  until: '',
  untilAt: '',
  bestBefore: '',
  cooked: '',
  cookedAt: '',
  storageNote: '',
  pickupNote: '',
  tags: [],
  delivery: Boolean(business.delivery?.enabled),
  safety: false,
});

// Picking the kind of food also picks sensible units and timing
export const withCategory = (form, value, business) => {
  const next = { ...form, category: value, unit: category(value).unit, bestBefore: '', cooked: '' };
  const options = untilOptions(next, business, Date.now()).map((option) => option.value);
  const preferred = DEFAULT_UNTIL[value];
  return { ...next, until: options.includes(preferred) ? preferred : options[0] };
};

const fromListing = (listing, business, editing) => {
  const base = withCategory(blankForm(business), listing.category, business);
  const hasStarted = new Date(listing.availableFrom) <= Date.now();

  return {
    ...base,
    reason: listing.reason ?? '',
    // A note is about one occasion, so it is only kept while changing that same post
    reasonNote: editing ? (listing.reasonNote ?? '') : '',
    title: listing.title,
    description: listing.description ?? '',
    photo: listing.photo ?? null,
    unit: listing.unit,
    quantity: editing ? Math.max(1, listing.remaining) : listing.quantity,
    mode: listing.mode,
    price: listing.mode === 'sell' ? String(listing.price) : '',
    originalPrice: listing.originalPrice ? String(listing.originalPrice) : '',
    limit: listing.maxPerOrder < listing.quantity ? listing.maxPerOrder : '',
    storageNote: listing.storageNote ?? '',
    pickupNote: listing.pickupNote ?? '',
    tags: listing.tags,
    delivery: listing.delivery,
    // Times are kept only when changing a live post; a new post needs new ones
    ...(editing && {
      until: 'custom',
      untilAt: toDateTimeInput(listing.availableUntil),
      bestBefore: listing.bestBefore ? toDateInput(listing.bestBefore) : '',
      cooked: listing.preparedAt ? 'custom' : '',
      cookedAt: listing.preparedAt ? toDateTimeInput(listing.preparedAt) : '',
      start: hasStarted ? 'now' : 'later',
      startAt: hasStarted ? '' : toDateTimeInput(listing.availableFrom),
    }),
  };
};

// What the screen opens with: a copy of a post, a quick start, or empty
export const initialForm = ({ business, listing, editing, type }) => {
  if (listing) return fromListing(listing, business, editing);

  const blank = blankForm(business);
  const own = businessType(business.category);
  if (type === 'surprise') {
    const name = business.category === 'other' ? 'Surprise bag' : `${own.label.split(' / ')[0]} surprise bag`;
    return { ...withCategory(blank, 'surprise', business), mode: 'sell', title: name, description: 'A mix of today’s unsold favourites.' };
  }
  if (type === 'donate') return { ...withCategory(blank, own.categories.find((item) => item !== 'surprise') ?? 'other', business), mode: 'donate' };
  return blank;
};

export const validateStep = (step, form, business, now) => {
  const errors = {};

  if (step === 0) {
    if (!form.reason) errors.reason = 'Say why this food is going cheap or free';
    if (!form.category) errors.category = 'Choose what kind of food it is';
    if (form.title.trim().length < 3) errors.title = 'Give it a name of at least 3 letters';
  }

  if (step === 1) {
    if (!(Number(form.quantity) >= 1)) errors.quantity = 'How much is there?';
    if (form.mode === 'sell') {
      if (!(Number(form.price) > 0)) errors.price = 'Set your price';
      else if (form.originalPrice && Number(form.originalPrice) <= Number(form.price)) errors.originalPrice = 'The usual price should be higher than yours';
    }
  }

  if (step === 2) {
    const info = category(form.category);
    const { from, until } = scheduleOf(form, business, now);

    if (form.start === 'later') {
      if (!form.startAt) errors.startAt = 'Pick a start time';
      else if (from.getTime() > now + 7 * DAY) errors.startAt = 'At most 7 days from now';
    }

    if (info.timing === 'expiry') {
      if (!form.bestBefore) errors.bestBefore = 'Add the date printed on the pack';
      else if (endOfDay(form.bestBefore) <= now) errors.bestBefore = 'That date has passed';
    } else if (!until) errors.until = 'Choose until when';

    if (until) {
      if (until <= now) errors.until = 'That time has passed';
      else if (until <= from) errors.until = 'It must end after it starts';
      else if (info.maxHours && until - Math.max(from, now) > info.maxHours * HOUR + 60000) errors.until = `${info.label} can be offered for at most ${info.maxHours} hours`;
    }

    if (form.category === 'meals') {
      const cooked = cookedTime(form, now);
      if (!cooked) errors.cooked = 'Say when it was cooked';
      else if (now - cooked > DAY) errors.cooked = 'Food cooked more than a day ago cannot be shared';
      else if (cooked > now + 60000) errors.cooked = 'That time is in the future';
    }

    if (!form.safety) errors.safety = 'Please confirm the food is safe to eat';
  }

  return errors;
};

export const toPayload = (form, business, now) => {
  const { from, until } = scheduleOf(form, business, now);
  const selling = form.mode === 'sell';
  const quantity = Number(form.quantity);
  // A new picture is sent as data, a kept one by its id
  const picture = !form.photo ? { photo: null } : form.photo.startsWith('data:') ? { photo: form.photo } : { photoId: form.photo };

  return {
    title: form.title.trim(),
    description: form.description.trim(),
    reason: form.reason,
    reasonNote: form.reasonNote.trim(),
    category: form.category,
    unit: form.unit,
    quantity,
    maxPerOrder: form.limit ? Math.min(Number(form.limit), quantity) : quantity,
    mode: form.mode,
    ...(selling && { price: Number(form.price), ...(form.originalPrice && { originalPrice: Number(form.originalPrice) }) }),
    tags: form.tags,
    delivery: form.delivery && Boolean(business.delivery?.enabled),
    storageNote: form.storageNote.trim(),
    pickupNote: form.pickupNote.trim(),
    ...(form.start === 'later' && { availableFrom: from.toISOString() }),
    availableUntil: until.toISOString(),
    ...(category(form.category).timing === 'expiry' && { bestBefore: endOfDay(form.bestBefore).toISOString() }),
    ...(form.category === 'meals' && { preparedAt: cookedTime(form, now).toISOString() }),
    ...picture,
    safetyConfirmed: true,
  };
};
