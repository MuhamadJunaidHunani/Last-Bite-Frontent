import clsx from 'clsx';
import { motion } from 'framer-motion';
import { spring } from '../../Utils/Motion';

// Square button with one icon. `count` shows a small badge.
const IconButton = ({ label, onClick, count = 0, className = '', children, ...props }) => {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-label={label}
      whileHover={{ scale: 1.06 }}
      whileTap={{ scale: 0.92 }}
      transition={spring}
      className={clsx('softShadow relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary cursor-pointer', className)}
      {...props}
    >
      {children}
      {count > 0 && (
        <motion.span key={count} initial={{ scale: 0.4 }} animate={{ scale: 1 }} transition={spring} className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-highlight px-1 text-[11px] font-bold text-[#1b1d17]">
          {count > 9 ? '9+' : count}
        </motion.span>
      )}
    </motion.button>
  );
};

export default IconButton;
