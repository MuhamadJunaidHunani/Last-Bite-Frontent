import clsx from 'clsx';
import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const MotionLink = motion.create(Link);

// One line of a settings list
const MenuRow = ({ icon: Icon, label, detail, to, onClick, danger = false, trailing }) => {
  const content = (
    <>
      <span className={clsx('flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl', danger ? 'bg-red-500/10 text-red-500' : 'bg-card')}>
        <Icon size={19} />
      </span>
      <span className="min-w-0 flex-1">
        <span className={clsx('block text-sm font-extrabold', danger && 'text-red-500')}>{label}</span>
        {detail && <span className="block truncate text-xs text-lText">{detail}</span>}
      </span>
      {trailing ?? (!danger && <ChevronRight size={18} className="text-lText" />)}
    </>
  );
  const className = 'flex w-full items-center gap-3 p-3 text-left cursor-pointer';

  if (to) {
    return (
      <MotionLink to={to} whileTap={{ scale: 0.98 }} className={className}>
        {content}
      </MotionLink>
    );
  }

  // A row holding its own control is not a button
  if (trailing) return <div className="flex w-full items-center gap-3 p-3">{content}</div>;

  return (
    <motion.button type="button" whileTap={{ scale: 0.98 }} onClick={onClick} className={className}>
      {content}
    </motion.button>
  );
};

export default MenuRow;
