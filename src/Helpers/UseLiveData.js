import { useCallback, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import getErrorMessage from './GetErrorMessage';

// Keeps the last answer per screen, so going back shows it at once
const cache = new Map();

// Loads now, again every `interval`, and on reload(). `fetcher` must keep the same identity between renders.
const useLiveData = (fetcher, interval = 20000, cacheKey) => {
  const [state, setState] = useState(() => ({ data: (cacheKey && cache.get(cacheKey)) ?? null, source: null, failed: false, status: null }));
  const [version, setVersion] = useState(0);

  useEffect(() => {
    // An old answer that arrives late is ignored
    let active = true;

    const load = async () => {
      try {
        const response = await fetcher();
        if (!active) return;
        if (cacheKey) cache.set(cacheKey, response.data);
        setState({ data: response.data, source: fetcher, failed: false, status: null });
      } catch (error) {
        if (!active) return;
        const status = error.response?.status ?? null;
        setState((current) => ({ ...current, source: fetcher, failed: true, status }));
        // A missing page is explained on the screen itself
        if (status !== 404) toast.error(getErrorMessage(error), { toastId: 'live-data' });
      }
    };

    load();
    // No checking while the tab is in the background
    const timer = setInterval(() => !document.hidden && load(), interval);
    const onReturn = () => !document.hidden && load();
    document.addEventListener('visibilitychange', onReturn);

    return () => {
      active = false;
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onReturn);
    };
  }, [fetcher, interval, cacheKey, version]);

  const reload = useCallback(() => setVersion((current) => current + 1), []);

  return { data: state.data, failed: state.failed, status: state.status, loading: state.source !== fetcher, reload };
};

export default useLiveData;
