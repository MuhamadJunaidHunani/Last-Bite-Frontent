import { AnimatePresence, motion } from 'framer-motion';
import { Bell, KeyRound, LogOut, Moon, Phone, Store, UserRound } from 'lucide-react';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useOutletContext } from 'react-router-dom';
import { toast } from 'react-toastify';
import { updateProfile } from '../../Apis/User';
import MenuRow from '../../Components/Cards/MenuRow';
import Button from '../../Components/Controls/Button';
import Switch from '../../Components/Controls/Switch';
import ThemeToggle from '../../Components/Controls/ThemeToggle';
import ChoiceCard from '../../Components/Forms/ChoiceCard';
import DeliveryFields from '../../Components/Forms/DeliveryFields';
import Field from '../../Components/Forms/Field';
import HoursFields from '../../Components/Forms/HoursFields';
import LocationFields from '../../Components/Forms/LocationFields';
import PhotoInput from '../../Components/Forms/PhotoInput';
import ScreenHeader from '../../Components/Layout/ScreenHeader';
import PasswordSheet from '../../Components/Popups/PasswordSheet';
import Sheet from '../../Components/Popups/Sheet';
import { BUSINESS_TYPES, businessType } from '../../Enums/BusinessTypes';
import getErrorMessage from '../../Helpers/GetErrorMessage';
import { toLocation } from '../../Helpers/Location';
import { isPhone, validateLocation } from '../../Helpers/Validate';
import { setLogout, setUser } from '../../Redux/Slices/UserSlice';
import Icon8 from '../../Components/Cards/Icon8';
import IconCredit from '../../Components/Cards/IconCredit';

const fromUser = ({ name, business, location }) => ({
  owner: name,
  name: business.name,
  category: business.category,
  phone: business.phone ?? '',
  description: business.description ?? '',
  logo: business.logo ?? null,
  cover: business.cover ?? null,
  hours: { open: business.hours?.open ?? '10:00', close: business.hours?.close ?? '23:00' },
  delivery: { enabled: Boolean(business.delivery?.enabled), fee: String(business.delivery?.fee ?? 100), radiusKm: business.delivery?.radiusKm ?? 5 },
  autoAccept: business.autoAccept ?? true,
  pickupNote: business.pickupNote ?? '',
  address: location?.address ?? '',
  city: location?.city ?? '',
  lat: location?.lat ?? null,
  lng: location?.lng ?? null,
});

const locationKeys = ['address', 'city', 'lat', 'lng'];

const Card = ({ title, children }) => (
  <section className="card space-y-4 rounded-3xl bg-primary p-4">
    <h2 className="font-extrabold">{title}</h2>
    {children}
  </section>
);

