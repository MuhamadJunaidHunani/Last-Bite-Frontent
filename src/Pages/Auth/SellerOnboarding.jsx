import { Lock, Mail, Phone, Store, UserRound } from 'lucide-react';
import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { signupUser } from '../../Apis/User';
import ShopCard from '../../Components/Cards/ShopCard';
import Switch from '../../Components/Controls/Switch';
import ChoiceCard from '../../Components/Forms/ChoiceCard';
import DeliveryFields from '../../Components/Forms/DeliveryFields';
import Field from '../../Components/Forms/Field';
import HoursFields from '../../Components/Forms/HoursFields';
import LocationFields from '../../Components/Forms/LocationFields';
import PhotoInput from '../../Components/Forms/PhotoInput';
import Wizard from '../../Components/Layout/Wizard';
import { BUSINESS_TYPES, businessType } from '../../Enums/BusinessTypes';
import { formatHour } from '../../Helpers/Format';
import getErrorMessage from '../../Helpers/GetErrorMessage';
import { toLocation } from '../../Helpers/Location';
import { isPhone, validateAccount, validateLocation } from '../../Helpers/Validate';
import { setUser } from '../../Redux/Slices/UserSlice';
import Icon8 from '../../Components/Cards/Icon8';

const steps = [
  { title: 'What kind of place is it?', subtitle: 'This shapes the options you get when you post food.' },
  { title: 'Tell buyers about you', subtitle: 'A photo and a name people recognise build trust.' },
  { title: 'Where do people collect?', subtitle: 'Buyers see distance from here and get directions.' },
  { title: 'How will you share?', subtitle: 'You can change any of this later.' },
  { title: 'Your login', subtitle: 'For the person who will manage the orders.' },
];

const initial = {
  category: '',
  name: '',
  phone: '',
  description: '',
  logo: null,
  cover: null,
  address: '',
  city: '',
  lat: null,
  lng: null,
  hours: { open: '10:00', close: '23:00' },
  delivery: { enabled: false, fee: '100', radiusKm: 5 },
  autoAccept: true,
  owner: '',
  email: '',
  password: '',
};

