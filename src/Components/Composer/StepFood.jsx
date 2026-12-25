import clsx from 'clsx';
import { useState } from 'react';
import FoodImage from '../Cards/FoodImage';
import ChoiceCard from '../Forms/ChoiceCard';
import Field from '../Forms/Field';
import PhotoInput from '../Forms/PhotoInput';
import { businessType } from '../../Enums/BusinessTypes';
import { reasonsFor } from '../../Enums/Reasons';
import { CATEGORIES, category } from '../../Enums/Categories';
import Icon8 from '../Cards/Icon8';

const describe = {
  surprise: 'What kind of things might be inside?',
  meals: 'For example: 2 pieces of chicken with rice and raita',
  grocery: 'Brand, weight and what is in the pack',
  dairy: 'Brand, size and how it has been kept',
};

// Step 1: what the food is
const StepFood = ({ form, set, errors, business, onCategory, previous, onReuse }) => {
  const own = businessType(business.category).categories;
  const [showAll, setShowAll] = useState(() => Boolean(form.category) && !own.includes(form.category));
  // The shop's usual kinds first, in their usual order
  const ordered = [...own.map((value) => category(value)), ...CATEGORIES.filter((item) => !own.includes(item.value))];
  const shown = showAll ? ordered : ordered.slice(0, own.length);
  const names = category(form.category).names;
  // The likely reasons for this kind of seller; the rest are one tap away
  const reasons = reasonsFor(business.category);
  const [showReasons, setShowReasons] = useState(() => Boolean(form.reason) && reasons.findIndex((item) => item.value === form.reason) > 2);

  return (
    <>
      {previous?.length > 0 && (
        <section>
          <p className="mb-2 flex items-center gap-1.5 text-sm font-bold">
            <Icon8 name="lightning" size={18} /> Post again
          </p>
          <div className="noScrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
            {previous.map((listing) => (
              <button key={listing._id} type="button" onClick={() => onReuse(listing)} className="card flex w-44 shrink-0 items-center gap-2 rounded-2xl bg-primary p-2 text-left cursor-pointer">
                <FoodImage photo={listing.photo} type={listing.category} alt="" className="h-11 w-11 shrink-0 rounded-xl" iconSize={24} />
                <span className="line-clamp-2 text-xs font-bold">{listing.title}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      <section>
        <p className="text-sm font-bold">Why is it going cheap or free?</p>
        <p className="mb-2 text-xs text-lText">Buyers see this first. An honest reason builds trust.</p>
        <div role="radiogroup" aria-label="Reason" className="grid grid-cols-1 gap-2 min-[400px]:grid-cols-2">
          {(showReasons ? reasons : reasons.slice(0, 3)).map(({ value, label, Icon }) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={form.reason === value}
              onClick={() => set('reason', value)}
              className={clsx('flex items-center gap-2.5 rounded-2xl border px-3 py-3 text-left text-sm font-bold cursor-pointer', form.reason === value ? 'border-secondary bg-secondary text-primary' : 'border-border bg-primary')}
            >
              <Icon size={18} className={clsx('shrink-0', form.reason !== value && 'text-accent')} />
              {label}
            </button>
          ))}
        </div>
        <button type="button" onClick={() => setShowReasons((current) => !current)} className="mt-2 text-sm font-bold text-accent cursor-pointer">
          {showReasons ? 'Show fewer' : 'Other reasons'}
        </button>
        {errors.reason && (
          <p role="alert" className="mt-1 text-xs font-semibold text-red-500">
            {errors.reason}
          </p>
        )}
        <div className="mt-3">
          <Field name="reasonNote" label="What happened? (optional)" maxLength={120} placeholder="For example: 40 plates left after tonight’s walima" value={form.reasonNote} onChange={(event) => set('reasonNote', event.target.value)} />
        </div>
      </section>

      <section>
        <p className="mb-2 text-sm font-bold">Kind of food</p>
        <div role="radiogroup" aria-label="Kind of food" className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {shown.map((item) => (
            <ChoiceCard key={item.value} icon8={item.icon8} title={item.label} selected={form.category === item.value} onClick={() => onCategory(item.value)} className="items-center text-center" />
          ))}
        </div>
        <button type="button" onClick={() => setShowAll((current) => !current)} className="mt-2 text-sm font-bold text-accent cursor-pointer">
          {showAll ? 'Show fewer' : 'More kinds of food'}
        </button>
        {errors.category && (
          <p role="alert" className="mt-1 text-xs font-semibold text-red-500">
            {errors.category}
          </p>
        )}
      </section>

      {form.category === 'surprise' && <p className="flex gap-2 rounded-2xl bg-card p-3 text-xs">
          <Icon8 name="gift" size={22} /> Buyers pay a low price for a mystery mix of what is left today. You decide what goes in when they come.
        </p>}

      <PhotoInput label="Add a photo" hint="Take it with your phone, as it is now. No internet pictures." value={form.photo} onChange={(value) => set('photo', value)} maxSize={900} />

      <div>
        <Field name="title" label="Name of the food" maxLength={80} placeholder={names[0] ? `For example: ${names[0]}` : ''} value={form.title} onChange={(event) => set('title', event.target.value)} error={errors.title} />
        {names.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {names.map((name) => (
              <button key={name} type="button" onClick={() => set('title', name)} className="rounded-full border border-border bg-primary px-3 py-1 text-xs font-semibold cursor-pointer hover:bg-card">
                {name}
              </button>
            ))}
          </div>
        )}
      </div>

      <Field name="description" multiline label="Details (optional)" maxLength={500} placeholder={describe[form.category] ?? 'Anything the buyer should know'} value={form.description} onChange={(event) => set('description', event.target.value)} />
    </>
  );
};

export default StepFood;
