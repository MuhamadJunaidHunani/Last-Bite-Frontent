import { Lock, Mail, Phone, UserRound } from 'lucide-react';
import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { signupUser } from '../../Apis/User';
import ChoiceCard from '../../Components/Forms/ChoiceCard';
import Chips from '../../Components/Forms/Chips';
import Field from '../../Components/Forms/Field';
import LocationFields from '../../Components/Forms/LocationFields';
import Wizard from '../../Components/Layout/Wizard';
import { CATEGORIES } from '../../Enums/Categories';
import { DIET_TAGS } from '../../Enums/Tags';
import getErrorMessage from '../../Helpers/GetErrorMessage';
import { toLocation } from '../../Helpers/Location';
import { validateAccount, validateLocation } from '../../Helpers/Validate';
import { setUser } from '../../Redux/Slices/UserSlice';

const steps = [
  { title: 'Create your account', subtitle: 'Free, and it takes about a minute.' },
  { title: 'Where are you?', subtitle: 'So we show food you can actually reach.' },
  { title: 'What do you like?', subtitle: 'Optional. We show these first.' },
];

const BuyerSignup = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [[step, direction], setStep] = useState([0, 1]);
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', address: '', city: '', lat: null, lng: null, diet: [], categories: [] });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const set = (name, value) => {
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  };
  const change = (event) => set(event.target.name, event.target.value);

  const go = (next) => setStep([next, next > step ? 1 : -1]);
  const back = () => (step === 0 ? navigate('/login') : go(step - 1));

  const create = async (preferences) => {
    try {
      setLoading(true);
      const response = await signupUser({ name: form.name, email: form.email, password: form.password, phone: form.phone, role: 'buyer', location: toLocation(form), preferences });
      localStorage.setItem('JWT_TOKEN', response.token);
      toast.success('Welcome to Last Bite 🎉');
      dispatch(setUser(response.data));
    } catch (error) {
      toast.error(getErrorMessage(error));
      // A taken email is fixed on the first screen
      if (error.response?.status === 409) go(0);
      setLoading(false);
    }
  };

  const next = () => {
    const found = step === 0 ? validateAccount(form, { needsPhone: true }) : step === 1 ? validateLocation(form) : {};
    if (Object.keys(found).length) return setErrors(found);
    if (step < 2) return go(step + 1);
    create({ diet: form.diet, categories: form.categories });
  };

  const toggleCategory = (value) => set('categories', form.categories.includes(value) ? form.categories.filter((item) => item !== value) : [...form.categories, value]);

  return (
    <Wizard
      step={step}
      total={steps.length}
      direction={direction}
      {...steps[step]}
      onBack={back}
      onSubmit={next}
      busy={loading}
      nextLabel={step === 2 ? 'Start rescuing food' : 'Continue'}
      footer={
        step === 0 && (
          <p className="text-center text-sm text-lText">
            Sharing food instead?{' '}
            <Link to="/sell" className="font-bold text-accent hover:underline">
              Register your business
            </Link>
          </p>
        )
      }
    >
      {step === 0 && (
        <>
          <Field name="name" label="Your name" autoComplete="name" prefix={<UserRound size={18} />} value={form.name} onChange={change} error={errors.name} />
          <Field name="email" type="email" label="Email" autoComplete="email" prefix={<Mail size={18} />} value={form.email} onChange={change} error={errors.email} />
          <Field name="phone" type="tel" label="Phone number" autoComplete="tel" placeholder="03XX XXXXXXX" prefix={<Phone size={18} />} value={form.phone} onChange={change} error={errors.phone} hint="Shops use it only for your order" />
          <Field name="password" type="password" label="Password" autoComplete="new-password" prefix={<Lock size={18} />} value={form.password} onChange={change} error={errors.password} hint="At least 8 characters" />
        </>
      )}

      {step === 1 && <LocationFields value={form} onChange={set} errors={errors} />}

      {step === 2 && (
        <>
          <Chips label="How do you eat?" multiple options={DIET_TAGS} value={form.diet} onChange={(value) => set('diet', value)} />
          <div>
            <p className="mb-2 text-sm font-bold">Food you want to see</p>
            <div role="group" aria-label="Food you want to see" className="grid grid-cols-3 gap-2">
              {CATEGORIES.filter((item) => item.value !== 'other').map((item) => (
                <ChoiceCard key={item.value} multiple emoji={item.emoji} title={item.label} selected={form.categories.includes(item.value)} onClick={() => toggleCategory(item.value)} className="items-center !p-2.5 text-center" />
              ))}
            </div>
          </div>
        </>
      )}
    </Wizard>
  );
};

export default BuyerSignup;
