import clsx from 'clsx';

export const Block = ({ className }) => <div className={clsx('skeleton rounded-2xl', className)} />;

export const CardSkeletons = ({ count = 4, className = 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4' }) => (
  <div className={clsx('grid gap-3', className)} aria-busy="true" aria-label="Loading">
    {Array.from({ length: count }, (_, index) => (
      <div key={index}>
        <Block className="aspect-[4/3] w-full" />
        <Block className="mt-2 h-4 w-4/5" />
        <Block className="mt-1.5 h-3 w-1/2" />
      </div>
    ))}
  </div>
);

export const RowSkeletons = ({ count = 4 }) => (
  <div className="space-y-3" aria-busy="true" aria-label="Loading">
    {Array.from({ length: count }, (_, index) => (
      <Block key={index} className="h-28 w-full" />
    ))}
  </div>
);
