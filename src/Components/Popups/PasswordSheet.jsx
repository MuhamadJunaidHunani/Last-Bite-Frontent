import { Lock } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'react-toastify';
import { changePassword } from '../../Apis/User';
import getErrorMessage from '../../Helpers/GetErrorMessage';
import useOpenSession from '../../Helpers/UseOpenSession';
import Button from '../Controls/Button';
import Field from '../Forms/Field';
import Sheet from './Sheet';

const PasswordForm = ({ open, onClose }) => {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const change = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    setErrors((current) => ({ ...current, [event.target.name]: undefined }));
  };

  const save = async (event) => {
    event.preventDefault();
    const found = {};
    if (!form.currentPassword) found.currentPassword = 'Enter your current password';
    if (form.newPassword.length < 8) found.newPassword = 'Use at least 8 characters';
    if (Object.keys(found).length) return setErrors(found);

    try {
      setSaving(true);
      const response = await changePassword(form);
      toast.success(response.message);
      onClose();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Sheet open={open} onClose={onClose} title="Change password" size="small">
      <form noValidate onSubmit={save} className="space-y-4">
        <Field name="currentPassword" type="password" label="Current password" autoComplete="current-password" prefix={<Lock size={17} />} value={form.currentPassword} onChange={change} error={errors.currentPassword} />
        <Field name="newPassword" type="password" label="New password" autoComplete="new-password" prefix={<Lock size={17} />} value={form.newPassword} onChange={change} error={errors.newPassword} />
        <Button type="submit" label="Update password" loading={saving} />
      </form>
    </Sheet>
  );
};

const PasswordSheet = (props) => {
  const session = useOpenSession(props.open);
  return <PasswordForm key={session} {...props} />;
};

export default PasswordSheet;
