import clsx from 'clsx';
import { motion } from 'framer-motion';
import { hoverGrow } from '../../Utils/Motion';
import Icon8 from '../Cards/Icon8';

// Pills to pick from. With `multiple`, value is a list.
const Chips = ({ label, hideLabel = false, options, value, onChange, multiple = false, scroll = false, error }) => {
  const isChosen = (option) => (multiple ? value.includes(option) : value === option);

  const choose = (option) => {
    if (!multiple) return onChange(option);
    onChange(value.includes(option) ? value.filter((item) => item !== option) : [...value, option]);
  };

  return (
    <div className="min-w-0 text-left">
      {label && !hideLabel && <p className="mb-2 text-sm font-bold">{label}</p>}

      <div role={multiple ? 'group' : 'radiogroup'} aria-label={label} className={clsx('flex gap-2', scroll ? 'noScrollbar -mx-4 overflow-x-auto px-4 py-0.5' : 'flex-wrap')}>
        {options.map((option) => (
          <motion.button
            {...hoverGrow}
            key={option.value}
            type="button"
            role={multiple ? undefined : 'radio'}
            aria-checked={multiple ? undefined : isChosen(option.value)}
            aria-pressed={multiple ? isChosen(option.value) : undefined}
            onClick={() => choose(option.value)}
            className={clsx(
              'flex h-10 shrink-0 items-center gap-1.5 rounded-full border px-4 text-sm font-semibold whitespace-nowrap cursor-pointer transition-colors',
              isChosen(option.value) ? 'border-secondary bg-secondary text-primary' : 'border-border bg-primary hover:border-lText/50'
            )}
          >
            {option.icon && <option.icon size={15} aria-hidden="true" />}
            {option.icon8 && <Icon8 name={option.icon8} size={18} />}
            {option.label}
          </motion.button>
        ))}
      </div>

      {error && (
        <p role="alert" className="mt-1.5 text-xs font-semibold text-red-500">
          {error}
        </p>
      )}
    </div>
  );
};

export default Chips;
