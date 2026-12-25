import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import PrivateRoutes from './Authentication/PrivateRoutes';
import PublicRoutes from './Authentication/PublicRoutes';
import AuthFrame from './Components/Layout/AuthFrame';
import BuyerLayout from './Components/Layout/BuyerLayout';
import SellerLayout from './Components/Layout/SellerLayout';
import UserProvider from './Components/Layout/UserProvider';
import Loader from './Components/Loaders/Loader';
import { ROLES } from './Enums/Roles';

// Each screen is downloaded when first opened, so the app starts quickly
const Login = lazy(() => import('./Pages/Auth/Login'));
const BuyerSignup = lazy(() => import('./Pages/Auth/BuyerSignup'));
const SellerOnboarding = lazy(() => import('./Pages/Auth/SellerOnboarding'));

const Home = lazy(() => import('./Pages/Buyer/Home'));
const Browse = lazy(() => import('./Pages/Buyer/Browse'));
const Explore = lazy(() => import('./Pages/Buyer/Explore'));
const FoodDetail = lazy(() => import('./Pages/Buyer/FoodDetail'));
const ShopPage = lazy(() => import('./Pages/Buyer/ShopPage'));
const Cart = lazy(() => import('./Pages/Buyer/Cart'));
const Orders = lazy(() => import('./Pages/Buyer/Orders'));
const OrderDetail = lazy(() => import('./Pages/Buyer/OrderDetail'));
const Profile = lazy(() => import('./Pages/Buyer/Profile'));
const SavedShops = lazy(() => import('./Pages/Buyer/SavedShops'));
const Notifications = lazy(() => import('./Pages/Notifications'));

const Dashboard = lazy(() => import('./Pages/Seller/Dashboard'));
const SellerOrders = lazy(() => import('./Pages/Seller/SellerOrders'));
const Listings = lazy(() => import('./Pages/Seller/Listings'));
const Composer = lazy(() => import('./Pages/Seller/Composer'));
const ShopSettings = lazy(() => import('./Pages/Seller/ShopSettings'));

function App() {
  return (
    <UserProvider>
      <Suspense fallback={<Loader />}>
        <Routes>
          <Route element={<PublicRoutes />}>
            <Route element={<AuthFrame />}>
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<BuyerSignup />} />
              <Route path="/sell" element={<SellerOnboarding />} />
            </Route>
          </Route>

          <Route element={<PrivateRoutes role={ROLES.BUYER} />}>
            <Route element={<BuyerLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/browse" element={<Browse />} />
              <Route path="/explore" element={<Explore />} />
              <Route path="/food/:id" element={<FoodDetail />} />
              <Route path="/shop/:id" element={<ShopPage />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/orders" element={<Orders />} />
              <Route path="/orders/:id" element={<OrderDetail />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/saved" element={<SavedShops />} />
              <Route path="/notifications" element={<Notifications />} />
            </Route>
          </Route>

          <Route element={<PrivateRoutes role={ROLES.SELLER} />}>
            <Route element={<SellerLayout />}>
              <Route path="/seller" element={<Dashboard />} />
              <Route path="/seller/orders" element={<SellerOrders />} />
              <Route path="/seller/listings" element={<Listings />} />
              <Route path="/seller/listings/:id/edit" element={<Composer />} />
              <Route path="/seller/new" element={<Composer />} />
              <Route path="/seller/shop" element={<ShopSettings />} />
              <Route path="/seller/notifications" element={<Notifications />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </UserProvider>
  );
}

export default App;
