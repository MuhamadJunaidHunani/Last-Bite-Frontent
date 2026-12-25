import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { toast } from 'react-toastify';
import { getUserDetail } from '../../Apis/User';
import getErrorMessage from '../../Helpers/GetErrorMessage';
import { setLogout, setUser, setUserLoading } from '../../Redux/Slices/UserSlice';

export default function UserProvider({ children }) {
  const dispatch = useDispatch();

  useEffect(() => {
    const fetchUser = async () => {
      if (!localStorage.getItem('JWT_TOKEN')) {
        dispatch(setUserLoading(false));
        return;
      }

      try {
        const response = await getUserDetail();
        dispatch(setUser(response.data));
      } catch (error) {
        // Only a rejected token logs out; a network problem keeps it for next time
        if (error.response?.status === 401) dispatch(setLogout());
        else toast.error(getErrorMessage(error), { toastId: 'session' });
      } finally {
        dispatch(setUserLoading(false));
      }
    };
    fetchUser();
  }, [dispatch]);

  return children;
}
