import { useSelector } from 'react-redux';
import { Navigate, Outlet } from 'react-router-dom';
import Loader from '../Components/Loaders/Loader';
import { ROLE_HOME } from '../Enums/Roles';

const PublicRoutes = () => {
  const { user, userLoading } = useSelector((state) => state.user);

  if (userLoading) return <Loader />;

  if (user) return <Navigate to={ROLE_HOME[user.role]} replace />;

  return <Outlet />;
};

export default PublicRoutes;
