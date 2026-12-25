import clsx from 'clsx';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { useEffect } from 'react';
import { stepVariants } from '../../Utils/Motion';
import Button from '../Controls/Button';
import IconButton from '../Controls/IconButton';

// A form split into small screens, with progress and a button fixed at the bottom
const Wizard = ({ step, total, direction, title, subtitle, onBack, onSubmit, nextLabel = 'Continue', busy = false, footer, children }) => {
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [step]);

  const submit = (event) => {
    event.preventDefault();
    onSubmit();
  };

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex items-center gap-3 pt-4 pb-3">
        <IconButton label="Back" onClick={onBack}>
          <ArrowLeft size={20} />
        </IconButton>
        <div className="flex flex-1 gap-1.5" role="progressbar" aria-valuemin={1} aria-valuemax={total} aria-valuenow={step + 1} aria-label="Progress">
          {Array.from({ length: total }, (_, index) => (
            <span key={index} className="h-1.5 flex-1 overflow-hidden rounded-full bg-border">
              <motion.span className="block h-full rounded-full bg-accent" initial={false} animate={{ width: index <= step ? '100%' : '0%' }} />
            </span>
          ))}
        </div>
        <span className="text-xs font-bold text-lText">
          {step + 1}/{total}
        </span>
      </div>

      <form noValidate onSubmit={submit} className="flex flex-1 flex-col">
        <AnimatePresence mode="wait" initial={false} custom={direction}>
          <motion.div key={step} custom={direction} variants={stepVariants} initial="hidden" animate="visible" exit="exit" className="flex-1 pt-3 pb-6">
            <h1 className="text-2xl leading-tight font-extrabold">{title}</h1>
            {subtitle && <p className="mt-1 text-sm text-lText">{subtitle}</p>}
            <div className={clsx('mt-5 space-y-5')}>{children}</div>
          </motion.div>
        </AnimatePresence>

        <div className="sticky bottom-0 z-10 -mx-4 space-y-2 bg-background/95 px-4 pt-2 pb-4 backdrop-blur">
          <Button type="submit" label={nextLabel} loading={busy} />
          {footer}
        </div>
      </form>
    </div>
  );
};

export default Wizard;
