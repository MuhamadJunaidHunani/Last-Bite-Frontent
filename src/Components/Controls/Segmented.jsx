import clsx from 'clsx';
import { motion } from 'framer-motion';
import { useId } from 'react';
import { spring } from '../../Utils/Motion';

// A row of tabs with a pill that slides to the chosen one
const Segmented = ({ options, value, onChange, label }) => {
  const id = useId();

  return (
    <div role="tablist" aria-label={label} className="flex gap-1 rounded-2xl bg-card p-1">
      {options.map((option) => {
        const selected = value === option.value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={selected}
            disabled={option.disabled}
            onClick={() => onChange(option.value)}
            className={clsx('relative h-10 flex-1 rounded-xl px-1 text-sm font-bold whitespace-nowrap cursor-pointer disabled:cursor-not-allowed disabled:opacity-40', !selected && 'text-lText')}
          >
            {selected && <motion.span layoutId={`segment-${id}`} transition={spring} className="softShadow absolute inset-0 rounded-xl bg-primary" />}
            <span className="relative">
              {option.label}
              {option.count > 0 && <span className="ml-1.5 rounded-full bg-highlight px-1.5 text-[11px] text-[#1b1d17]">{option.count}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
};

export default Segmented;
