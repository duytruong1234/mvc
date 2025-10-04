import React, { Suspense, lazy } from "react";
import { Routes, Route } from "react-router-dom";
import MainLayout from "./layouts/MainLayout";
import AuthLayout from "./layouts/AuthLayout";
import { SocketProvider } from "./context/SocketContext.jsx";
import ErrorBoundary from './components/ErrorBoundary';
import ScrollToTop from './components/ScrollToTop';

// Lazy load components for better performance
const Home = lazy(() => import("./pages/Home"));
const Collection = lazy(() => import("./pages/Collection"));
const About = lazy(() => import("./pages/About"));
const Contact = lazy(() => import("./pages/Contact"));
const Product = lazy(() => import("./pages/Product"));
const Cart = lazy(() => import("./pages/Cart"));
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const PlaceOrder = lazy(() => import("./pages/PlaceOrder"));
const Orders = lazy(() => import("./pages/Orders"));
const Wishlist = lazy(() => import("./pages/Wishlist"));
const Unsubscribe = lazy(() => import("./pages/Unsubscribe"));
const Profile = lazy(() => import("./pages/Profile"));
const MyReviews = lazy(() => import("./pages/MyReviews"));
const PaymentResult = lazy(() => import("./pages/PaymentResult"));
const PaymentSuccess = lazy(() => import("./pages/PaymentSuccess"));
const PaymentTestDemo = lazy(() => import("./pages/PaymentTestDemo"));
const PaymentFailed = lazy(() => import("./pages/PaymentFailed"));
const GoogleTest = lazy(() => import("./pages/GoogleTest"));
const ShipperLogin = lazy(() => import("./pages/ShipperLogin"));
const ShipperDashboard = lazy(() => import("./pages/ShipperDashboard"));
const Blog = lazy(() => import("./pages/Blog"));


// Loading component
const LoadingSpinner = () => (
  <div className="flex items-center justify-center min-h-[60vh]">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
  </div>
);

const App = () => {
  return (
    <SocketProvider>
        <ScrollToTop />
          <div className="app-container">
            <Suspense fallback={<LoadingSpinner />}>
              <Routes>
                {/* Shipper Routes - Outside layouts */}
                <Route path="/shipper-login" element={<ShipperLogin />} />
                <Route path="/shipper-dashboard" element={<ShipperDashboard />} />
                
                {/* Auth Layout - Login/Register pages */}
                <Route path="/auth" element={<AuthLayout />}>
                  <Route path="login" element={<Login />} />
                  <Route path="register" element={<Register />} />
                  <Route path="forgot-password" element={<ForgotPassword />} />
                  <Route path="reset-password" element={<ResetPassword />} />
                </Route>
                
                {/* Main Layout - All other pages */}
                <Route path="/" element={<MainLayout />}>
                  <Route index element={<Home />} />
                  <Route path="home" element={<Home />} />
                  <Route path="collection" element={<Collection />} />
                  <Route path="about" element={<About />} />
                  <Route path="contact" element={<Contact />} />
                  <Route path="blog" element={<Blog />} />
                  <Route path="product/:productId" element={<Product />} />
                  <Route path="cart" element={<Cart />} />
                  <Route path="profile" element={<Profile />} />
                  <Route path="place-order" element={<PlaceOrder />} />
                  <Route path="payment/result" element={<PaymentResult />} />
                  <Route path="payment-success" element={<PaymentSuccess />} />
                  <Route path="payment-test" element={<PaymentTestDemo />} />
                  <Route path="payment-failed" element={<PaymentFailed />} />
                  <Route path="orders" element={<ErrorBoundary><Orders /></ErrorBoundary>} />
                  <Route path="wishlist" element={<Wishlist />} />
                  <Route path="my-reviews" element={<MyReviews />} />
                  <Route path="unsubscribe" element={<Unsubscribe />} />
                  <Route path="google-test" element={<GoogleTest />} />
                </Route>
              </Routes>
            </Suspense>
          </div>
      </SocketProvider>
  );
};

export default App;
