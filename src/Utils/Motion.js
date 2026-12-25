export const ease = [0.22, 1, 0.36, 1];
export const spring = { type: 'spring', stiffness: 420, damping: 32 };

export const hoverGrow = { whileHover: { scale: 1.02 }, whileTap: { scale: 0.97 }, transition: spring };

export const lift = { whileHover: { y: -4 }, whileTap: { scale: 0.98 }, transition: spring };

export const pageVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.28, ease } },
  exit: { opacity: 0, y: -8, transition: { duration: 0.14 } },
};

export const listVariants = { visible: { transition: { staggerChildren: 0.04 } } };
export const itemVariants = { hidden: { opacity: 0, y: 12 }, visible: { opacity: 1, y: 0, transition: { duration: 0.25, ease } } };

export const stepVariants = {
  hidden: (direction) => ({ opacity: 0, x: 48 * direction }),
  visible: { opacity: 1, x: 0, transition: { duration: 0.26, ease } },
  exit: (direction) => ({ opacity: 0, x: -48 * direction, transition: { duration: 0.14 } }),
};

export const fadeVariants = { hidden: { opacity: 0 }, visible: { opacity: 1 }, exit: { opacity: 0 } };
