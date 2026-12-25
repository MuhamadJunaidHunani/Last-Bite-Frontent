import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Slide, ToastContainer } from 'react-toastify';

const ThemeProvider = ({ children }) => {
  const mode = useSelector((state) => state.theme.mode);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', mode === 'dark');
  }, [mode]);

  return (
    <>
      {children}
      <ToastContainer position="top-center" autoClose={2000} closeButton={false} limit={3} theme={mode} transition={Slide} className="appToasts" toastClassName="appToast" hideProgressBar closeOnClick />
    </>
  );
};

export default ThemeProvider;
