import { Phone, UserRound } from 'lucide-react';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { updateProfile } from '../../Apis/User';
import getErrorMessage from '../../Helpers/GetErrorMessage';
import useOpenSession from '../../Helpers/UseOpenSession';
import { isPhone } from '../../Helpers/Validate';
import { setUser } from '../../Redux/Slices/UserSlice';
import Button from '../Controls/Button';
import Field from '../Forms/Field';
import Sheet from './Sheet';

const DetailsForm = ({ open, onClose }) => {
  const user = useSelector((state) => state.user.user);
  const dispatch = useDispatch();
  const [form, setForm] = useState({ name: user.name, phone: user.phone ?? '' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const change = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    setErrors((current) => ({ ...current, [event.target.name]: undefined }));
  };

  const save = async (event) => {
    event.preventDefault();
    const found = {};
    if (form.name.trim().length < 2) found.name = 'Enter at least 2 characters';
    if (form.phone && !isPhone(form.phone)) found.phone = 'Enter a valid phone number';
    if (Object.keys(found).length) return setErrors(found);

    try {
      setSaving(true);
      const response = await updateProfile(form);
      dispatch(setUser(response.data));
      toast.success('Profile saved');
      onClose();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Sheet open={open} onClose={onClose} title="Personal details" subtitle={user.email} size="small">
      <form noValidate onSubmit={save} className="space-y-4">
        <Field name="name" label="Name" autoComplete="name" prefix={<UserRound size={17} />} value={form.name} onChange={change} error={errors.name} />
        <Field name="phone" type="tel" label="Phone" autoComplete="tel" prefix={<Phone size={17} />} value={form.phone} onChange={change} error={errors.phone} />
        <Button type="submit" label="Save" loading={saving} />
      </form>
    </Sheet>
  );
};

const DetailsSheet = (props) => {
  const session = useOpenSession(props.open);
  return <DetailsForm key={session} {...props} />;
};

export default DetailsSheet;
