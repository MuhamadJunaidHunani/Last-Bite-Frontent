import { useEffect, useState } from 'react';
import { useOutletContext, useSearchParams } from 'react-router-dom';
import EmptyState from '../../Components/Cards/EmptyState';
import SellerOrderCard from '../../Components/Cards/SellerOrderCard';
import Segmented from '../../Components/Controls/Segmented';
import ScreenHeader from '../../Components/Layout/ScreenHeader';
import { RowSkeletons } from '../../Components/Loaders/Skeleton';

const tabOf = (order) => {
  if (order.status === 'placed') return 'new';
  return ['accepted', 'ready', 'on_the_way'].includes(order.status) ? 'progress' : 'done';
};

const empty = {
  new: { icon8: 'bell', title: 'No new orders', text: 'Orders that need your answer show up here.' },
  progress: { icon8: 'bag', title: 'Nothing to hand over', text: 'Confirmed orders wait here until the customer has the food.' },
  done: { icon8: 'history', title: 'No finished orders yet', text: 'Completed and cancelled orders are kept here.' },
};

const SellerOrders = () => {
  const { orders, reloadOrders } = useOutletContext();
  const [searchParams] = useSearchParams();
  const openId = searchParams.get('open');
  const [choice, setChoice] = useState({ open: null, tab: null });

  const count = (tab) => (orders ?? []).filter((order) => tabOf(order) === tab).length;
  const opened = orders?.find((order) => order._id === openId);
  // Show the tab of the order that was tapped in a notification, until another tab is chosen
  const automatic = opened ? tabOf(opened) : count('new') ? 'new' : 'progress';
  const tab = choice.open === openId && choice.tab ? choice.tab : automatic;
  const shown = (orders ?? []).filter((order) => tabOf(order) === tab);
  const loaded = Boolean(orders);

  useEffect(() => {
    if (openId && loaded) document.getElementById(`order-${openId}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, [openId, loaded]);

  return (
    <div className="pb-4">
      <ScreenHeader title="Orders" back={false} />
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <Segmented
          label="Which orders"
          value={tab}
          onChange={(next) => setChoice({ open: openId, tab: next })}
          options={[
            { value: 'new', label: 'New', count: count('new') },
            { value: 'progress', label: 'Active', count: count('progress') },
            { value: 'done', label: 'Done' },
          ]}
        />
        <div className="mt-4 space-y-3">
          {!orders && <RowSkeletons count={3} />}
          {orders && shown.length === 0 && <EmptyState {...empty[tab]} />}
          {shown.map((order) => (
            <SellerOrderCard key={order._id} order={order} onChanged={reloadOrders} highlighted={order._id === openId} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default SellerOrders;
