import clsx from 'clsx';
import { motion } from 'framer-motion';
import { ArrowDownUp, Search, SlidersHorizontal, X } from 'lucide-react';
import { useCallback, useState } from 'react';
import { useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { getListings } from '../../Apis/Listing';
import EmptyState from '../../Components/Cards/EmptyState';
import FoodRow from '../../Components/Cards/FoodRow';
import Button from '../../Components/Controls/Button';
import IconButton from '../../Components/Controls/IconButton';
import ScreenHeader from '../../Components/Layout/ScreenHeader';
import { RowSkeletons } from '../../Components/Loaders/Skeleton';
import FilterSheet from '../../Components/Popups/FilterSheet';
import { CATEGORIES } from '../../Enums/Categories';
import { countFilters, parseFilters, SORTS, toQuery } from '../../Helpers/Filters';
import useDebounced from '../../Helpers/UseDebounced';
import useLiveData from '../../Helpers/UseLiveData';
import { itemVariants, listVariants } from '../../Utils/Motion';

const toggles = [
  { key: 'mode', value: 'donate', label: '🤲 Free' },
  { key: 'delivery', value: 'true', label: '🛵 Delivery' },
  { key: 'endsWithin', value: '60', label: '⏰ Ends in 1h' },
  { key: 'maxPrice', value: '300', label: '💸 Under Rs 300' },
  { key: 'minDiscount', value: '50', label: '🔥 50% off' },
  { key: 'diet', value: 'halal', label: '☪️ Halal' },
  { key: 'diet', value: 'vegetarian', label: '🥗 Vegetarian' },
];

const Chip = ({ active, onClick, children }) => (
  <motion.button
    type="button"
    whileTap={{ scale: 0.94 }}
    aria-pressed={active}
    onClick={onClick}
    className={clsx('flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-xs font-bold whitespace-nowrap cursor-pointer', active ? 'border-secondary bg-secondary text-primary' : 'border-border bg-primary')}
  >
    {children}
    {active && <X size={13} />}
  </motion.button>
);

const Browse = () => {
  const user = useSelector((state) => state.user.user);
  const [searchParams, setSearchParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const filters = parseFilters(searchParams);
  const q = searchParams.get('q') ?? '';

  // Waits for typing to stop before asking the server
  const query = useDebounced(toQuery(filters, q).toString(), 300);
  const fetcher = useCallback(() => getListings(Object.fromEntries(new URLSearchParams(query))), [query]);
  const { data, loading } = useLiveData(fetcher, 30000, `browse:${user._id}:${query}`);

  const update = (nextFilters, nextQ = q) => setSearchParams(toQuery(nextFilters, nextQ), { replace: true });
  const isOn = ({ key, value }) => (Array.isArray(filters[key]) ? filters[key].includes(value) : filters[key] === value);
  const toggle = ({ key, value }) => {
    const current = filters[key];
    const next = Array.isArray(current) ? (current.includes(value) ? current.filter((item) => item !== value) : [...current, value]) : current === value ? '' : value;
    update({ ...filters, [key]: next });
  };

  const applied = countFilters(filters);
  const sortLabel = SORTS.find((sort) => sort.value === (filters.sort || 'recommended'))?.label;

  return (
    <div>
      <ScreenHeader title="Find food" className="max-w-5xl">
        <IconButton label="Filters" count={applied} onClick={() => setFiltersOpen(true)}>
          <SlidersHorizontal size={19} />
        </IconButton>
      </ScreenHeader>

      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="softShadow flex h-13 items-center gap-3 rounded-2xl bg-primary px-4 focus-within:ring-2 focus-within:ring-accent/40">
          <Search size={19} className="shrink-0 text-lText" />
          <input
            type="search"
            maxLength={60}
            aria-label="Search food or shops"
            placeholder="Search biryani, bread, milk, shops..."
            autoFocus={searchParams.has('focus')}
            value={q}
            onChange={(event) => update(filters, event.target.value)}
            className="w-full min-w-0 bg-transparent text-sm outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          {q && (
            <button type="button" aria-label="Clear search" onClick={() => update(filters, '')} className="cursor-pointer text-lText">
              <X size={17} />
            </button>
          )}
        </div>

        <div className="noScrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 py-0.5 sm:-mx-6 sm:px-6">
          {toggles.map((item) => (
            <Chip key={item.label} active={isOn(item)} onClick={() => toggle(item)}>
              {item.label}
            </Chip>
          ))}
        </div>
        <div className="noScrollbar -mx-4 mt-2 flex gap-2 overflow-x-auto px-4 py-0.5 sm:-mx-6 sm:px-6">
          {CATEGORIES.map((item) => (
            <Chip key={item.value} active={filters.category.includes(item.value)} onClick={() => toggle({ key: 'category', value: item.value })}>
              <span aria-hidden="true">{item.emoji}</span> {item.label}
            </Chip>
          ))}
        </div>

        <div className="my-3 flex items-center justify-between text-sm">
          <p className="font-bold" aria-live="polite">
            {data ? `${data.length} result${data.length === 1 ? '' : 's'}` : 'Searching...'}
          </p>
          <button type="button" onClick={() => setFiltersOpen(true)} className="flex items-center gap-1 text-xs font-bold text-accent cursor-pointer">
            <ArrowDownUp size={13} /> {sortLabel}
          </button>
        </div>

        {!data && <RowSkeletons />}

        {data?.length === 0 && (
          <EmptyState
            emoji="🔍"
            title="Nothing matches"
            text="Try another word, or remove a filter or two."
            action={(applied > 0 || q) && <Button size="medium" label="Clear all" action={() => setSearchParams({}, { replace: true })} />}
          />
        )}

        <motion.div variants={listVariants} initial="hidden" animate="visible" className={clsx('grid grid-cols-1 gap-3 transition-opacity md:grid-cols-2', loading && 'opacity-60')}>
          {data?.map((item) => (
            <motion.div key={item._id} variants={itemVariants}>
              <FoodRow listing={item} />
            </motion.div>
          ))}
        </motion.div>
      </div>

      <FilterSheet open={filtersOpen} onClose={() => setFiltersOpen(false)} filters={filters} q={q} onApply={(next) => update(next)} />
    </div>
  );
};

export default Browse;
