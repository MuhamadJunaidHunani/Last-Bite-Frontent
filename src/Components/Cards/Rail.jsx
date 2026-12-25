import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

// A titled row that scrolls sideways
const Rail = ({ title, subtitle, to, children }) => (
  <section className="mt-7">
    <div className="flex items-end justify-between gap-3">
      <div>
        <h2 className="text-lg font-extrabold">{title}</h2>
        {subtitle && <p className="text-xs text-lText">{subtitle}</p>}
      </div>
      {to && (
        <Link to={to} className="flex shrink-0 items-center text-sm font-bold text-accent hover:underline">
          See all <ChevronRight size={16} />
        </Link>
      )}
    </div>
    <div className="noScrollbar -mx-4 mt-3 flex snap-x gap-3 overflow-x-auto px-4 pt-1 pb-4 sm:-mx-6 sm:px-6">{children}</div>
  </section>
);

export default Rail;
