import { useCallback, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import getErrorMessage from './GetErrorMessage';

const cache = new Map();

const useLiveData = (fetcher, interval = 20000, cacheKey) => {
  const [state, setState] = useState(() => ({ data: (cacheKey && cache.get(cacheKey)) ?? null, source: null, failed: false, status: null }));
  const [version, setVersion] = useState(0);

  useEffect(() => {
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
        if (status !== 404) toast.error(getErrorMessage(error), { toastId: 'live-data' });
      }
    };

    load();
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