const SellerOnboarding = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [[step, direction], setStep] = useState([0, 1]);
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const set = (name, value) => {
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  };
  const change = (event) => set(event.target.name, event.target.value);

  const go = (next) => setStep([next, next > step ? 1 : -1]);
  const back = () => (step === 0 ? navigate('/login') : go(step - 1));

  const validate = () => {
    if (step === 0) return form.category ? {} : { category: 'Pick the one closest to you' };
    if (step === 1) {
      const found = {};
      if (form.name.trim().length < 2) found.name = 'Enter your business name';
      if (!isPhone(form.phone)) found.phone = 'Enter a valid phone number';
      return found;
    }
    if (step === 2) return validateLocation(form, { needsAddress: true });
    if (step === 3) return form.hours.open && form.hours.close ? {} : { hours: 'Set both times' };
    const found = validateAccount({ name: form.owner, email: form.email, password: form.password });
    return found.name ? { ...found, owner: found.name } : found;
  };

  const create = async () => {
    const { category, name, phone, description, logo, cover, hours, delivery, autoAccept } = form;
    try {
      setLoading(true);
      const response = await signupUser({
        name: form.owner,
        email: form.email,
        password: form.password,
        role: 'seller',
        location: toLocation(form),
        business: {
          category,
          name,
          phone,
          description,
          hours,
          autoAccept,
          delivery: { enabled: delivery.enabled, fee: Number(delivery.fee) || 0, radiusKm: delivery.radiusKm },
          ...(logo && { logo }),
          ...(cover && { cover }),
        },
      });
      localStorage.setItem('JWT_TOKEN', response.token);
      toast.success('Your shop is ready');
      dispatch(setUser(response.data));
    } catch (error) {
      toast.error(getErrorMessage(error));
      setLoading(false);
    }
  };

  const next = () => {
    const found = validate();
    if (Object.keys(found).length) {
      setErrors(found);
      if (found.category) toast.info(found.category, { toastId: 'category' });
      return;
    }
    if (step < steps.length - 1) return go(step + 1);
    create();
  };

  const type = businessType(form.category);
  const chooseType = (value) => {
    set('category', value);
    set('autoAccept', value !== 'home_kitchen');
  };

  return (
    <Wizard step={step} total={steps.length} direction={direction} {...steps[step]} onBack={back} onSubmit={next} busy={loading} nextLabel={step === steps.length - 1 ? 'Create my shop' : 'Continue'}>
      {step === 0 && (
        <>
          <Link to="/login?as=seller" className="block rounded-2xl bg-card p-3 text-center text-sm font-bold text-accent">
            Just looking? Open the ready-made shop account
          </Link>
          <div role="radiogroup" aria-label="Business type" className="grid grid-cols-3 gap-2.5">
            {BUSINESS_TYPES.map((item) => (
              <ChoiceCard key={item.value} icon8={item.icon8} title={item.label} description={item.hint} selected={form.category === item.value} onClick={() => chooseType(item.value)} />
            ))}
          </div>
        </>
      )}

      {step === 1 && (
        <>
          <div className="relative pb-9">
            <PhotoInput shape="cover" label="Add a cover photo" hint="Your counter, shelves or hall" value={form.cover} onChange={(value) => set('cover', value)} maxSize={1000} />
            <div className="absolute bottom-0 left-4 rounded-full bg-background p-1">
              <PhotoInput shape="circle" label="Logo" value={form.logo} onChange={(value) => set('logo', value)} maxSize={320} />
            </div>
          </div>
          <Field name="name" label={form.category === 'home_kitchen' ? 'Name shown to buyers' : 'Business name'} prefix={<Store size={18} />} placeholder={form.category === 'home_kitchen' ? 'For example: Ayesha’s Kitchen' : ''} value={form.name} onChange={change} error={errors.name} />
          <Field name="phone" type="tel" label="Phone for orders" placeholder="03XX XXXXXXX" prefix={<Phone size={18} />} value={form.phone} onChange={change} error={errors.phone} hint="Shown to customers after they order" />
          <Field name="description" multiline label="About (optional)" maxLength={300} placeholder={`What should people know about your ${type.value === 'other' ? 'place' : type.label.toLowerCase()}?`} value={form.description} onChange={change} />
          <div>
            <p className="mb-2 text-xs font-bold text-lText">How buyers will see you</p>
            <div inert className="max-w-xs">
              <ShopCard shop={{ _id: 'preview', name: form.name || 'Your shop name', category: form.category, logo: form.logo, cover: form.cover, rating: null }} />
            </div>
          </div>
        </>
      )}

      {step === 2 && (
        <>
          <LocationFields value={form} onChange={set} errors={errors} addressLabel="Full pickup address" />
          {form.category === 'home_kitchen' && <p className="rounded-2xl bg-card p-3 text-xs"><Icon8 name="lock" size={18} /> For homes, buyers only see your area until they order.</p>}
        </>
      )}

      {step === 3 && (
        <>
          <HoursFields value={form.hours} onChange={(value) => set('hours', value)} error={errors.hours} />
          <DeliveryFields value={form.delivery} onChange={(value) => set('delivery', value)} />
          <div className="rounded-3xl border border-border bg-primary p-4">
            <Switch checked={form.autoAccept} onChange={(value) => set('autoAccept', value)} label="Confirm orders automatically" description={form.autoAccept ? 'Orders are confirmed the moment they come in.' : 'You accept or decline each order yourself.'} />
          </div>
        </>
      )}

      {step === 4 && (
        <>
          <Field name="owner" label="Your name" autoComplete="name" prefix={<UserRound size={18} />} value={form.owner} onChange={change} error={errors.owner} />
          <Field name="email" type="email" label="Email" autoComplete="email" prefix={<Mail size={18} />} value={form.email} onChange={change} error={errors.email} />
          <Field name="password" type="password" label="Password" autoComplete="new-password" prefix={<Lock size={18} />} value={form.password} onChange={change} error={errors.password} hint="At least 8 characters" />

          <dl className="space-y-2 rounded-3xl bg-card p-4 text-sm">
            {[
              ['Shop', <span key="shop" className="inline-flex items-center gap-1.5"><Icon8 name={type.icon8} size={18} /> {form.name}</span>],
              ['Pickup', [form.address, form.city].filter(Boolean).join(', ')],
              ['Hours', `${formatHour(form.hours.open)} to ${formatHour(form.hours.close)}`],
              ['Delivery', form.delivery.enabled ? `Rs ${form.delivery.fee || 0}, up to ${form.delivery.radiusKm} km` : 'Pickup only'],
            ].map(([term, detail]) => (
              <div key={term} className="flex justify-between gap-4">
                <dt className="text-lText">{term}</dt>
                <dd className="text-right font-bold">{detail}</dd>
              </div>
            ))}
          </dl>
        </>
      )}
    </Wizard>
  );
};

export default SellerOnboarding;
