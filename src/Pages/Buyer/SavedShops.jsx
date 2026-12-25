import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { getFavorites } from '../../Apis/Shop';
import EmptyState from '../../Components/Cards/EmptyState';
import ShopCard from '../../Components/Cards/ShopCard';
import Button from '../../Components/Controls/Button';
import ScreenHeader from '../../Components/Layout/ScreenHeader';
import { CardSkeletons } from '../../Components/Loaders/Skeleton';
import useLiveData from '../../Helpers/UseLiveData';

const SavedShops = () => {
  const user = useSelector((state) => state.user.user);
  const navigate = useNavigate();
  const { data: shops } = useLiveData(getFavorites, 30000, `saved:${user._id}`);

  return (
    <div className="pb-4">
      <ScreenHeader title="Saved shops" fallback="/profile" />
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        {!shops && <CardSkeletons count={4} className="grid-cols-2" />}
        {shops?.length === 0 && <EmptyState icon8="heart" title="No saved shops yet" text="Tap the heart on a shop to keep it here." action={<Button size="medium" label="Explore shops" action={() => navigate('/explore')} />} />}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {shops?.map((shop) => (
            <ShopCard key={shop._id} shop={shop} distanceKm={shop.distanceKm} items={shop.items} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default SavedShops;
