import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { updateProfile } from '../../Apis/User';
import getErrorMessage from '../../Helpers/GetErrorMessage';
import { toLocation } from '../../Helpers/Location';
import useOpenSession from '../../Helpers/UseOpenSession';
import { validateLocation } from '../../Helpers/Validate';
import { setUser } from '../../Redux/Slices/UserSlice';
import Button from '../Controls/Button';
import LocationFields from '../Forms/LocationFields';
import Sheet from './Sheet';

const LocationForm = ({ open, onClose, onSaved }) => {
  const user = useSelector((state) => state.user.user);
  const dispatch = useDispatch();
  const { address = '', city = '', lat = null, lng = null } = user.location ?? {};
  const [form, setForm] = useState({ address, city, lat, lng });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const set = (name, value) => {
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const save = async () => {
    const found = validateLocation(form);
    if (Object.keys(found).length) return setErrors(found);

    try {
      setSaving(true);
      const response = await updateProfile({ location: toLocation(form) });
      dispatch(setUser(response.data));
      toast.success('Location saved', { toastId: 'location' });
      onClose();
      onSaved?.();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Sheet open={open} onClose={onClose} title="Where are you?" subtitle="Food is shown by distance from here" footer={<Button label="Save location" action={save} loading={saving} />}>
      <div className="space-y-4">
        <LocationFields value={form} onChange={set} errors={errors} />
      </div>
    </Sheet>
  );
};

const LocationSheet = (props) => {
  const session = useOpenSession(props.open);
  return <LocationForm key={session} {...props} />;
};

export default LocationSheet;
