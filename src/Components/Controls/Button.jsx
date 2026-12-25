import clsx from 'clsx';
import { motion } from 'framer-motion';
import { LoaderCircle } from 'lucide-react';
import { hoverGrow } from '../../Utils/Motion';

const variants = {
  solid: 'buttonSolid text-primary',
  outline: 'border border-border bg-primary text-secondary hover:border-lText/50',
  soft: 'bg-card text-secondary hover:brightness-95 dark:hover:brightness-110',
  danger: 'bg-red-500/10 text-red-600 hover:bg-red-500/15 dark:text-red-400',
};

const sizes = {
  small: 'h-9 rounded-xl px-3.5 text-sm',
  medium: 'h-11 rounded-xl px-5 text-sm',
  large: 'h-13 w-full rounded-2xl px-6 text-base',
};

const Button = ({ label, icon = null, variant = 'solid', size = 'large', type = 'button', action, loading = false, disabled = false, className = '', ...props }) => {
  const inactive = loading || disabled;

  return (
    <motion.button
      {...(inactive ? {} : hoverGrow)}
      type={type}
      onClick={action}
      disabled={inactive}
      // No CSS transform transitions here: they would fight the animation
      className={clsx('flex items-center justify-center gap-2 font-bold cursor-pointer transition-[filter,border-color,background-color] disabled:cursor-not-allowed disabled:opacity-60', variants[variant], sizes[size], className)}
      {...props}
    >
      {loading ? <LoaderCircle size={18} className="animate-spin" /> : icon}
      {label}
    </motion.button>
  );
};

export default Button;
