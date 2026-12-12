import { Link, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Home, PackageSearch, ShoppingBag, ShieldCheck } from 'lucide-react';

const MobileBottomNav = () => {
  const location = useLocation();
  const { items: cartItems } = useSelector((state) => state.cart);
  const { userInfo } = useSelector((state) => state.auth);

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#141210]/95 backdrop-blur-lg border-t border-stone-200 dark:border-stone-800 px-2 py-2 shadow-[0_-4px_20px_rgba(0,0,0,0.06)]">
      <div className="flex items-center justify-around">
        <Link
          to="/"
          className={`flex flex-col items-center gap-1 px-3 py-1 rounded-xl transition-colors ${
            isActive('/')
              ? 'text-[#7A1C24] dark:text-[#D4AF37]'
              : 'text-stone-500 dark:text-stone-400'
          }`}
        >
          <Home className="w-5 h-5" />
          <span className="text-[10px] font-semibold tracking-wide">Vault</span>
        </Link>

        <Link
          to="/track"
          className={`flex flex-col items-center gap-1 px-3 py-1 rounded-xl transition-colors ${
            isActive('/track')
              ? 'text-[#7A1C24] dark:text-[#D4AF37]'
              : 'text-stone-500 dark:text-stone-400'
          }`}
        >
          <PackageSearch className="w-5 h-5" />
          <span className="text-[10px] font-semibold tracking-wide">Track</span>
        </Link>

        <Link
          to="/cart"
          className={`relative flex flex-col items-center gap-1 px-3 py-1 rounded-xl transition-colors ${
            isActive('/cart')
              ? 'text-[#7A1C24] dark:text-[#D4AF37]'
              : 'text-stone-500 dark:text-stone-400'
          }`}
        >
          <div className="relative">
            <ShoppingBag className="w-5 h-5" />
            {cartItems.length > 0 && (
              <span className="absolute -top-1.5 -right-2 w-4 h-4 rounded-full bg-[#7A1C24] dark:bg-[#D4AF37] text-[#FAF7F2] dark:text-[#141210] text-[9px] font-bold flex items-center justify-center">
                {cartItems.length}
              </span>
            )}
          </div>
          <span className="text-[10px] font-semibold tracking-wide">Bag</span>
        </Link>

        {userInfo?.role === 'ADMIN' && (
          <Link
            to="/admin/dashboard"
            className={`flex flex-col items-center gap-1 px-3 py-1 rounded-xl transition-colors ${
              location.pathname.startsWith('/admin')
                ? 'text-[#7A1C24] dark:text-[#D4AF37]'
                : 'text-stone-500 dark:text-stone-400'
            }`}
          >
            <ShieldCheck className="w-5 h-5" />
            <span className="text-[10px] font-semibold tracking-wide">Admin</span>
          </Link>
        )}
      </div>
    </nav>
  );
};

export default MobileBottomNav;