const ShopSettings = () => {
  const user = useSelector((state) => state.user.user);
  const { unread } = useOutletContext();
  const dispatch = useDispatch();
  const [form, setForm] = useState(() => fromUser(user));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [sheet, setSheet] = useState(null);

  const saved = fromUser(user);
  const dirty = JSON.stringify(form) !== JSON.stringify(saved);
  const type = businessType(form.category);

  const set = (name, value) => {
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  };
  const change = (event) => set(event.target.name, event.target.value);

  const save = async () => {
    const found = validateLocation(form, { needsAddress: true });
    if (form.name.trim().length < 2) found.name = 'Enter your business name';
    if (form.owner.trim().length < 2) found.owner = 'Enter your name';
    if (!isPhone(form.phone)) found.phone = 'Enter a valid phone number';
    setErrors(found);
    if (Object.keys(found).length) return toast.info('Please check the highlighted fields', { toastId: 'settings' });

    const { name, category, phone, description, logo, cover, hours, delivery, autoAccept, pickupNote } = form;
    try {
      setSaving(true);
      const response = await updateProfile({
        ...(form.owner !== saved.owner && { name: form.owner }),
        ...(locationKeys.some((key) => form[key] !== saved[key]) && { location: toLocation(form) }),
        business: {
          name,
          category,
          phone,
          description,
          hours,
          autoAccept,
          pickupNote,
          delivery: { enabled: delivery.enabled, fee: Number(delivery.fee) || 0, radiusKm: delivery.radiusKm },
          // Pictures are sent only when they were changed
          ...(logo !== saved.logo && { logo }),
          ...(cover !== saved.cover && { cover }),
        },
      });
      dispatch(setUser(response.data));
      setForm(fromUser(response.data));
      toast.success('Shop saved');
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="pb-4">
      <ScreenHeader title="Your shop" subtitle="This is what buyers see" back={false} />

      <div className="mx-auto max-w-3xl space-y-3 px-4 sm:px-6">
        <div className="relative pb-9">
          <PhotoInput shape="cover" label="Add a cover photo" hint="Your counter, shelves or hall" value={form.cover} onChange={(value) => set('cover', value)} maxSize={1000} />
          <div className="absolute bottom-0 left-4 rounded-full bg-background p-1">
            <PhotoInput shape="circle" label="Logo" value={form.logo} onChange={(value) => set('logo', value)} maxSize={320} />
          </div>
        </div>

        <Card title="Shop details">
          <Field name="name" label="Business name" prefix={<Store size={17} />} value={form.name} onChange={change} error={errors.name} />
          <div>
            <p className="mb-1.5 text-sm font-bold">Business type</p>
            <button type="button" onClick={() => setSheet('type')} className="flex h-12 w-full items-center justify-between rounded-2xl border border-border bg-field px-4 text-[15px] cursor-pointer">
              <span>
                <Icon8 name={type.icon8} size={18} /> {type.label}
              </span>
              <span className="text-sm font-bold text-accent">Change</span>
            </button>
          </div>
          <Field name="phone" type="tel" label="Phone for orders" prefix={<Phone size={17} />} value={form.phone} onChange={change} error={errors.phone} />
          <Field name="description" multiline label="About" maxLength={300} value={form.description} onChange={change} />
        </Card>

        <Card title="Pickup location">
          <LocationFields value={form} onChange={set} errors={errors} addressLabel="Full pickup address" mapClass="h-44" />
        </Card>

        <Card title="Timings and delivery">
          <HoursFields value={form.hours} onChange={(value) => set('hours', value)} />
          <DeliveryFields value={form.delivery} onChange={(value) => set('delivery', value)} />
        </Card>

        <Card title="Orders">
          <Switch checked={form.autoAccept} onChange={(value) => set('autoAccept', value)} label="Confirm orders automatically" description={form.autoAccept ? 'Orders are confirmed the moment they come in.' : 'You accept or decline each order yourself.'} />
          <Field name="pickupNote" label="Pickup instructions" maxLength={200} placeholder="For example: ask at the counter" value={form.pickupNote} onChange={change} />
        </Card>

        <Card title="Your account">
          <Field name="owner" label="Your name" autoComplete="name" prefix={<UserRound size={17} />} value={form.owner} onChange={change} error={errors.owner} hint={user.email} />
        </Card>

        <section className="card divide-y divide-border rounded-3xl bg-primary">
          <MenuRow icon={Bell} label="Notifications" detail={unread ? `${unread} new` : 'Order updates'} to="/seller/notifications" />
          <MenuRow icon={KeyRound} label="Change password" onClick={() => setSheet('password')} />
          <MenuRow icon={Moon} label="Dark mode" trailing={<ThemeToggle />} />
          <MenuRow icon={LogOut} label="Log out" danger onClick={() => dispatch(setLogout())} />
        </section>
        <IconCredit />
      </div>

      <AnimatePresence>
        {dirty && (
          <motion.div initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 80, opacity: 0 }} className="sticky bottom-[4.5rem] z-20 mt-3 px-4 py-3 lg:bottom-0">
            <div className="card mx-auto flex max-w-3xl items-center gap-2 rounded-2xl bg-primary p-2">
              <Button variant="outline" size="medium" label="Discard" action={() => { setForm(saved); setErrors({}); }} />
              <Button size="medium" label="Save changes" loading={saving} action={save} className="flex-1" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Sheet open={sheet === 'type'} onClose={() => setSheet(null)} title="Business type" size="large">
        <div role="radiogroup" aria-label="Business type" className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {BUSINESS_TYPES.map((item) => (
            <ChoiceCard key={item.value} icon8={item.icon8} title={item.label} description={item.hint} selected={form.category === item.value} onClick={() => { set('category', item.value); setSheet(null); }} />
          ))}
        </div>
      </Sheet>
      <PasswordSheet open={sheet === 'password'} onClose={() => setSheet(null)} />
    </div>
  );
};

export default ShopSettings;
