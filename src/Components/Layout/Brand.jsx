import clsx from 'clsx';
import { Leaf } from 'lucide-react';

const Brand = ({ className = '', small = false }) => (
  <span className={clsx('flex items-center gap-2', className)}>
    <span className={clsx('flex items-center justify-center rounded-xl bg-brand text-white', small ? 'h-8 w-8' : 'h-10 w-10')}>
      <Leaf size={small ? 17 : 21} />
    </span>
    <span className={clsx('font-extrabold tracking-tight', small ? 'text-base' : 'text-xl')}>Last Bite</span>
  </span>
);

export default Brand;
