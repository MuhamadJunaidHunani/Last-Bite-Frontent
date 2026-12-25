import clsx from 'clsx';
import { motion } from 'framer-motion';
import { ArrowLeft, Heart, Navigation, Share2 } from 'lucide-react';
import { useCallback, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getShop, toggleFavorite } from '../../Apis/Shop';
import Avatar from '../../Components/Cards/Avatar';
import EmptyState from '../../Components/Cards/EmptyState';
import FoodRow from '../../Components/Cards/FoodRow';
import Rating from '../../Components/Cards/Rating';
import Button from '../../Components/Controls/Button';
import IconButton from '../../Components/Controls/IconButton';
import { Block, RowSkeletons } from '../../Components/Loaders/Skeleton';
import MiniMap from '../../Components/Map/MiniMap';
import { businessType } from '../../Enums/BusinessTypes';
import { distanceAway, formatHour, formatPrice, isOpenNow } from '../../Helpers/Format';
import getErrorMessage from '../../Helpers/GetErrorMessage';
import { pictureSource } from '../../Helpers/Images';
import { directionsUrl } from '../../Helpers/Location';
import useLiveData from '../../Helpers/UseLiveData';
import useNow from '../../Helpers/UseNow';
import Icon8 from '../../Components/Cards/Icon8';

const ShopPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { key } = useLocation();
  const now = useNow(60000);
  const fetcher = useCallback(() => getShop(id), [id]);
  const { data: shop, status, reload } = useLiveData(fetcher, 20000, `shop:${id}`);
  // What the heart shows while the server catches up
  const [saved, setSaved] = useState(null);

  const back = () => (key === 'default' ? navigate('/', { replace: true }) : navigate(-1));

  if (status === 404) {
    return <EmptyState icon8="shop" title="Shop not found" action={<Button size="medium" label="Go home" action={() => navigate('/')} />} />;
  }

  if (!shop) {
    return (
      <div className="mx-auto max-w-3xl space-y-3 p-4">
        <Block className="h-44 w-full" />
        <RowSkeletons count={3} />
      </div>
    );
  }

  const type = businessType(shop.category);
  const open = isOpenNow(shop.hours, new Date(now));
  const isSaved = saved ?? shop.isFavorite;

  const toggle = async () => {
    setSaved(!isSaved);
    try {
      const response = await toggleFavorite(shop._id);
      setSaved(response.data.isFavorite);
      toast.success(response.message, { toastId: 'favorite', autoClose: 1200 });
      reload();
    } catch (error) {
      setSaved(isSaved);
      toast.error(getErrorMessage(error));
    }
  };

  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: shop.name, url: window.location.href });
      else {
        await navigator.clipboard.writeText(window.location.href);
        toast.success('Link copied');
      }
    } catch {
      // Closing the share menu is not an error
    }
  };

  return (
    <div className="mx-auto max-w-4xl pb-6 lg:pt-4">
      <div className="relative">
        {shop.cover ? <img src={pictureSource(shop.cover)} alt="" className="h-44 w-full object-cover sm:h-60 lg:rounded-3xl" /> : <div className="flex h-44 w-full items-center justify-center bg-card sm:h-60 lg:rounded-3xl"><Icon8 name={type.icon8} size={72} /></div>}
        <div className="absolute inset-x-4 top-3 flex justify-between">
          <IconButton label="Back" onClick={back} className="!rounded-full">
            <ArrowLeft size={20} />
          </IconButton>
          <div className="flex gap-2">
            <IconButton label="Share" onClick={share} className="!rounded-full">
              <Share2 size={18} />
            </IconButton>
            <IconButton label={isSaved ? 'Remove from saved shops' : 'Save this shop'} aria-pressed={isSaved} onClick={toggle} className="!rounded-full">
              <motion.span key={String(isSaved)} initial={{ scale: 0.6 }} animate={{ scale: 1 }}>
                <Heart size={19} className={clsx(isSaved && 'fill-red-500 text-red-500')} />
              </motion.span>
            </IconButton>
          </div>
        </div>
      </div>

      <div className="px-4 sm:px-6">
        <div className="card relative -mt-10 rounded-3xl bg-primary p-4">
          <div className="flex items-start gap-3">
            <Avatar photo={shop.logo} name={shop.name} icon8={type.icon8} className="h-16 w-16 text-3xl" />
            <div className="min-w-0 flex-1">
              <h1 className="text-xl leading-tight font-extrabold">{shop.name}</h1>
              <p className="text-xs text-lText">
                {type.label} · {shop.city}
              </p>
              <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                <Rating value={shop.rating} count={shop.ratingCount || null} />
                {shop.distanceKm != null && <span className="text-lText">{distanceAway(shop.distanceKm)}</span>}
                {open != null && <span className={clsx('font-extrabold', open ? 'text-emerald-700 dark:text-emerald-300' : 'text-red-500')}>{open ? 'Open now' : 'Closed now'}</span>}
              </p>
            </div>
          </div>

          {shop.description && <p className="mt-3 text-sm text-lText">{shop.description}</p>}

          <div className="mt-3 flex flex-wrap gap-2 text-xs font-bold">
            {shop.hours?.open && (
              <span className="rounded-full bg-card px-3 py-1.5">
                <Icon8 name="clock" size={15} /> {formatHour(shop.hours.open)} to {formatHour(shop.hours.close)}
              </span>
            )}
            <span className="rounded-full bg-card px-3 py-1.5"><Icon8 name={shop.delivery?.enabled ? 'scooter' : 'walking'} size={16} /> {shop.delivery?.enabled ? `Delivers ${shop.delivery.fee ? formatPrice(shop.delivery.fee) : 'free'} · ${shop.delivery.radiusKm} km` : 'Pickup only'}</span>
            {shop.paused && <span className="rounded-full bg-red-500/10 px-3 py-1.5 text-red-600"><Icon8 name="pause" size={14} /> Not taking orders</span>}
          </div>
        </div>

        <h2 className="mt-6 mb-3 text-lg font-extrabold">
          Available now <span className="text-sm font-bold text-lText">({shop.listings.length})</span>
        </h2>
        {shop.listings.length === 0 ? (
          <EmptyState icon8="clock" title="Nothing right now" text={isSaved ? 'Check back later, especially near closing time.' : 'Save this shop to find it quickly next time.'} />
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {shop.listings.map((item) => (
              <FoodRow key={item._id} listing={item} showShop={false} />
            ))}
          </div>
        )}

        {shop.place && (
          <section className="mt-6 rounded-3xl bg-primary p-4">
            <h2 className="text-sm font-extrabold"><Icon8 name="pin" size={18} /> Find us</h2>
            <p className="mt-1 text-sm text-lText">{shop.place.approximate ? `In ${shop.place.city}. The exact address appears after you order.` : [shop.place.address, shop.place.city].filter(Boolean).join(', ')}</p>
            <MiniMap place={shop.place} className="mt-3 h-40" />
            {!shop.place.approximate && (
              <a href={directionsUrl(shop.place)} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-accent hover:underline">
                <Navigation size={15} /> Directions
              </a>
            )}
          </section>
        )}
      </div>
    </div>
  );
};

export default ShopPage;
