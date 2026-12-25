import clsx from 'clsx';
import { motion } from 'framer-motion';
import { spring } from '../../Utils/Motion';
import Icon8 from './Icon8';

const EmptyState = ({ icon8, title, text, action, className = '' }) => (
  <div className={clsx('flex flex-col items-center px-6 py-12 text-center', className)}>
    <motion.span initial={{ scale: 0.5, rotate: -12 }} animate={{ scale: 1, rotate: 0 }} transition={spring} aria-hidden="true" className="flex h-24 w-24 items-center justify-center rounded-full bg-card">
      <Icon8 name={icon8} size={52} />
    </motion.span>
    <h2 className="mt-5 text-lg font-extrabold">{title}</h2>
    {text && <p className="mt-1 max-w-xs text-sm text-lText">{text}</p>}
    {action && <div className="mt-5 flex w-full max-w-xs flex-col gap-2">{action}</div>}
  </div>
);

export default EmptyState;
