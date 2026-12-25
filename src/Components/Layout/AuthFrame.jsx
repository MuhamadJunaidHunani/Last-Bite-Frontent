import { motion } from 'framer-motion';
import { Outlet } from 'react-router-dom';
import ThemeToggle from '../Controls/ThemeToggle';
import Brand from './Brand';

const plates = [
  { emoji: '🍛', className: 'top-[9%] right-[12%] h-24 w-24 text-5xl', delay: 0 },
  { emoji: '🥐', className: 'top-[15%] right-[42%] h-16 w-16 text-3xl', delay: 0.8 },
  { emoji: '🍬', className: 'bottom-[24%] right-[8%] h-20 w-20 text-4xl', delay: 0.4 },
  { emoji: '🥦', className: 'bottom-[9%] right-[34%] h-14 w-14 text-2xl', delay: 1.2 },
];

const points = [
  ['🤲', 'Free food from wedding halls, caterers and homes'],
  ['🎁', 'Surprise bags from bakeries and restaurants'],
  ['🛒', 'Groceries close to expiry at a fraction of the price'],
];

// Signed-out screens: the idea on the left (large screens), the form on the right
const AuthFrame = () => (
  <div className="min-h-screen lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
    <aside className="sticky top-0 hidden h-screen flex-col justify-between overflow-hidden bg-card p-12 lg:flex">
      <Brand />
      {plates.map((plate) => (
        <motion.span key={plate.emoji} aria-hidden="true" animate={{ y: [0, -12, 0] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: plate.delay }} className={`softShadow absolute flex items-center justify-center rounded-full bg-primary ${plate.className}`}>
          {plate.emoji}
        </motion.span>
      ))}
      <div className="relative max-w-md">
        <h2 className="text-4xl leading-tight font-extrabold">
          Good food should not end up <span className="text-accent">in the bin.</span>
        </h2>
        <ul className="mt-7 space-y-3">
          {points.map(([emoji, text]) => (
            <li key={text} className="flex items-center gap-3 text-sm font-semibold">
              <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-primary text-xl">
                {emoji}
              </span>
              {text}
            </li>
          ))}
        </ul>
      </div>
      <p className="relative text-xs text-lText">Share what is left over. Someone nearby needs it.</p>
    </aside>

    <main className="flex min-h-screen flex-col px-4 sm:px-8">
      <div className="mx-auto flex w-full max-w-lg items-center justify-between pt-4">
        <Brand small className="lg:invisible" />
        <ThemeToggle />
      </div>
      <div className="mx-auto flex w-full max-w-lg flex-1 flex-col">
        <Outlet />
      </div>
    </main>
  </div>
);

export default AuthFrame;
