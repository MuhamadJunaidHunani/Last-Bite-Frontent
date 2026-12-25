import clsx from 'clsx';
import { useState } from 'react';
import useOpenSession from '../../Helpers/UseOpenSession';
import Button from '../Controls/Button';
import Sheet from './Sheet';

// The customer reads out their 4 digits to prove the food reached the right person
const CodeForm = ({ open, onClose, onConfirm, loading, customer }) => {
  const [code, setCode] = useState('');

  const submit = (event) => {
    event.preventDefault();
    if (code.length === 4) onConfirm(code);
  };

  return (
    <Sheet open={open} onClose={onClose} title="Hand over" subtitle={`Ask ${customer} for their 4 digit code`} size="small">
      <form onSubmit={submit} className="space-y-5">
        <label className="relative flex cursor-text justify-center gap-3">
          {[0, 1, 2, 3].map((index) => (
            <span key={index} className={clsx('flex h-16 w-14 items-center justify-center rounded-2xl border-2 bg-field text-3xl font-extrabold', index === code.length ? 'border-accent' : 'border-border')}>
              {code[index] ?? ''}
            </span>
          ))}
          <input aria-label="Pickup code" inputMode="numeric" autoComplete="off" autoFocus value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 4))} className="absolute inset-0 w-full opacity-0" />
        </label>
        <Button type="submit" label="Confirm handover" loading={loading} disabled={code.length !== 4} />
      </form>
    </Sheet>
  );
};

const CodeSheet = (props) => {
  const session = useOpenSession(props.open);
  return <CodeForm key={session} {...props} />;
};

export default CodeSheet;
