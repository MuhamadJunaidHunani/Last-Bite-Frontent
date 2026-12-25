import clsx from 'clsx';
import { motion } from 'framer-motion';
import { useEffect } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import EmptyState from '../Components/Cards/EmptyState';
import ScreenHeader from '../Components/Layout/ScreenHeader';
import { RowSkeletons } from '../Components/Loaders/Skeleton';
import { relativeTime } from '../Helpers/Format';
import useNow from '../Helpers/UseNow';
import { itemVariants, listVariants } from '../Utils/Motion';

// Order numbers such as LB-4F2A9 are not split over two lines
const keepTogether = (text) =>
  text.split(/(LB-[A-Z0-9]+)/).map((part, index) =>
    index % 2 ? (
      <span key={index} className="whitespace-nowrap">
        {part}
      </span>
    ) : (
      part
    )
  );

// Used by buyers and sellers
const Notifications = () => {
  const { items, unread, markRead } = useOutletContext();
  const now = useNow(60000);

  // Marked as read after a moment, so new ones can be noticed first
  useEffect(() => {
    if (!unread) return;
    const timer = setTimeout(markRead, 2500);
    return () => clearTimeout(timer);
  }, [unread, markRead]);

  return (
    <div className="pb-4">
      <ScreenHeader title="Notifications" />
      <div className="mx-auto max-w-2xl px-4 sm:px-6">
        {!items && <RowSkeletons count={3} />}
        {items?.length === 0 && <EmptyState emoji="🔔" title="Nothing new" text="Order updates will appear here." />}

        <motion.ul variants={listVariants} initial="hidden" animate="visible" className="space-y-2">
          {items?.map((item) => (
            <motion.li key={item._id} variants={itemVariants}>
              <Link to={item.link || '#'} className={clsx('softShadow flex gap-3 rounded-3xl p-4', item.read ? 'bg-primary' : 'bg-card')}>
                <span className={clsx('mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full', item.read ? 'bg-border' : 'bg-highlight')} />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-extrabold">{item.title}</span>
                  <span className="block text-sm text-lText">{keepTogether(item.body)}</span>
                  <span className="mt-0.5 block text-[11px] text-lText">{relativeTime(item.createdAt, now)}</span>
                </span>
              </Link>
            </motion.li>
          ))}
        </motion.ul>
      </div>
    </div>
  );
};

export default Notifications;
