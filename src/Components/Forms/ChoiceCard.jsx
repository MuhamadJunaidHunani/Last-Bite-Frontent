import clsx from 'clsx';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { hoverGrow, spring } from '../../Utils/Motion';
import Icon8 from '../Cards/Icon8';

// A big tappable card with a picture and a few words
const ChoiceCard = ({ selected, onClick, icon8, title, description, multiple = false, className = '' }) => {
  return (
    <motion.button
      {...hoverGrow}
      type="button"
      role={multiple ? 'checkbox' : 'radio'}
      aria-checked={selected}
      aria-label={title}
      onClick={onClick}
      className={clsx('relative flex flex-col items-start rounded-2xl border-2 bg-primary p-3.5 text-left cursor-pointer transition-colors', selected ? 'border-accent' : 'border-transparent card', className)}
    >
      <motion.span animate={{ scale: selected ? [1, 1.25, 1] : 1 }} transition={{ duration: 0.3 }} aria-hidden="true" className="leading-none">
        <Icon8 name={icon8} size={34} />
      </motion.span>
      <span className="mt-2 text-sm leading-tight font-bold">{title}</span>
      {description && <span className="mt-0.5 text-xs leading-snug text-lText">{description}</span>}
      {selected && (
        <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={spring} className="absolute top-2 right-2 flex h-5 w-5 items-center justify-center rounded-full bg-accent text-primary">
          <Check size={13} strokeWidth={3} />
        </motion.span>
      )}
    </motion.button>
  );
};

export default ChoiceCard;
