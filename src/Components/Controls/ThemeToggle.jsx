import clsx from 'clsx';
import { AnimatePresence, motion } from 'framer-motion';
import { Moon, Sun } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { setTheme } from '../../Redux/Slices/ThemeSlice';
import { spring } from '../../Utils/Motion';

const ThemeToggle = ({ className = '' }) => {
  const mode = useSelector((state) => state.theme.mode);
  const dispatch = useDispatch();
  const next = mode === 'dark' ? 'light' : 'dark';

  const toggleTheme = () => {
    localStorage.setItem('THEME', next);
    dispatch(setTheme(next));
  };

  return (
    <motion.button
      type="button"
      onClick={toggleTheme}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.9 }}
      transition={spring}
      aria-label={`Switch to ${next} mode`}
      data-tooltip-id="app-tooltip"
      data-tooltip-content={`Switch to ${next} mode`}
      className={clsx('flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-primary cursor-pointer transition-colors hover:border-lText/50', className)}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={mode} initial={{ opacity: 0, rotate: -90, scale: 0.6 }} animate={{ opacity: 1, rotate: 0, scale: 1 }} exit={{ opacity: 0, rotate: 90, scale: 0.6 }} transition={{ duration: 0.14 }}>
          {mode === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
};

export default ThemeToggle;
