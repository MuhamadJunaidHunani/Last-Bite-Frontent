import { useSelector } from 'react-redux';
import { Navigate, Outlet } from 'react-router-dom';
import Loader from '../Components/Loaders/Loader';
import { ROLE_HOME } from '../Enums/Roles';

// Guard only; each role has its own layout in Components/Layout
const PrivateRoutes = ({ role }) => {
  const { user, userLoading } = useSelector((state) => state.user);

  if (userLoading) return <Loader />;

  if (!user) return <Navigate to="/login" replace />;

  if (user.role !== role) return <Navigate to={ROLE_HOME[user.role]} replace />;

  return <Outlet />;
};

export default PrivateRoutes;
