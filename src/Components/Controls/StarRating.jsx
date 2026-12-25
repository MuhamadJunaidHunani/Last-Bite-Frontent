import clsx from 'clsx';
import { motion } from 'framer-motion';
import { Star } from 'lucide-react';

const StarRating = ({ value, onChange, size = 30 }) => {
  return (
    <div role="radiogroup" aria-label="Rating" className="flex justify-center gap-1">
      {[1, 2, 3, 4, 5].map((stars) => (
        <motion.button key={stars} type="button" role="radio" aria-checked={value === stars} aria-label={`${stars} star${stars > 1 ? 's' : ''}`} onClick={() => onChange(stars)} whileHover={{ scale: 1.15 }} whileTap={{ scale: 0.85 }} className="cursor-pointer p-0.5">
          <Star size={size} className={clsx(stars <= value ? 'fill-highlight text-highlight' : 'text-lText/40')} />
        </motion.button>
      ))}
    </div>
  );
};

export default StarRating;
