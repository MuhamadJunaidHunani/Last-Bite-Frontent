import { STATUS } from '../../Enums/OrderStatus';
import Badge from './Badge';

const StatusBadge = ({ status, role = 'buyer', fulfillment }) => {
  const info = STATUS[status];
  const label = status === 'completed' && fulfillment === 'delivery' ? 'Delivered' : info[role];

  return (
    <Badge tone={info.tone}>
      <span aria-hidden="true">{info.emoji}</span> {label}
    </Badge>
  );
};

export default StatusBadge;
