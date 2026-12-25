import { useCallback, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getNotifications, readNotifications } from '../Apis/Notification';
import useLiveData from './UseLiveData';

const useNotifications = () => {
  const { data, reload } = useLiveData(getNotifications, 12000);
  const navigate = useNavigate();
  const newest = useRef(undefined);

  useEffect(() => {
    if (!data) return;
    const latest = data.items[0];

    if (newest.current !== undefined && latest && latest._id !== newest.current) {
      toast.info(`${latest.title}. ${latest.body}`, { toastId: latest._id, autoClose: 5000, onClick: () => latest.link && navigate(latest.link) });
    }
    newest.current = latest?._id ?? null;
  }, [data, navigate]);

  const markRead = useCallback(async () => {
    await readNotifications().catch(() => {});
    reload();
  }, [reload]);

  return { items: data?.items, unread: data?.unread ?? 0, markRead, reload };
};

export default useNotifications;
