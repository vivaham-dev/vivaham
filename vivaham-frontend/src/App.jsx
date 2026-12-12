import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { Toaster } from 'react-hot-toast';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import MobileBottomNav from './components/MobileBottomNav';
import AdminRoute from './components/AdminRoute';
import Login from './pages/Login';
import CustomerAuth from './pages/CustomerAuth';
import MyBookings from './pages/MyBookings';
import Catalogue from './pages/Catalogue';
import ProductDetails from './pages/ProductDetails';
import Cart from './pages/Cart';
import TrackBooking from './pages/TrackBooking';
import AdminDashboard from './pages/admin/Dashboard';
import CreateProduct from './pages/admin/CreateProduct';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

function App() {
  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <ThemeProvider>
        <Router>
          <div className="min-h-screen bg-[#FAF7F2] dark:bg-[#0F0D0C] flex flex-col font-sans text-[#1C1917] dark:text-[#F5EFE6] overflow-x-hidden transition-colors duration-300">
            <Navbar />

            <Toaster
              position="top-center"
              toastOptions={{
                duration: 3000,
                style: {
                  background: '#1C1917',
                  color: '#FAF7F2',
                  fontSize: '13px',
                  borderRadius: '9999px',
                  padding: '10px 18px',
                  border: '1px solid rgba(212,175,55,0.35)',
                },
              }}
            />

            <main className="flex-grow">
              <Routes>
                <Route path="/" element={<Catalogue />} />
                <Route path="/product/:id" element={<ProductDetails />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/track" element={<TrackBooking />} />
                <Route path="/signin" element={<CustomerAuth />} />
                <Route path="/my-bookings" element={<MyBookings />} />

                {/* Private Admin Login (Not linked anywhere in UI) */}
                <Route path="/studio-vault-access" element={<Login />} />

                {/* Strictly Protected Admin Routes */}
                <Route
                  path="/admin/dashboard"
                  element={
                    <AdminRoute>
                      <AdminDashboard />
                    </AdminRoute>
                  }
                />
                <Route
                  path="/admin/product/create"
                  element={
                    <AdminRoute>
                      <CreateProduct />
                    </AdminRoute>
                  }
                />

                {/* Catch-all: silently redirect unknown routes to Home */}
                <Route path="*" element={<Catalogue />} />
              </Routes>
            </main>

            <Footer />
            <MobileBottomNav />
          </div>
        </Router>
      </ThemeProvider>
    </GoogleOAuthProvider>
  );
}

export default App;