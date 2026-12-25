import clsx from 'clsx';

const tones = {
  good: 'bg-emerald-600/12 text-emerald-700 dark:text-emerald-300',
  warn: 'bg-amber-500/18 text-amber-800 dark:text-amber-300',
  info: 'bg-sky-600/12 text-sky-700 dark:text-sky-300',
  bad: 'bg-red-500/12 text-red-600 dark:text-red-400',
  plain: 'bg-card text-secondary',
  dark: 'bg-secondary text-primary',
  free: 'bg-emerald-600 text-white',
  deal: 'bg-highlight text-[#1b1d17]',
};

const Badge = ({ tone = 'plain', className = '', children }) => <span className={clsx('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-extrabold whitespace-nowrap', tones[tone], className)}>{children}</span>;

export default Badge;
