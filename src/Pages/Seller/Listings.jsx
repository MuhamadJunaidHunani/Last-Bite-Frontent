import { motion } from 'framer-motion';
import { useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { getMyListings } from '../../Apis/Listing';
import EmptyState from '../../Components/Cards/EmptyState';
import ListingCard from '../../Components/Cards/ListingCard';
import Button from '../../Components/Controls/Button';
import Segmented from '../../Components/Controls/Segmented';
import ScreenHeader from '../../Components/Layout/ScreenHeader';
import { RowSkeletons } from '../../Components/Loaders/Skeleton';
import EndListingSheet from '../../Components/Popups/EndListingSheet';
import { listingState } from '../../Helpers/Listing';
import useLiveData from '../../Helpers/UseLiveData';
import useNow from '../../Helpers/UseNow';
import { itemVariants, listVariants } from '../../Utils/Motion';

const Listings = () => {
  const user = useSelector((state) => state.user.user);
  const navigate = useNavigate();
  const now = useNow(30000);
  const { data: listings, reload } = useLiveData(getMyListings, 20000, `mine:${user._id}`);
  const [tab, setTab] = useState('live');
  const [ending, setEnding] = useState(null);

  const live = (listings ?? []).filter((listing) => listingState(listing, now) === 'live');
  const past = (listings ?? []).filter((listing) => listingState(listing, now) !== 'live');
  const shown = tab === 'live' ? live : past;

  return (
    <div className="pb-4">
      <ScreenHeader title="My food" back={false} className="max-w-4xl" />
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <Segmented label="Which posts" value={tab} onChange={setTab} options={[{ value: 'live', label: 'Live now', count: live.length }, { value: 'past', label: 'Past' }]} />

        <div className="mt-4">
          {!listings && <RowSkeletons count={3} />}
          {listings && shown.length === 0 && (
            <EmptyState
              icon8={tab === 'live' ? 'restaurant' : 'box'}
              title={tab === 'live' ? 'Nothing is live' : 'No past posts yet'}
              text={tab === 'live' ? 'Post what is left over and nearby buyers will see it.' : 'Ended and sold out posts appear here, ready to post again.'}
              action={tab === 'live' && <Button size="medium" label="Share food" action={() => navigate('/seller/new')} />}
            />
          )}
          <motion.div key={tab} variants={listVariants} initial="hidden" animate="visible" className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {shown.map((listing) => (
              <motion.div key={listing._id} variants={itemVariants}>
                <ListingCard listing={listing} now={now} onEnd={setEnding} />
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
      <EndListingSheet listing={ending} onClose={() => setEnding(null)} onEnded={reload} />
    </div>
  );
};

export default Listings;
