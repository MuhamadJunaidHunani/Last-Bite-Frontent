import { motion } from 'framer-motion';
import { unitsFor } from '../../Enums/Categories';
import { formatPrice, formatQuantity } from '../../Helpers/Format';
import Stepper from '../Controls/Stepper';
import Chips from '../Forms/Chips';
import ChoiceCard from '../Forms/ChoiceCard';
import Field from '../Forms/Field';
import Icon8 from '../Cards/Icon8';

const cuts = [30, 50, 70];
const limits = [1, 2, 5, 10];

// Step 2: how much there is and what it costs
const StepPrice = ({ form, set, errors }) => {
  const usual = Number(form.originalPrice);
  const price = Number(form.price);
  const quantity = Number(form.quantity) || 0;
  const off = usual > price && price > 0 ? Math.round((1 - price / usual) * 100) : 0;
  const digits = (name) => (event) => set(name, event.target.value.replace(/\D/g, '').slice(0, 6));

  return (
    <>
      <section className="card rounded-3xl bg-primary p-4 text-center">
        <p className="mb-3 text-sm font-bold">How much do you have?</p>
        <Stepper size="large" value={form.quantity} max={10000} onChange={(value) => set('quantity', value)} />
        <div className="mt-4 flex justify-center">
          <Chips label="Counted in" hideLabel options={unitsFor(form.category).map((unit) => ({ value: unit, label: unit }))} value={form.unit} onChange={(value) => set('unit', value)} />
        </div>
        {errors.quantity && <p className="mt-2 text-xs font-semibold text-red-500">{errors.quantity}</p>}
      </section>

      <section role="radiogroup" aria-label="Free or paid" className="grid grid-cols-2 gap-2">
        <ChoiceCard icon8="donate" title="Give it free" description="A gift for whoever needs it" selected={form.mode === 'donate'} onClick={() => set('mode', 'donate')} />
        <ChoiceCard icon8="price" title="Sell for less" description="Recover some of your cost" selected={form.mode === 'sell'} onClick={() => set('mode', 'sell')} />
      </section>

      {form.mode === 'sell' ? (
        <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
          <Field name="originalPrice" inputMode="numeric" prefix="Rs" label="Usual price for one" hint="Optional, but it shows buyers the discount" value={form.originalPrice} onChange={digits('originalPrice')} error={errors.originalPrice} />
          <div>
            <Field name="price" inputMode="numeric" prefix="Rs" label="Your price for one" value={form.price} onChange={digits('price')} error={errors.price} />
            {usual > 0 && (
              <div className="mt-2 flex gap-2">
                {cuts.map((cut) => (
                  <button key={cut} type="button" onClick={() => set('price', String(Math.round(usual * (1 - cut / 100))))} className="flex-1 rounded-xl border border-border bg-primary py-2 text-xs font-extrabold cursor-pointer hover:bg-card">
                    {cut}% off
                    <span className="block font-semibold text-lText">{formatPrice(Math.round(usual * (1 - cut / 100)))}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {price > 0 && (
            <p className="rounded-2xl bg-emerald-600/10 p-3 text-sm">
              {off > 0 && (
                <>
                  Buyers see <strong>{off}% off</strong>.{' '}
                </>
              )}
              If everything goes, you collect <strong>{formatPrice(price * quantity)}</strong>.
            </p>
          )}
        </motion.section>
      ) : (
        <p className="rounded-2xl bg-emerald-600/10 p-3 text-sm"><Icon8 name="done" size={18} /> Shown with a FREE badge. Thank you for sharing.</p>
      )}

      <Chips
        label="Most one person can take"
        options={[{ value: '', label: 'No limit' }, ...limits.filter((limit) => limit < quantity).map((limit) => ({ value: limit, label: formatQuantity(limit, form.unit) }))]}
        value={form.limit}
        onChange={(value) => set('limit', value)}
      />
    </>
  );
};

export default StepPrice;
