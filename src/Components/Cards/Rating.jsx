import { Star } from 'lucide-react';

const Rating = ({ value, count }) => {
  if (!value) return <span className="font-semibold text-accent">New</span>;

  return (
    <span className="inline-flex items-center gap-0.5 font-bold">
      <Star size={12} className="fill-highlight text-highlight" />
      {value.toFixed(1)}
      {count != null && <span className="font-normal text-lText">({count})</span>}
    </span>
  );
};

export default Rating;
