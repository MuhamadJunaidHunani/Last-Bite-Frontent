import { STATUS } from '../../Enums/OrderStatus';
import Badge from './Badge';
import Icon8 from './Icon8';

const StatusBadge = ({ status, role = 'buyer', fulfillment }) => {
  const info = STATUS[status];
  const label = status === 'completed' && fulfillment === 'delivery' ? 'Delivered' : info[role];

  return (
    <Badge tone={info.tone}>
      <Icon8 name={info.icon8} size={14} /> {label}
    </Badge>
  );
};

export default StatusBadge;
