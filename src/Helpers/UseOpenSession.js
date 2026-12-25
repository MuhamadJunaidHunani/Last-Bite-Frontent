import { useState } from 'react';

const useOpenSession = (open) => {
  const [state, setState] = useState({ open, session: 0 });

  if (state.open !== open) setState({ open, session: open ? state.session + 1 : state.session });

  return state.session;
};

export default useOpenSession;
