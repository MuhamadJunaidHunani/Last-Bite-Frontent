import { AnimatePresence, motion } from 'framer-motion';
import Switch from '../Controls/Switch';
import Chips from './Chips';
import Field from './Field';

const fees = [0, 50, 100, 150, 200];
const distances = [2, 5, 10, 15, 25];

// value: { enabled, fee, radiusKm }
const DeliveryFields = ({ value, onChange, error }) => {
  const set = (name, next) => onChange({ ...value, [name]: next });

  return (
    <div className="rounded-3xl border border-border bg-primary p-4">
      <Switch checked={value.enabled} onChange={(enabled) => set('enabled', enabled)} label="We can deliver" description="Your own rider or staff. Customers can still collect." />

      <AnimatePresence initial={false}>
        {value.enabled && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="space-y-4 pt-4">
              <div>
                <Chips label="Delivery charge" options={fees.map((fee) => ({ value: fee, label: fee ? `Rs ${fee}` : 'Free' }))} value={Number(value.fee)} onChange={(fee) => set('fee', fee)} />
                <Field aria-label="Delivery charge in rupees" name="fee" inputMode="numeric" prefix="Rs" className="mt-2" value={value.fee} onChange={(event) => set('fee', event.target.value.replace(/\D/g, '').slice(0, 4))} error={error} />
              </div>
              <Chips label="How far do you deliver?" options={distances.map((km) => ({ value: km, label: `${km} km` }))} value={value.radiusKm} onChange={(radiusKm) => set('radiusKm', radiusKm)} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default DeliveryFields;
