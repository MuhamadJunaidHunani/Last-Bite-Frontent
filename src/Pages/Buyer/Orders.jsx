import { motion } from 'framer-motion';
import { useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { getOrders } from '../../Apis/Order';
import EmptyState from '../../Components/Cards/EmptyState';
import OrderCard from '../../Components/Cards/OrderCard';
import Button from '../../Components/Controls/Button';
import Segmented from '../../Components/Controls/Segmented';
import ScreenHeader from '../../Components/Layout/ScreenHeader';
import { RowSkeletons } from '../../Components/Loaders/Skeleton';
import { OPEN_STATUSES } from '../../Enums/OrderStatus';
import useLiveData from '../../Helpers/UseLiveData';
import { itemVariants, listVariants } from '../../Utils/Motion';

const Orders = () => {
  const user = useSelector((state) => state.user.user);
  const navigate = useNavigate();
  const { data: orders } = useLiveData(getOrders, 10000, `orders:${user._id}`);
  const [tab, setTab] = useState('active');

  const active = (orders ?? []).filter((order) => OPEN_STATUSES.includes(order.status));
  const past = (orders ?? []).filter((order) => !OPEN_STATUSES.includes(order.status));
  const shown = tab === 'active' ? active : past;

  return (
    <div className="pb-4">
      <ScreenHeader title="My orders" back={false} />
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <Segmented label="Which orders" value={tab} onChange={setTab} options={[{ value: 'active', label: 'Active', count: active.length }, { value: 'past', label: 'Past' }]} />

        <div className="mt-4">
          {!orders && <RowSkeletons count={3} />}
          {orders && shown.length === 0 && (
            <EmptyState
              icon8={tab === 'active' ? 'receipt' : 'history'}
              title={tab === 'active' ? 'No active orders' : 'No past orders yet'}
              text={tab === 'active' ? 'Reserve something and you will see it here with its pickup code.' : 'Food you have rescued will be listed here.'}
              action={<Button size="medium" label="Find food" action={() => navigate('/browse')} />}
            />
          )}
          <motion.div key={tab} variants={listVariants} initial="hidden" animate="visible" className="space-y-3">
            {shown.map((order) => (
              <motion.div key={order._id} variants={itemVariants}>
                <OrderCard order={order} />
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Orders;
