import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import { ShoppingBag, LogOut, ShieldCheck, Sun, Moon, User } from 'lucide-react';
import { logout } from '../store/authSlice';
import { useTheme } from '../context/ThemeContext';
import CartDrawer from './CartDrawer';

const Navbar = () => {
  const { userInfo } = useSelector((state) => state.auth);
  const { items: cartItems } = useSelector((state) => state.cart);
  const { theme, toggleTheme } = useTheme();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const [drawerOpen, setDrawerOpen] = useState(false);

  const logoutHandler = () => {
    dispatch(logout());
    navigate('/');
  };

  const isActive = (path) =>
    location.pathname === path
      ? 'text-[#7A1C24] dark:text-[#D4AF37] font-semibold'
      : 'text-stone-600 dark:text-stone-300 hover:text-[#7A1C24] dark:hover:text-[#D4AF37]';

  return (
    <>
      <header className="bg-[#FAF7F2]/85 dark:bg-[#0F0D0C]/85 backdrop-blur-xl sticky top-0 z-40 border-b border-stone-200/80 dark:border-stone-800/80 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-18 sm:h-20 flex justify-between items-center">
          {/* Brand Wordmark */}
          <Link to="/" className="flex items-center gap-2.5 sm:gap-3 group">
            <div className="w-9 h-9 rounded-full border border-[#C5A059]/70 bg-gradient-to-br from-[#7A1C24] to-[#4A0E14] flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
              <span className="font-serif text-[#F5E6C8] text-xl font-semibold">V</span>
            </div>
            <div className="flex flex-col">
              <span className="font-serif text-xl sm:text-2xl font-bold tracking-[0.18em] text-[#1C1917] dark:text-[#F5EFE6] leading-none">
                VIVAHAM
              </span>
              <span className="text-[8px] sm:text-[9px] uppercase tracking-[0.28em] text-[#8C6D46] dark:text-[#C5A059] mt-1">
                Bridal Couture Rentals
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-9 text-xs uppercase tracking-[0.16em]">
            <Link to="/" className={`${isActive('/')} transition-colors`}>
              Collection
            </Link>
            <Link to="/track" className={`${isActive('/track')} transition-colors`}>
              Track Booking
            </Link>
            {userInfo?.role === 'CUSTOMER' && (
              <Link to="/my-bookings" className={`${isActive('/my-bookings')} transition-colors`}>
                My Bookings
              </Link>
            )}
            {userInfo?.role === 'ADMIN' && (
              <Link
                to="/admin/dashboard"
                className="flex items-center gap-1.5 text-[#7A1C24] dark:text-[#D4AF37] bg-[#7A1C24]/10 dark:bg-[#D4AF37]/15 px-3.5 py-1.5 rounded-full font-semibold hover:opacity-90 transition-all"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Admin Panel</span>
              </Link>
            )}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2.5 sm:gap-3.5">
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={toggleTheme}
              aria-label="Toggle dark mode"
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center border border-stone-300/80 dark:border-stone-700 bg-white/80 dark:bg-[#1C1917] text-stone-700 dark:text-[#D4AF37] hover:border-[#C5A059] transition-all shadow-2xs"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </motion.button>

            <button
              onClick={() => setDrawerOpen(true)}
              className="relative flex items-center gap-2 text-xs uppercase tracking-[0.15em] font-semibold text-[#1C1917] dark:text-[#F5EFE6] hover:text-[#7A1C24] dark:hover:text-[#D4AF37] transition-all py-2 px-3 sm:px-3.5 rounded-full border border-stone-300/80 dark:border-stone-700 hover:border-[#7A1C24]/50 dark:hover:border-[#D4AF37]/50 bg-white/80 dark:bg-[#1C1917] shadow-2xs"
            >
              <ShoppingBag className="w-4 h-4 text-[#7A1C24] dark:text-[#D4AF37]" />
              <span className="hidden sm:inline">Bag</span>
              <span className="w-5 h-5 rounded-full bg-[#7A1C24] dark:bg-[#D4AF37] text-[#FAF7F2] dark:text-[#141210] text-[10px] font-bold flex items-center justify-center">
                {cartItems.length}
              </span>
            </button>

            {!userInfo ? (
              <Link
                to="/signin"
                className="hidden sm:inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.15em] font-semibold text-[#FAF7F2] dark:text-[#141210] bg-[#7A1C24] dark:bg-[#D4AF37] hover:opacity-90 px-4 py-2.5 rounded-full transition-all shadow-xs"
              >
                <User className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </Link>
            ) : (
              <button
                onClick={logoutHandler}
                title="Logout"
                className="flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] font-semibold text-stone-500 dark:text-stone-400 hover:text-red-700 dark:hover:text-red-400 transition-colors p-2 sm:p-0"
              >
                <LogOut className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                <span className="hidden md:inline">Logout</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <CartDrawer isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </>
  );
};

export default Navbar;