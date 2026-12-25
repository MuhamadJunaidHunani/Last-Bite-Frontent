import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { updateProfile } from '../../Apis/User';
import { CATEGORIES } from '../../Enums/Categories';
import { DIET_TAGS } from '../../Enums/Tags';
import getErrorMessage from '../../Helpers/GetErrorMessage';
import useOpenSession from '../../Helpers/UseOpenSession';
import { setUser } from '../../Redux/Slices/UserSlice';
import Button from '../Controls/Button';
import Chips from '../Forms/Chips';
import Sheet from './Sheet';

const PreferencesForm = ({ open, onClose }) => {
  const user = useSelector((state) => state.user.user);
  const dispatch = useDispatch();
  const [diet, setDiet] = useState(user.preferences?.diet ?? []);
  const [categories, setCategories] = useState(user.preferences?.categories ?? []);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    try {
      setSaving(true);
      const response = await updateProfile({ preferences: { diet, categories } });
      dispatch(setUser(response.data));
      toast.success('Preferences saved');
      onClose();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Sheet open={open} onClose={onClose} title="Food preferences" subtitle="Recommended food follows these" footer={<Button label="Save" action={save} loading={saving} />}>
      <div className="space-y-5">
        <Chips label="How do you eat?" multiple options={DIET_TAGS} value={diet} onChange={setDiet} />
        <Chips label="Food you like" multiple options={CATEGORIES.filter((item) => item.value !== 'other')} value={categories} onChange={setCategories} />
      </div>
    </Sheet>
  );
};

const PreferencesSheet = (props) => {
  const session = useOpenSession(props.open);
  return <PreferencesForm key={session} {...props} />;
};

export default PreferencesSheet;
