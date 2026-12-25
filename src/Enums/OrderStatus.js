export const OPEN_STATUSES = ['placed', 'accepted', 'ready', 'on_the_way'];

export const STATUS = {
  placed: { buyer: 'Waiting for the shop', seller: 'Needs confirming', tone: 'warn', emoji: '🧾' },
  accepted: { buyer: 'Confirmed', seller: 'To hand over', tone: 'info', emoji: '👨‍🍳' },
  ready: { buyer: 'Ready for pickup', seller: 'Ready', tone: 'good', emoji: '🛍️' },
  on_the_way: { buyer: 'On the way', seller: 'Out for delivery', tone: 'info', emoji: '🛵' },
  completed: { buyer: 'Completed', seller: 'Completed', tone: 'good', emoji: '🎉' },
  rejected: { buyer: 'Declined by the shop', seller: 'Declined', tone: 'bad', emoji: '🙏' },
  cancelled: { buyer: 'Cancelled', seller: 'Cancelled', tone: 'bad', emoji: '✖️' },
  expired: { buyer: 'Expired', seller: 'Expired', tone: 'bad', emoji: '⌛' },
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
