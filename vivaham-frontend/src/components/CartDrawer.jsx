import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { removeFromCart } from '../store/cartSlice';

const CartDrawer = ({ isOpen, onClose }) => {
  const { items } = useSelector((state) => state.cart);
  const dispatch = useDispatch();

  const totalAmount = items.reduce((acc, item) => acc + item.subtotal, 0);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 260 }}
            className="fixed top-0 right-0 h-full w-full max-w-md bg-[#FAF7F2] dark:bg-[#0F0D0C] shadow-2xl z-50 flex flex-col border-l border-stone-200 dark:border-stone-800"
          >
            <div className="px-6 py-5 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between bg-white dark:bg-[#171412]">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-[#7A1C24] dark:text-[#D4AF37]" />
                <h2 className="font-serif text-2xl font-semibold text-[#1C1917] dark:text-[#F5EFE6]">
                  Rental Bag <span className="text-stone-400 text-lg">({items.length})</span>
                </h2>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-full text-stone-500 dark:text-stone-400 hover:text-[#1C1917] dark:hover:text-white hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-grow overflow-y-auto p-6 space-y-4">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-16 h-16 rounded-full bg-stone-200/70 dark:bg-stone-800 flex items-center justify-center mb-4">
                    <ShoppingBag className="w-7 h-7 text-stone-400" />
                  </div>
                  <p className="font-serif text-xl text-stone-700 dark:text-stone-200">
                    Your bag is empty
                  </p>
                  <p className="text-xs text-stone-500 dark:text-stone-400 mt-1 max-w-xs">
                    Select your wedding dates on any piece to add it to your rental bag.
                  </p>
                </div>
              ) : (
                items.map((item) => (
                  <motion.div
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    key={item.productId}
                    className="bg-white dark:bg-[#171412] rounded-xl p-4 border border-stone-200/80 dark:border-stone-800 flex gap-4 items-center shadow-2xs"
                  >
                    <div className="w-16 h-16 rounded-lg bg-stone-100 dark:bg-[#24201D] overflow-hidden flex-shrink-0">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[10px] text-stone-400">
                          No Image
                        </div>
                      )}
                    </div>
                    <div className="flex-grow min-w-0">
                      <h4 className="font-serif text-lg font-semibold text-[#1C1917] dark:text-[#F5EFE6] truncate">
                        {item.name}
                      </h4>
                      <p className="text-[11px] text-stone-500 dark:text-stone-400">
                        {item.startDate} → {item.endDate} ({item.days}d)
                      </p>
                      <p className="text-sm font-bold text-[#7A1C24] dark:text-[#D4AF37] mt-1">
                        ₹{item.subtotal}
                      </p>
                    </div>
                    <button
                      onClick={() => dispatch(removeFromCart(item.productId))}
                      className="p-2 text-stone-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                      title="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </motion.div>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className="p-6 bg-white dark:bg-[#171412] border-t border-stone-200 dark:border-stone-800 space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-xs uppercase tracking-[0.18em] text-stone-500 dark:text-stone-400">
                    Estimated Total
                  </span>
                  <span className="font-serif text-2xl font-bold text-[#1C1917] dark:text-[#F5EFE6]">
                    ₹{totalAmount}
                  </span>
                </div>
                <Link
                  to="/cart"
                  onClick={onClose}
                  className="w-full flex items-center justify-center gap-2 bg-[#7A1C24] hover:bg-[#5F151B] dark:bg-[#D4AF37] dark:hover:bg-[#C5951A] text-[#FAF7F2] dark:text-[#141210] text-xs uppercase tracking-[0.18em] font-bold py-4 rounded-full transition-all shadow-md"
                >
                  <span>Proceed to Guest Checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};

export default CartDrawer;