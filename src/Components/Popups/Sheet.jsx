import clsx from 'clsx';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

const sizes = { small: 'sm:max-w-sm', medium: 'sm:max-w-md', large: 'sm:max-w-2xl' };

// Slides up from the bottom on phones, a centred dialog on larger screens
const Sheet = ({ open, onClose, title, subtitle, footer, size = 'medium', children }) => {
  const panel = useRef(null);
  const close = useRef(onClose);
  const wide = window.matchMedia('(min-width: 640px)').matches;

  useEffect(() => {
    close.current = onClose;
  });

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    if (!panel.current?.contains(document.activeElement)) panel.current?.focus();

    const onKey = (event) => event.key === 'Escape' && close.current();
    window.addEventListener('keydown', onKey);

    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener('keydown', onKey);
      previous?.focus?.();
    };
  }, [open]);

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
          <motion.div className="absolute inset-0 bg-black/50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />

          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            tabIndex={-1}
            initial={wide ? { opacity: 0, scale: 0.95, y: 16 } : { y: '100%' }}
            animate={wide ? { opacity: 1, scale: 1, y: 0 } : { y: 0 }}
            exit={wide ? { opacity: 0, scale: 0.95, y: 16 } : { y: '100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 36 }}
            className={clsx('relative flex max-h-[92dvh] w-full flex-col rounded-t-3xl bg-background shadow-2xl outline-none sm:rounded-3xl', sizes[size])}
          >
            <span className="mx-auto mt-2 h-1.5 w-10 shrink-0 rounded-full bg-border sm:hidden" />
            <header className="flex items-start justify-between gap-3 px-5 pt-3 pb-3 sm:pt-5">
              <div>
                <h2 className="text-lg font-extrabold">{title}</h2>
                {subtitle && <p className="text-sm text-lText">{subtitle}</p>}
              </div>
              <button type="button" onClick={onClose} aria-label="Close" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-card cursor-pointer">
                <X size={18} />
              </button>
            </header>

            <div className="overflow-y-auto overscroll-contain px-5 pb-5">{children}</div>
            {footer && <footer className="border-t border-border p-4">{footer}</footer>}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
};

export default Sheet;
