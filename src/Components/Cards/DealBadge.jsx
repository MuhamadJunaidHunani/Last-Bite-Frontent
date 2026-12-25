import Badge from './Badge';

const DealBadge = ({ listing, className = '' }) => {
  if (listing.mode === 'donate') return <Badge tone="free" className={className}>FREE</Badge>;
  if (listing.discount > 0) return <Badge tone="deal" className={className}>{listing.discount}% OFF</Badge>;
  return null;
};

export default DealBadge;
