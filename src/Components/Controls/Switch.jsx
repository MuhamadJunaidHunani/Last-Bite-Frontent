import clsx from 'clsx';
import { motion } from 'framer-motion';
import { spring } from '../../Utils/Motion';

const Switch = ({ checked, onChange, label, description, disabled = false }) => {
  return (
    <button type="button" role="switch" aria-checked={checked} disabled={disabled} onClick={() => onChange(!checked)} className="flex w-full items-center justify-between gap-4 text-left cursor-pointer disabled:cursor-not-allowed disabled:opacity-60">
      <span className="min-w-0">
        <span className="block text-sm font-bold">{label}</span>
        {description && <span className="block text-xs text-lText">{description}</span>}
      </span>
      <span className={clsx('relative h-7 w-12 shrink-0 rounded-full transition-colors', checked ? 'bg-accent' : 'bg-lText/30')}>
        <motion.span layout transition={spring} className={clsx('absolute top-1 h-5 w-5 rounded-full bg-white shadow', checked ? 'right-1' : 'left-1')} />
      </span>
    </button>
  );
};

export default Switch;
