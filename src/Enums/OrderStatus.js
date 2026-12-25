export const OPEN_STATUSES = ['placed', 'accepted', 'ready', 'on_the_way'];

export const STATUS = {
  placed: { buyer: 'Waiting for the shop', seller: 'Needs confirming', tone: 'warn', icon8: 'receipt' },
  accepted: { buyer: 'Confirmed', seller: 'To hand over', tone: 'info', icon8: 'chef' },
  ready: { buyer: 'Ready for pickup', seller: 'Ready', tone: 'good', icon8: 'bag' },
  on_the_way: { buyer: 'On the way', seller: 'Out for delivery', tone: 'info', icon8: 'scooter' },
  completed: { buyer: 'Completed', seller: 'Completed', tone: 'good', icon8: 'done' },
  rejected: { buyer: 'Declined by the shop', seller: 'Declined', tone: 'bad', icon8: 'declined' },
  cancelled: { buyer: 'Cancelled', seller: 'Cancelled', tone: 'bad', icon8: 'declined' },
  expired: { buyer: 'Expired', seller: 'Expired', tone: 'bad', icon8: 'expired' },
};

// The path an order follows, shown as a timeline
export const STEPS = {
  pickup: [
    { status: 'placed', label: 'Order placed' },
    { status: 'accepted', label: 'Confirmed by the shop' },
    { status: 'ready', label: 'Ready for pickup' },
    { status: 'completed', label: 'Collected' },
  ],
  delivery: [
    { status: 'placed', label: 'Order placed' },
    { status: 'accepted', label: 'Confirmed by the shop' },
    { status: 'on_the_way', label: 'On the way' },
    { status: 'completed', label: 'Delivered' },
  ],
};
