import clsx from 'clsx';
import { motion } from 'framer-motion';
import { Minus, Plus } from 'lucide-react';

const StepButton = ({ label, onClick, disabled, size, children }) => (
  <motion.button
    type="button"
    aria-label={label}
    onClick={onClick}
    disabled={disabled}
    whileTap={{ scale: 0.85 }}
    className={clsx('flex shrink-0 items-center justify-center rounded-full border border-border bg-primary cursor-pointer disabled:cursor-not-allowed disabled:opacity-35', size === 'large' ? 'h-12 w-12' : 'h-8 w-8')}
  >
    {children}
  </motion.button>
);

// value may be '' while the number is being typed
const Stepper = ({ value, min = 1, max = 10000, onChange, size = 'small', label = 'Quantity' }) => {
  const clamp = (number) => Math.min(max, Math.max(min, number));

  const handleType = (event) => {
    const digits = event.target.value.replace(/\D/g, '');
    onChange(digits === '' ? '' : Math.min(max, Number(digits)));
  };

  return (
    <div className="inline-flex items-center gap-2">
      <StepButton label="Less" size={size} disabled={Number(value) <= min} onClick={() => onChange(clamp(Number(value) - 1))}>
        <Minus size={size === 'large' ? 20 : 15} />
      </StepButton>
      <input
        aria-label={label}
        name="quantity"
        inputMode="numeric"
        value={value}
        onChange={handleType}
        onBlur={() => onChange(clamp(Number(value) || min))}
        className={clsx('min-w-0 bg-transparent text-center font-extrabold outline-none rounded-lg focus:bg-card', size === 'large' ? 'w-24 text-4xl' : 'w-9 text-base')}
      />
      <StepButton label="More" size={size} disabled={Number(value) >= max} onClick={() => onChange(clamp((Number(value) || 0) + 1))}>
        <Plus size={size === 'large' ? 20 : 15} />
      </StepButton>
    </div>
  );
};

export default Stepper;
