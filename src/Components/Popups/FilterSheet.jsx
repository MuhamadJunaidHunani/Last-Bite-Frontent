import { useEffect, useState } from 'react';
import { getListings } from '../../Apis/Listing';
import { BUSINESS_TYPES } from '../../Enums/BusinessTypes';
import { CATEGORIES } from '../../Enums/Categories';
import { REASONS } from '../../Enums/Reasons';
import { CONTENT_TAGS, DIET_TAGS } from '../../Enums/Tags';
import { parseFilters, SORTS, toQuery } from '../../Helpers/Filters';
import useDebounced from '../../Helpers/UseDebounced';
import useOpenSession from '../../Helpers/UseOpenSession';
import Button from '../Controls/Button';
import Switch from '../Controls/Switch';
import Chips from '../Forms/Chips';
import Sheet from './Sheet';

const any = { value: '', label: 'Any' };
const paid = [{ value: '', label: 'Everything' }, { value: 'donate', label: 'Free only' }, { value: 'sell', label: 'Low price' }];
const reasons = REASONS.map((item) => ({ value: item.value, label: item.chip, icon: item.Icon }));
const prices = [any, ...['200', '500', '1000', '2000'].map((value) => ({ value, label: `Up to Rs ${value}` }))];
const discounts = [any, ...['30', '50', '70'].map((value) => ({ value, label: `${value}% off or more` }))];
const distances = [any, ...['1', '3', '5', '10', '25'].map((value) => ({ value, label: `${value} km` }))];
const endings = [any, { value: '60', label: '1 hour' }, { value: '180', label: '3 hours' }, { value: '720', label: '12 hours' }, { value: '1440', label: '1 day' }];
const amounts = [any, ...['5', '10', '25', '50'].map((value) => ({ value, label: `${value}+` }))];

const Section = ({ title, children }) => (
  <section className="border-b border-border py-4 last:border-b-0">
    <h3 className="mb-3 text-sm font-extrabold">{title}</h3>
    {children}
  </section>
);

const FilterForm = ({ open, onClose, filters, q, onApply }) => {
  const [draft, setDraft] = useState(filters);
  const [count, setCount] = useState(null);
  const query = useDebounced(toQuery(draft, q).toString(), 250);

  // Free food has no price or discount to ask about, so those answers are dropped too
  const set = (key) => (value) => setDraft((current) => ({ ...current, [key]: value, ...(key === 'mode' && value === 'donate' && { maxPrice: '', minDiscount: '' }) }));

  // The button says how many results the choices would give
  useEffect(() => {
    if (!open) return;
    let active = true;
    getListings(Object.fromEntries(new URLSearchParams(query)))
      .then((response) => active && setCount(response.data.length))
      .catch(() => active && setCount(null));

    return () => {
      active = false;
    };
  }, [open, query]);

  const apply = () => {
    onApply(draft);
    onClose();
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Filters"
      size="large"
      footer={
        <div className="flex gap-2">
          <Button variant="outline" label="Reset" action={() => setDraft(parseFilters(new URLSearchParams()))} className="!w-32" />
          <Button label={count == null ? 'Show results' : `Show ${count} result${count === 1 ? '' : 's'}`} action={apply} />
        </div>
      }
    >
      <Section title="Sort by">
        <Chips label="Sort by" hideLabel options={SORTS} value={draft.sort || 'recommended'} onChange={set('sort')} />
      </Section>
      <Section title="Why it is going cheap">
        <Chips label="Reason" hideLabel multiple options={reasons} value={draft.reason} onChange={set('reason')} />
      </Section>
      <Section title="Price">
        <Chips label="Free or paid" hideLabel options={paid} value={draft.mode} onChange={set('mode')} />
        {draft.mode !== 'donate' && (
          <>
            <div className="mt-3">
              <Chips label="Most you want to pay" options={prices} value={draft.maxPrice} onChange={set('maxPrice')} />
            </div>
            <div className="mt-3">
              <Chips label="Discount" options={discounts} value={draft.minDiscount} onChange={set('minDiscount')} />
            </div>
          </>
        )}
      </Section>
      <Section title="Kind of food">
        <Chips label="Kind of food" hideLabel multiple options={CATEGORIES} value={draft.category} onChange={set('category')} />
      </Section>
      <Section title="Diet and allergies">
        <Chips label="Must be" multiple options={DIET_TAGS} value={draft.diet} onChange={set('diet')} />
        <div className="mt-3">
          <Chips label="Leave out food with" multiple options={CONTENT_TAGS} value={draft.avoid} onChange={set('avoid')} />
        </div>
      </Section>
      <Section title="Getting it">
        <Switch checked={draft.delivery === 'true'} onChange={(on) => set('delivery')(on ? 'true' : '')} label="Delivery only" description="Shops that can bring it to you" />
        <div className="mt-3">
          <Chips label="Distance" options={distances} value={draft.maxKm} onChange={set('maxKm')} />
        </div>
        <div className="mt-3">
          <Chips label="Ends within" options={endings} value={draft.endsWithin} onChange={set('endsWithin')} />
        </div>
      </Section>
      <Section title="Amount you need">
        <Chips label="At least this many" options={amounts} value={draft.minQuantity} onChange={set('minQuantity')} />
        <p className="mt-2 text-xs text-lText">Useful when you are collecting for a family, a mess or a charity.</p>
      </Section>
      <Section title="From">
        <Chips label="Shop type" hideLabel multiple options={BUSINESS_TYPES} value={draft.sellerType} onChange={set('sellerType')} />
      </Section>
    </Sheet>
  );
};

const FilterSheet = (props) => {
  const session = useOpenSession(props.open);
  return <FilterForm key={session} {...props} />;
};

export default FilterSheet;
