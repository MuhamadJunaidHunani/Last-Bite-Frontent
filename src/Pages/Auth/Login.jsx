import { motion } from 'framer-motion';
import { ArrowRight, Lock, Mail, Store } from 'lucide-react';
import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { loginUser } from '../../Apis/User';
import Button from '../../Components/Controls/Button';
import Field from '../../Components/Forms/Field';
import getErrorMessage from '../../Helpers/GetErrorMessage';
import { validateLogin } from '../../Helpers/Validate';
import { setUser } from '../../Redux/Slices/UserSlice';
import { pageVariants, spring } from '../../Utils/Motion';

// Filled in by "npm run seed" in the backend. Shown in development only.
const demoAccounts = [
  { label: 'Customer', email: 'demo.buyer@example.com' },
  { label: 'Bakery', email: 'demo.bakery@example.com' },
  { label: 'Wedding hall', email: 'demo.hall@example.com' },
];

const Login = () => {
  const dispatch = useDispatch();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const change = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const submit = async (values) => {
    const found = validateLogin(values);
    if (Object.keys(found).length) return setErrors(found);

    try {
      setLoading(true);
      const response = await loginUser(values);
      localStorage.setItem('JWT_TOKEN', response.token);
      // PublicRoutes sends the user to the right place for their account
      dispatch(setUser(response.data));
    } catch (error) {
      toast.error(getErrorMessage(error));
      setLoading(false);
    }
  };

  return (
    <motion.div variants={pageVariants} initial="hidden" animate="visible" className="my-auto py-8">
      <h1 className="text-3xl font-extrabold">Welcome back 👋</h1>
      <p className="mt-1 text-sm text-lText">Sign in to rescue food near you, or to run your shop.</p>

      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          submit(form);
        }}
        className="mt-6 space-y-4"
      >
        <Field name="email" type="email" label="Email" autoComplete="email" prefix={<Mail size={18} />} value={form.email} onChange={change} error={errors.email} />
        <Field name="password" type="password" label="Password" autoComplete="current-password" prefix={<Lock size={18} />} value={form.password} onChange={change} error={errors.password} />
        <Button type="submit" label="Sign in" loading={loading} />
      </form>

      <p className="mt-4 text-center text-sm text-lText">
        New here?{' '}
        <Link to="/signup" className="font-bold text-accent hover:underline">
          Create a free account
        </Link>
      </p>

      <motion.div whileHover={{ y: -3 }} transition={spring} className="mt-8">
        <Link to="/sell" className="softShadow flex items-center gap-3 rounded-3xl bg-card p-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-brand">
            <Store size={24} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-extrabold">Have food left over?</span>
            <span className="block text-xs text-lText">Restaurants, halls, bakeries, stores and homes can share or sell it here.</span>
          </span>
          <ArrowRight size={20} className="shrink-0" />
        </Link>
      </motion.div>

      {import.meta.env.DEV && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-xs text-lText">
          Demo:
          {demoAccounts.map((account) => (
            <button key={account.email} type="button" disabled={loading} onClick={() => submit({ email: account.email, password: 'demo1234' })} className="rounded-full border border-border px-3 py-1 font-bold text-secondary cursor-pointer hover:bg-card">
              {account.label}
            </button>
          ))}
        </div>
      )}
    </motion.div>
  );
};

export default Login;
