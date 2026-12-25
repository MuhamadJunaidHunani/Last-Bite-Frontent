import { Eye } from 'lucide-react';
import { useState } from 'react';
import { useSelector } from 'react-redux';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { createListing, getMyListings, updateListing } from '../../Apis/Listing';
import EmptyState from '../../Components/Cards/EmptyState';
import FoodRow from '../../Components/Cards/FoodRow';
import StepFood from '../../Components/Composer/StepFood';
import StepPickup from '../../Components/Composer/StepPickup';
import StepPrice from '../../Components/Composer/StepPrice';
import Button from '../../Components/Controls/Button';
import Wizard from '../../Components/Layout/Wizard';
import Loader from '../../Components/Loaders/Loader';
import Sheet from '../../Components/Popups/Sheet';
import getErrorMessage from '../../Helpers/GetErrorMessage';
import { cookedTime, initialForm, scheduleOf, toPayload, validateStep, withCategory } from '../../Helpers/ListingForm';
import useLiveData from '../../Helpers/UseLiveData';
import useNow from '../../Helpers/UseNow';

const titles = [
  { title: 'What would go to waste?', subtitle: 'Say why, add a real photo and a name.' },
  { title: 'How much and what price?', subtitle: 'Free or for less than usual.' },
  { title: 'When can it be collected?', subtitle: 'And a few things that keep people safe.' },
];

// The card buyers will see, built from what has been typed so far
const previewOf = (form, business, now) => {
  const { from, until } = scheduleOf(form, business, now);
  const selling = form.mode === 'sell';
  const price = selling ? Number(form.price) || null : 0;
  const originalPrice = selling && Number(form.originalPrice) > price ? Number(form.originalPrice) : undefined;

  return {
    _id: 'preview',
    reason: form.reason,
    reasonNote: form.reasonNote,
    bestBefore: form.bestBefore ? new Date(`${form.bestBefore}T23:59:00`) : undefined,
    preparedAt: form.category === 'meals' ? (cookedTime(form, now) ?? undefined) : undefined,
    photo: form.photo,
    category: form.category || 'other',
    title: form.title || 'Name of your food',
    seller: { name: business.name, rating: business.ratingCount ? business.ratingSum / business.ratingCount : null },
    distanceKm: null,
    delivery: form.delivery && business.delivery?.enabled,
    remaining: Number(form.quantity) || 0,
    unit: form.unit || 'items',
    availableFrom: from,
    availableUntil: until ?? new Date(now + 3600000),
    mode: form.mode,
    price,
    originalPrice,
    discount: !selling ? 100 : originalPrice && price ? Math.round((1 - price / originalPrice) * 100) : 0,
  };
};

const ComposerForm = ({ listing, editing, type, previous }) => {
  const { business } = useSelector((state) => state.user.user);
  const navigate = useNavigate();
  const { key } = useLocation();
  const now = useNow(30000);
  const [form, setForm] = useState(() => initialForm({ business, listing, editing, type }));
  // A copied post only needs new times, so it opens there
  const [[step, direction], setStep] = useState([listing && !editing ? 2 : 0, 1]);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  const set = (name, value) => {
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined, ...(['untilAt', 'start', 'startAt', 'bestBefore'].includes(name) && { until: undefined }) }));
  };

  const go = (next) => setStep([next, next > step ? 1 : -1]);
  const leave = () => (key === 'default' ? navigate('/seller', { replace: true }) : navigate(-1));

  const publish = async () => {
    // Earlier steps are checked again, as times move on
    for (const earlier of [0, 1, 2]) {
      const found = validateStep(earlier, form, business, Date.now());
      if (Object.keys(found).length) {
        setErrors(found);
        toast.info(Object.values(found)[0], { toastId: 'composer' });
        if (earlier !== step) go(earlier);
        return;
      }
    }

    try {
      setSaving(true);
      const payload = toPayload(form, business, Date.now());
      const response = editing ? await updateListing(listing._id, payload) : await createListing(payload);
      toast.success(response.message);
      navigate('/seller/listings', { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error));
      setSaving(false);
    }
  };

  const next = () => {
    if (step === 2) return publish();
    const found = validateStep(step, form, business, Date.now());
    if (Object.keys(found).length) {
      setErrors(found);
      toast.info(Object.values(found)[0], { toastId: 'composer' });
      return;
    }
    go(step + 1);
  };

  const preview = previewOf(form, business, now);
  const reuse = (source) => {
    setForm(initialForm({ business, listing: source }));
    setErrors({});
    go(2);
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-5xl gap-8 px-4 sm:px-6">
      <div className="mx-auto flex min-w-0 max-w-xl flex-1 flex-col">
        <Wizard
          step={step}
          total={3}
          direction={direction}
          {...titles[step]}
          onBack={step === 0 ? leave : () => go(step - 1)}
          onSubmit={next}
          busy={saving}
          nextLabel={step < 2 ? 'Continue' : editing ? 'Save changes' : 'Publish now'}
          footer={
            <button type="button" onClick={() => setPreviewOpen(true)} className="flex w-full items-center justify-center gap-1.5 text-sm font-bold text-accent cursor-pointer lg:hidden">
              <Eye size={15} /> See how buyers will see it
            </button>
          }
        >
          {step === 0 && <StepFood form={form} set={set} errors={errors} business={business} previous={previous} onReuse={reuse} onCategory={(value) => { setForm((current) => withCategory(current, value, business)); setErrors({}); }} />}
          {step === 1 && <StepPrice form={form} set={set} errors={errors} />}
          {step === 2 && <StepPickup form={form} set={set} errors={errors} business={business} now={now} />}
        </Wizard>
      </div>

      <aside className="hidden w-80 shrink-0 lg:block">
        <div className="sticky top-6">
          <p className="mb-2 text-xs font-extrabold tracking-wide text-lText uppercase">What buyers will see</p>
          <div inert>
            <FoodRow listing={preview} preview />
          </div>
        </div>
      </aside>

      <Sheet open={previewOpen} onClose={() => setPreviewOpen(false)} title="What buyers will see" size="small" footer={<Button label="Back to the form" action={() => setPreviewOpen(false)} />}>
        <div inert>
          <FoodRow listing={preview} preview />
        </div>
      </Sheet>
    </div>
  );
};

const Composer = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const sourceId = id ?? searchParams.get('from');
  // Always fresh, so an edit starts from the current numbers
  const { data: listings } = useLiveData(getMyListings, 600000);

  if (sourceId && !listings) return <Loader />;

  const listing = listings?.find((item) => item._id === sourceId);
  if (sourceId && !listing) {
    return <EmptyState icon8="box" title="That post was not found" action={<Button size="medium" label="Back to my food" action={() => navigate('/seller/listings')} />} />;
  }

  // The latest post of each name, offered for one tap reposting
  const previous = [...new Map((listings ?? []).toReversed().map((item) => [item.title.toLowerCase(), item])).values()].toReversed().slice(0, 8);
  const type = searchParams.get('type');

  return <ComposerForm key={`${sourceId}-${type}`} listing={listing} editing={Boolean(id)} type={type} previous={sourceId || type ? [] : previous} />;
};

export default Composer;
