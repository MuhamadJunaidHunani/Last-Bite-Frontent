import clsx from 'clsx';
import { motion } from 'framer-motion';
import { ArrowRight, Lock, Mail, Store } from 'lucide-react';
import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { Link, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { loginUser } from '../../Apis/User';
import Button from '../../Components/Controls/Button';
import Field from '../../Components/Forms/Field';
import getErrorMessage from '../../Helpers/GetErrorMessage';
import { validateLogin } from '../../Helpers/Validate';
import { setUser } from '../../Redux/Slices/UserSlice';
import { hoverGrow, pageVariants } from '../../Utils/Motion';

const DEMO_PASSWORD = 'demo1234';
const demoAccounts = [
  { id: 'customer', label: 'Customer', email: 'demo.buyer@example.com' },
  { id: 'seller', label: 'Seller (bakery)', email: 'demo.bakery@example.com' },
  { id: 'donor', label: 'Donor (wedding hall)', email: 'demo.hall@example.com' },
];

const Login = () => {
  const dispatch = useDispatch();
  const [params] = useSearchParams();
  const [form, setForm] = useState(() => ({ email: (demoAccounts.find((account) => account.id === params.get('as')) ?? demoAccounts[0]).email, password: DEMO_PASSWORD }));
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const change = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const fill = (account) => {
    setForm({ email: account.email, password: DEMO_PASSWORD });
    setErrors({});
  };

  const submit = async (values) => {
    const found = validateLogin(values);
    if (Object.keys(found).length) return setErrors(found);

    try {
      setLoading(true);
      const response = await loginUser(values);
      localStorage.setItem('JWT_TOKEN', response.token);
      dispatch(setUser(response.data));
    } catch (error) {
      toast.error(getErrorMessage(error));
      setLoading(false);
    }
  };

  return (
    <motion.div variants={pageVariants} initial="hidden" animate="visible" className="my-auto py-8">
      <h1 className="text-3xl font-extrabold">Welcome back</h1>
      <p className="mt-1 text-sm text-lText">Sign in to rescue food near you, or to run your shop.</p>

      <div className="mt-5 rounded-2xl bg-card p-3">
        <p className="text-xs font-bold">No sign up needed. Pick an account and press Sign in.</p>
        <div role="radiogroup" aria-label="Ready-made account" className="mt-2 flex flex-wrap gap-2">
          {demoAccounts.map((account) => {
            const selected = form.email === account.email;
            return (
              <button key={account.id} type="button" role="radio" aria-checked={selected} disabled={loading} onClick={() => fill(account)} className={clsx('h-9 rounded-full border px-3 text-xs font-bold cursor-pointer', selected ? 'border-accent bg-accent text-primary' : 'border-border bg-primary')}>
                {account.label}
              </button>
            );
          })}
        </div>
      </div>

      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          submit(form);
        }}
        className="mt-4 space-y-4"
      >
        <Field name="email" type="email" label="Email" placeholder="you@example.com" autoComplete="email" prefix={<Mail size={18} />} value={form.email} onChange={change} error={errors.email} />
        <Field name="password" type="password" label="Password" placeholder="Enter your password" autoComplete="current-password" prefix={<Lock size={18} />} value={form.password} onChange={change} error={errors.password} />
        <Button type="submit" label="Sign in" loading={loading} />
      </form>

      <p className="mt-4 text-center text-sm text-lText">
        New here?{' '}
        <Link to="/signup" className="font-bold text-accent hover:underline">
          Create a free account
        </Link>
      </p>

      <section className="mt-6 border-t border-border pt-5 text-center">
        <p className="text-sm font-extrabold">Have food left over?</p>
        <motion.div {...hoverGrow} className="mt-2">
          <Link to="/sell" className="flex h-13 w-full items-center justify-center gap-2 rounded-2xl bg-accent text-base font-extrabold text-primary">
            <Store size={20} />
            Sign up to sell or donate
            <ArrowRight size={18} />
          </Link>
        </motion.div>
        <p className="mt-2 text-xs text-lText">For restaurants, halls, bakeries, stores and homes</p>
      </section>
    </motion.div>
  );
};

export default Login;
