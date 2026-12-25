import { Link } from 'react-router-dom';
import { category } from '../../Enums/Categories';
import { CONTENT_TAGS, DIET_TAGS } from '../../Enums/Tags';
import { formatDateTime } from '../../Helpers/Format';
import { BEST_BEFORE, dateAfter, scheduleOf, toDateInput, toDateTimeInput, untilOptions } from '../../Helpers/ListingForm';
import Segmented from '../Controls/Segmented';
import Switch from '../Controls/Switch';
import Chips from '../Forms/Chips';
import Field from '../Forms/Field';
import Icon8 from '../Cards/Icon8';

const cooked = [
  { value: '0', label: 'Just now' },
  { value: '1', label: '1 hour ago' },
  { value: '3', label: '3 hours ago' },
  { value: '6', label: '6 hours ago' },
  { value: '12', label: '12 hours ago' },
  { value: 'custom', label: 'Pick a time', icon8: 'calendar' },
];

const storageIdeas = ['Keep refrigerated', 'Eat today', 'Reheat well before eating', 'Keep dry and cool'];

// Step 3: when it can be collected, and safety
const StepPickup = ({ form, set, errors, business, now }) => {
  const info = category(form.category);
  const expiry = info.timing === 'expiry';
  const { until } = scheduleOf(form, business, now);

  return (
    <>
      <section className="space-y-3">
        <p className="text-sm font-bold">When can people collect?</p>
        <Segmented label="Start" value={form.start} onChange={(value) => set('start', value)} options={[{ value: 'now', label: 'Right away' }, { value: 'later', label: 'Later' }]} />
        {form.start === 'later' && <Field name="startAt" type="datetime-local" label="From" min={toDateTimeInput(now)} value={form.startAt} onChange={(event) => set('startAt', event.target.value)} error={errors.startAt} />}
      </section>

      {expiry ? (
        <section>
          <Field name="bestBefore" type="date" label="Best before (on the pack)" min={toDateInput(now)} value={form.bestBefore} onChange={(event) => set('bestBefore', event.target.value)} error={errors.bestBefore || errors.until} />
          <div className="mt-2">
            <Chips label="Quick dates" hideLabel options={BEST_BEFORE.map((item) => ({ value: dateAfter(item.days, now), label: item.label }))} value={form.bestBefore} onChange={(value) => set('bestBefore', value)} />
          </div>
        </section>
      ) : (
        <section className="space-y-2">
          <Chips label="Until when?" options={untilOptions(form, business, now)} value={form.until} onChange={(value) => set('until', value)} error={errors.until} />
          {form.until === 'custom' && <Field aria-label="Until" name="untilAt" type="datetime-local" min={toDateTimeInput(now)} value={form.untilAt} onChange={(event) => set('untilAt', event.target.value)} />}
        </section>
      )}

      {until && !errors.until && !errors.bestBefore && (
        <p className="rounded-2xl bg-card p-3 text-sm">
          <Icon8 name="timer" size={18} /> Buyers can order until <strong>{formatDateTime(until)}</strong>. It disappears after that.
        </p>
      )}

      {form.category === 'meals' && (
        <section className="space-y-2">
          <Chips label="When was it cooked?" options={cooked} value={form.cooked} onChange={(value) => set('cooked', value)} error={errors.cooked} />
          {form.cooked === 'custom' && <Field aria-label="Cooked at" name="cookedAt" type="datetime-local" max={toDateTimeInput(now)} value={form.cookedAt} onChange={(event) => set('cookedAt', event.target.value)} />}
        </section>
      )}

      <section className="space-y-3">
        <Chips label="This food is" multiple options={DIET_TAGS} value={form.tags} onChange={(value) => set('tags', value)} />
        <Chips label="It contains" multiple options={CONTENT_TAGS} value={form.tags} onChange={(value) => set('tags', value)} />
      </section>

      <div>
        <Field name="storageNote" label="How to keep it (optional)" maxLength={200} value={form.storageNote} onChange={(event) => set('storageNote', event.target.value)} />
        <div className="mt-2 flex flex-wrap gap-1.5">
          {storageIdeas.map((idea) => (
            <button key={idea} type="button" onClick={() => set('storageNote', idea)} className="rounded-full border border-border bg-primary px-3 py-1 text-xs font-semibold cursor-pointer hover:bg-card">
              {idea}
            </button>
          ))}
        </div>
      </div>

      <Field name="pickupNote" label="Note for pickup (optional)" maxLength={200} placeholder={business.pickupNote || 'For example: come to the back gate, bring a box'} value={form.pickupNote} onChange={(event) => set('pickupNote', event.target.value)} />

      <div className="rounded-3xl border border-border bg-primary p-4">
        {business.delivery?.enabled ? (
          <Switch checked={form.delivery} onChange={(value) => set('delivery', value)} label="Offer delivery for this" description={`Rs ${business.delivery.fee} · up to ${business.delivery.radiusKm} km`} />
        ) : (
          <p className="text-sm">
            <Icon8 name="walking" size={18} /> Pickup only.{' '}
            <Link to="/seller/shop" className="font-bold text-accent">
              Turn on delivery in shop settings
            </Link>
          </p>
        )}
      </div>

      <label className={`flex cursor-pointer items-start gap-3 rounded-3xl border-2 bg-primary p-4 ${errors.safety ? 'border-red-500' : form.safety ? 'border-accent' : 'border-border'}`}>
        <input type="checkbox" checked={form.safety} onChange={(event) => set('safety', event.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-[#46643f]" />
        <span className="text-sm">
          <strong>I checked this food.</strong> It is fresh, safe to eat and has been stored properly.
        </span>
      </label>
      {errors.safety && (
        <p role="alert" className="text-xs font-semibold text-red-500">
          {errors.safety}
        </p>
      )}
    </>
  );
};

export default StepPickup;
