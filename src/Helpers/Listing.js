// What state a shop's own post is in
export const listingState = (listing, now) => {
  if (listing.status === 'closed') return 'closed';
  if (new Date(listing.availableUntil) <= now) return 'ended';
  if (listing.remaining === 0) return 'soldout';
  return 'live';
};
