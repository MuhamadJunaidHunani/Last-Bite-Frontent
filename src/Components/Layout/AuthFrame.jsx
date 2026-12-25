import { CalendarClock, HandHeart, Leaf, Store } from 'lucide-react';
import { Outlet } from 'react-router-dom';
import IconCredit from '../Cards/IconCredit';
import ThemeToggle from '../Controls/ThemeToggle';
import Brand from './Brand';

const points = [
  [HandHeart, 'Free food from wedding halls, caterers and homes'],
  [Store, 'What bakeries and restaurants have left at closing'],
  [CalendarClock, 'Groceries close to expiry at a fraction of the price'],
];

// Signed-out screens: the idea on the left (large screens), the form on the right
const AuthFrame = () => (
  <div className="min-h-screen lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
    <aside className="sticky top-0 hidden h-screen flex-col justify-between bg-card p-12 lg:flex">
      <Brand />
      <div className="max-w-md">
        <Leaf size={34} className="text-accent" />
        <h2 className="mt-4 text-4xl leading-tight font-extrabold">
          Good food should not end up <span className="text-accent">in the bin.</span>
        </h2>
        <ul className="mt-7 divide-y divide-secondary/10 border-y border-secondary/10">
          {points.map(([Icon, text]) => (
            <li key={text} className="flex items-center gap-3 py-3.5 text-sm font-semibold">
              <Icon size={19} className="shrink-0 text-accent" />
              {text}
            </li>
          ))}
        </ul>
      </div>
      <p className="text-xs text-lText">Share what is left over. Someone nearby needs it.</p>
    </aside>

    <main className="flex min-h-screen flex-col px-4 sm:px-8">
      <div className="mx-auto flex w-full max-w-lg items-center justify-between pt-4">
        <Brand small className="lg:invisible" />
        <ThemeToggle />
      </div>
      <div className="mx-auto flex w-full max-w-lg flex-1 flex-col">
        <Outlet />
        <IconCredit />
      </div>
    </main>
  </div>
);

export default AuthFrame;
