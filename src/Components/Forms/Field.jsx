import clsx from 'clsx';
import { motion } from 'framer-motion';
import { Eye, EyeOff } from 'lucide-react';
import { useId, useState } from 'react';

// Label above, large touch friendly box below
const Field = ({ label, hint, error, prefix, suffix, multiline = false, type = 'text', className = '', ...props }) => {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const isPassword = type === 'password';
  const Tag = multiline ? 'textarea' : 'input';

  return (
    <div className={clsx('text-left', className)}>
      {label && (
        <label htmlFor={id} className="mb-1.5 block text-sm font-bold">
          {label}
        </label>
      )}

      {/* Gives a short shake when an error appears */}
      <motion.div
        animate={{ x: error ? [0, -6, 6, -3, 3, 0] : 0 }}
        transition={{ duration: 0.35 }}
        className={clsx('flex items-center gap-2.5 rounded-2xl border bg-field px-4 transition-[border-color,box-shadow] focus-within:ring-2 focus-within:ring-accent/40', error ? 'border-red-500' : 'border-border')}
      >
        {prefix && <span className="shrink-0 text-sm font-bold text-lText">{prefix}</span>}
        <Tag
          id={id}
          type={multiline ? undefined : isPassword && visible ? 'text' : type}
          rows={multiline ? 3 : undefined}
          aria-invalid={Boolean(error)}
          className={clsx('w-full min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-lText/70', multiline ? 'resize-none py-3' : 'h-12')}
          {...props}
        />
        {suffix && <span className="shrink-0 text-sm text-lText">{suffix}</span>}
        {isPassword && (
          <button type="button" onClick={() => setVisible((current) => !current)} aria-label={visible ? 'Hide password' : 'Show password'} className="shrink-0 text-lText cursor-pointer hover:text-secondary">
            {visible ? <Eye size={18} /> : <EyeOff size={18} />}
          </button>
        )}
      </motion.div>

      {error ? (
        <p role="alert" className="mt-1.5 text-xs font-semibold text-red-500">
          {error}
        </p>
      ) : (
        hint && <p className="mt-1.5 text-xs text-lText">{hint}</p>
      )}
    </div>
  );
};

export default Field;
