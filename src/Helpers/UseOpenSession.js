import { useState } from 'react';

// A number that changes each time a sheet opens, so its form starts fresh
const useOpenSession = (open) => {
  const [state, setState] = useState({ open, session: 0 });

  // Updating while rendering is how React suggests adjusting state to a changed prop
  if (state.open !== open) setState({ open, session: open ? state.session + 1 : state.session });

  return state.session;
};

export default useOpenSession;
