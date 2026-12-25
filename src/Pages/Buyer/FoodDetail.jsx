import clsx from 'clsx';
import { motion } from 'framer-motion';
import { Bike, ChevronRight, Clock, Gift, MapPin, Navigation, Package, Share2, ShieldCheck, UserRound } from 'lucide-react';
import { useCallback, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getListing } from '../../Apis/Listing';
import Avatar from '../../Components/Cards/Avatar';
import EmptyState from '../../Components/Cards/EmptyState';
import FoodCard from '../../Components/Cards/FoodCard';
import FoodImage from '../../Components/Cards/FoodImage';
import Info from '../../Components/Cards/Info';
import Price from '../../Components/Cards/Price';
import Rail from '../../Components/Cards/Rail';
import Rating from '../../Components/Cards/Rating';
import { ReasonBlock } from '../../Components/Cards/ReasonTag';
import Urgency from '../../Components/Cards/Urgency';
import Button from '../../Components/Controls/Button';
import IconButton from '../../Components/Controls/IconButton';
import Stepper from '../../Components/Controls/Stepper';
import ScreenHeader from '../../Components/Layout/ScreenHeader';
import { Block } from '../../Components/Loaders/Skeleton';
import MiniMap from '../../Components/Map/MiniMap';
import { businessType } from '../../Enums/BusinessTypes';
import { category } from '../../Enums/Categories';
import { tagLabel } from '../../Enums/Tags';
import { formatDateTime, formatDistance, formatPrice, formatQuantity, pickupLabel, relativeTime } from '../../Helpers/Format';
import { directionsUrl } from '../../Helpers/Location';
import useCart from '../../Helpers/UseCart';
import useLiveData from '../../Helpers/UseLiveData';
import useNow from '../../Helpers/UseNow';
import { selectCartTotal, setCartQuantity } from '../../Redux/Slices/CartSlice';
import Icon8 from '../../Components/Cards/Icon8';

const FoodDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const now = useNow(30000);
  const fetcher = useCallback(() => getListing(id), [id]);
  const { data: food, status } = useLiveData(fetcher, 15000, `food:${id}`);
  const { add, quantityOf } = useCart();
  const total = useSelector(selectCartTotal);
  const [quantity, setQuantity] = useState(1);

  if (status === 404) {
    return (
      <>
        <ScreenHeader title="Food" />
        <EmptyState icon8="box" title="This food is gone" text="It may have been collected or taken down." action={<Button size="medium" label="See what else is there" action={() => navigate('/')} />} />
      </>
    );
  }

  if (!food) {
    return (
      <div className="mx-auto max-w-3xl space-y-3 px-4 pt-4">
        <Block className="aspect-[4/3] w-full" />
        <Block className="h-8 w-2/3" />
        <Block className="h-24 w-full" />
      </div>
    );
  }

  const max = Math.max(1, Math.min(food.maxPerOrder, food.remaining));
  const chosen = Math.min(Number(quantity) || 1, max);
  const inCart = quantityOf(food._id);
  const type = businessType(food.seller.category);
  const saving = food.originalPrice > food.price ? food.originalPrice - food.price : 0;
  const sold = Math.max(0, food.quantity - food.remaining);

  const share = async () => {
    const details = { title: food.title, text: `${food.title} at ${food.seller.name} on Last Bite`, url: window.location.href };
    try {
      if (navigator.share) await navigator.share(details);
      else {
        await navigator.clipboard.writeText(details.url);
        toast.success('Link copied');
      }
    } catch {
      // Closing the share menu is not an error
    }
  };

  return (
    <div className="flex min-h-screen flex-col lg:min-h-[calc(100vh-4rem)]">
      <ScreenHeader title={food.title} subtitle={food.seller.name} className="max-w-5xl">
        <IconButton label="Share" onClick={share}>
          <Share2 size={19} />
        </IconButton>
      </ScreenHeader>

      <div className="mx-auto w-full max-w-5xl flex-1 px-4 pb-6 sm:px-6 lg:grid lg:grid-cols-2 lg:items-start lg:gap-8">
        <div className="relative lg:sticky lg:top-36">
          <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}>
            <FoodImage photo={food.photo} type={food.category} alt={food.title} className="aspect-[4/3] w-full rounded-2xl" iconSize={96} />
          </motion.div>
        </div>

        <div className="min-w-0">
          <div className="mt-4 flex items-center justify-between gap-3 lg:mt-0">
            <p className="text-xs font-bold text-accent">{category(food.category).label}</p>
            <Urgency listing={food} />
          </div>
          <h1 className="text-2xl leading-tight font-extrabold">{food.title}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <Price listing={food} big />
            {saving > 0 && <span className="rounded-full bg-emerald-600/12 px-2.5 py-1 text-xs font-extrabold text-emerald-700 dark:text-emerald-300">You save {formatPrice(saving)}</span>}
          </div>
          <ReasonBlock listing={food} className="mt-3" />
          {food.description && <p className="mt-3 text-sm text-lText">{food.description}</p>}

          {food.category === 'surprise' && (
            <p className="mt-3 flex gap-2.5 rounded-2xl bg-card p-3 text-xs">
              <Gift size={18} className="shrink-0 text-accent" />
              <span>
                <strong>A surprise bag</strong> is a mix of whatever is left unsold today. You find out what is inside when you collect it, and you pay far less than the usual price.
              </span>
            </p>
          )}

          <Link to={`/shop/${food.seller._id}`} className="card mt-4 flex items-center gap-3 rounded-3xl bg-primary p-3">
            <Avatar photo={food.seller.logo} name={food.seller.name} icon8={type.icon8} className="h-12 w-12 text-2xl" />
            <span className="min-w-0 flex-1">
              <span className="block truncate font-extrabold">{food.seller.name}</span>
              <span className="flex items-center gap-1 text-xs text-lText">
                <Rating value={food.seller.rating} count={food.seller.ratingCount || null} />
                <span className="truncate">· {[type.label, formatDistance(food.distanceKm)].filter(Boolean).join(' · ')}</span>
              </span>
            </span>
            <ChevronRight size={20} className="shrink-0 text-lText" />
          </Link>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <Info Icon={Clock} title="Collect">
              {pickupLabel(food, now)}
            </Info>
            <Info Icon={Package} title="Left">
              {food.remaining > 0 ? `${formatQuantity(food.remaining, food.unit)}` : 'Sold out'}
              <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-border">
                <motion.span className="block h-full rounded-full bg-highlight" initial={{ width: 0 }} animate={{ width: `${food.quantity ? (sold / food.quantity) * 100 : 0}%` }} />
              </span>
              {sold > 0 && <span className="text-[11px] font-semibold text-lText">{sold} already taken</span>}
            </Info>
            <Info Icon={UserRound} title="Per person">
              Up to {formatQuantity(food.maxPerOrder, food.unit)}
            </Info>
            <Info Icon={Bike} title="Delivery">
              {food.delivery ? (food.deliveryFee ? formatPrice(food.deliveryFee) : 'Free delivery') : 'Pickup only'}
            </Info>
          </div>

          <section className="mt-4 rounded-3xl bg-primary p-4">
            <h2 className="flex items-center gap-2 text-sm font-extrabold">
              <ShieldCheck size={18} className="text-emerald-600" /> Food safety
            </h2>
            <dl className="mt-2 space-y-1.5 text-sm">
              {food.preparedAt && (
                <div className="flex justify-between gap-3">
                  <dt className="text-lText">Cooked</dt>
                  <dd className="text-right font-bold">{relativeTime(food.preparedAt, now)}</dd>
                </div>
              )}
              {food.bestBefore && (
                <div className="flex justify-between gap-3">
                  <dt className="text-lText">Best before</dt>
                  <dd className="text-right font-bold">{formatDateTime(food.bestBefore)}</dd>
                </div>
              )}
              {food.storageNote && (
                <div className="flex justify-between gap-3">
                  <dt className="text-lText">Keep it</dt>
                  <dd className="text-right font-bold">{food.storageNote}</dd>
                </div>
              )}
            </dl>
            {food.tags.length > 0 && (
              <ul aria-label="Food details" className="mt-3 flex flex-wrap gap-1.5">
                {food.tags.map((tag) => (
                  <li key={tag} className="rounded-full bg-card px-2.5 py-1 text-xs font-bold">
                    <Icon8 name={tagLabel(tag).icon8} size={15} /> {tag.startsWith('contains') ? `Contains ${tagLabel(tag).label.toLowerCase()}` : tagLabel(tag).label}
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-3 text-xs text-lText">The shop confirmed this food is fresh and safe to eat. Check it when you collect it.</p>
          </section>

          {food.place && (
            <section className="mt-4 rounded-3xl bg-primary p-4">
              <h2 className="flex items-center gap-2 text-sm font-extrabold">
                <MapPin size={17} className="text-accent" /> Where to collect
              </h2>
              <p className="mt-1 text-sm text-lText">{food.place.approximate ? `Near you in ${food.place.city}. The exact address appears after you order.` : [food.place.address, food.place.city].filter(Boolean).join(', ')}</p>
              {food.pickupNote && <p className="mt-1 text-xs font-semibold">Note: {food.pickupNote}</p>}
              <MiniMap place={food.place} className="mt-3 h-36" />
              {!food.place.approximate && (
                <a href={directionsUrl(food.place)} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-accent hover:underline">
                  <Navigation size={15} /> Directions
                </a>
              )}
            </section>
          )}

          <ol className="mt-4 grid grid-cols-3 gap-2 text-center text-[11px] font-bold">
            {['Reserve it', 'Collect or get it delivered', 'Show your code'].map((step, index) => (
              <li key={step} className="rounded-2xl bg-card p-2">
                <span className="mx-auto mb-1 flex h-6 w-6 items-center justify-center rounded-full bg-secondary text-primary">{index + 1}</span>
                {step}
              </li>
            ))}
          </ol>
        </div>

        {food.more.length > 0 && (
          <div className="min-w-0 lg:col-span-2">
            <Rail title={`More from ${food.seller.name}`} to={`/shop/${food.seller._id}`}>
              {food.more.map((item) => (
                <FoodCard key={item._id} listing={item} className="w-56 shrink-0 snap-start" />
              ))}
            </Rail>
          </div>
        )}
      </div>

      <div className="barLine sticky bottom-0 z-20 bg-primary px-4 py-3">
        <div className="mx-auto flex max-w-5xl items-center gap-3 lg:max-w-xl">
          {!food.available ? (
            <Button label={food.seller.paused ? 'Shop is closed for now' : food.remaining === 0 ? 'Sold out' : 'No longer available'} disabled />
          ) : (
            <>
              <Stepper value={inCart || quantity} min={inCart ? 0 : 1} max={max} onChange={(value) => (inCart ? dispatch(setCartQuantity({ id: food._id, quantity: Number(value) })) : setQuantity(value))} />
              {inCart ? (
                <Button label={`Finish reservation · ${total === 0 ? 'Free' : formatPrice(total)}`} action={() => navigate('/cart')} />
              ) : (
                <Button
                  label={food.price === 0 ? `Reserve ${chosen} free` : `Reserve ${chosen} · ${formatPrice(food.price * chosen)}`}
                  icon={food.delivery ? <Bike size={18} /> : null}
                  action={() => add(food, chosen)}
                  className={clsx(food.price === 0 && '!bg-none !bg-emerald-600 !text-white')}
                />
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default FoodDetail;
