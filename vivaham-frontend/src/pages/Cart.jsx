import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { removeFromCart, clearCart } from '../store/cartSlice';

const Cart = () => {
  const { items } = useSelector((state) => state.cart);
  const { userInfo } = useSelector((state) => state.auth);
  const dispatch = useDispatch();

  const [name, setName] = useState(userInfo?.name || '');
  const [phone, setPhone] = useState(userInfo?.phone || '');
  const [email, setEmail] = useState(userInfo?.email || '');
  const [paymentMode, setPaymentMode] = useState('UPI');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  // Keep form synced if user signs in and returns to /cart
  useEffect(() => {
    if (userInfo) {
      setName((prev) => prev || userInfo.name || '');
      setPhone((prev) => prev || userInfo.phone || '');
      setEmail((prev) => prev || userInfo.email || '');
    }
  }, [userInfo]);

  const totalAmount = items.reduce((acc, item) => acc + item.subtotal, 0);

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      toast.error('Please enter your full name and phone number.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        guestDetails: {
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim(),
        },
        paymentMode,
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          startDate: item.startDate,
          endDate: item.endDate,
        })),
      };

      const { data } = await api.post('/api/bookings', payload);
      setConfirmedBooking(data);
      dispatch(clearCart());
      toast.success('Booking confirmed!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not complete booking.');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedBooking) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="bg-white dark:bg-[#171412] rounded-2xl border border-[#C5A059]/60 dark:border-[#D4AF37]/40 shadow-lg overflow-hidden transition-colors duration-300">
          <div className="bg-[#1C1917] dark:bg-[#0D0B0A] text-[#FAF7F2] px-6 sm:px-8 py-8 text-center border-b border-stone-800">
            <p className="text-xs uppercase tracking-[0.28em] text-[#D4AF37]">
              Reservation Confirmed
            </p>
            <h1 className="font-serif text-4xl font-semibold mt-2">
              {confirmedBooking.bookingNumber}
            </h1>
            <p className="text-stone-400 text-xs mt-2">
              {userInfo
                ? 'This reservation has been saved to your My Bookings history.'
                : 'Save or screenshot this Booking ID to track your reservation.'}
            </p>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            <div className="grid grid-cols-2 gap-4 text-sm border-b border-stone-100 dark:border-stone-800 pb-5">
              <div>
                <p className="text-xs uppercase tracking-wider text-stone-400">Name</p>
                <p className="font-semibold text-[#1C1917] dark:text-[#F5EFE6] mt-0.5">
                  {confirmedBooking.guestDetails?.name}
                </p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-stone-400">Phone</p>
                <p className="font-semibold text-[#1C1917] dark:text-[#F5EFE6] mt-0.5">
                  {confirmedBooking.guestDetails?.phone}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-xs uppercase tracking-wider text-stone-400">Reserved Pieces</p>
              {confirmedBooking.items.map((item, idx) => (
                <div key={idx} className="flex justify-between text-sm">
                  <div>
                    <p className="font-semibold text-[#1C1917] dark:text-[#F5EFE6]">
                      {item.productName}
                    </p>
                    <p className="text-xs text-stone-500 dark:text-stone-400">
                      {new Date(item.startDate).toLocaleDateString()} –{' '}
                      {new Date(item.endDate).toLocaleDateString()}
                    </p>
                  </div>
                  <span className="font-semibold text-[#1C1917] dark:text-[#F5EFE6]">
                    ₹{item.subtotal}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-stone-200 dark:border-stone-800 pt-4 flex justify-between items-center">
              <span className="text-xs uppercase tracking-widest text-stone-500 dark:text-stone-400">
                Total Amount
              </span>
              <span className="font-serif text-2xl font-bold text-[#7A1C24] dark:text-[#D4AF37]">
                ₹{confirmedBooking.totalAmount}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Link
                to={userInfo?.role === 'CUSTOMER' ? '/my-bookings' : '/track'}
                className="flex-1 text-center bg-[#7A1C24] hover:bg-[#5F151B] dark:bg-[#D4AF37] dark:hover:bg-[#C5951A] text-[#FAF7F2] dark:text-[#141210] text-xs uppercase tracking-[0.18em] font-bold py-3.5 rounded-full transition-all"
              >
                {userInfo?.role === 'CUSTOMER' ? 'View My Bookings' : 'Track Status'}
              </Link>
              <Link
                to="/"
                className="flex-1 text-center border border-stone-300 dark:border-stone-700 hover:border-[#1C1917] dark:hover:border-[#D4AF37] text-[#1C1917] dark:text-[#F5EFE6] text-xs uppercase tracking-[0.18em] font-semibold py-3.5 rounded-full transition-all"
              >
                Continue Browsing
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
      <div className="mb-8 sm:mb-10">
        <p className="text-xs uppercase tracking-[0.25em] text-[#8C6D46] dark:text-[#D4AF37]">
          Checkout
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] dark:text-[#F5EFE6] mt-1">
          Your Rental Bag
        </h1>
      </div>

      {items.length === 0 ? (
        <div className="bg-white dark:bg-[#171412] rounded-2xl border border-stone-200/80 dark:border-stone-800 p-12 sm:p-16 text-center transition-colors duration-300">
          <p className="font-serif text-2xl text-stone-700 dark:text-stone-200">
            Your rental bag is empty.
          </p>
          <p className="text-sm text-stone-500 dark:text-stone-400 mt-2">
            Explore our bridal collection to reserve pieces for your upcoming dates.
          </p>
          <Link
            to="/"
            className="inline-block mt-6 bg-[#7A1C24] hover:bg-[#5F151B] dark:bg-[#D4AF37] dark:hover:bg-[#C5951A] text-[#FAF7F2] dark:text-[#141210] text-xs uppercase tracking-[0.18em] font-bold px-8 py-3.5 rounded-full transition-all"
          >
            Browse Collection
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 sm:gap-10 items-start">
          {/* Bag Items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => (
              <div
                key={item.productId}
                className="bg-white dark:bg-[#171412] rounded-2xl border border-stone-200/80 dark:border-stone-800 p-4 sm:p-5 flex flex-col sm:flex-row gap-4 sm:gap-5 items-center transition-colors duration-300"
              >
                <div className="w-24 h-24 rounded-xl bg-stone-100 dark:bg-[#24201D] overflow-hidden flex-shrink-0">
                  {item.image ? (
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-stone-400">
                      No Image
                    </div>
                  )}
                </div>

                <div className="flex-grow text-center sm:text-left">
                  <span className="text-[10px] uppercase tracking-[0.18em] text-[#8C6D46] dark:text-[#D4AF37] font-semibold">
                    {item.category}
                  </span>
                  <h3 className="font-serif text-xl font-semibold text-[#1C1917] dark:text-[#F5EFE6]">
                    {item.name}
                  </h3>
                  <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
                    {item.startDate} to {item.endDate} ({item.days}{' '}
                    {item.days === 1 ? 'day' : 'days'})
                  </p>
                </div>

                <div className="text-center sm:text-right">
                  <p className="text-lg font-bold text-[#1C1917] dark:text-[#F5EFE6]">
                    ₹{item.subtotal}
                  </p>
                  <button
                    onClick={() => dispatch(removeFromCart(item.productId))}
                    className="text-xs text-red-700 dark:text-red-400 hover:underline mt-1"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Reservation Details Form (Member or Guest) */}
          <form
            onSubmit={handleCheckout}
            className="bg-white dark:bg-[#171412] rounded-2xl border border-stone-200/80 dark:border-stone-800 p-6 sm:p-7 shadow-sm space-y-5 transition-colors duration-300"
          >
            <h2 className="font-serif text-2xl font-semibold text-[#1C1917] dark:text-[#F5EFE6]">
              Reservation Details
            </h2>

            {userInfo ? (
              <p className="text-xs text-emerald-700 dark:text-emerald-400 -mt-3">
                Signed in as <strong>{userInfo.name}</strong> — this reservation will be saved to My
                Bookings.
              </p>
            ) : (
              <p className="text-xs text-stone-500 dark:text-stone-400 -mt-3">
                No account needed.{' '}
                <Link
                  to="/signin"
                  state={{ from: '/cart' }}
                  className="text-[#7A1C24] dark:text-[#D4AF37] font-semibold hover:underline"
                >
                  Sign in
                </Link>{' '}
                to save your booking history.
              </p>
            )}

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-1.5">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Priya Nair"
                className="w-full px-4 py-2.5 text-sm bg-[#FAF7F2] dark:bg-[#1F1B18] text-[#1C1917] dark:text-[#F5EFE6] placeholder-stone-400 border border-stone-300 dark:border-stone-700 rounded-lg focus:outline-none focus:border-[#7A1C24] dark:focus:border-[#D4AF37]"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-1.5">
                Phone / WhatsApp Number *
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="9876543210"
                className="w-full px-4 py-2.5 text-sm bg-[#FAF7F2] dark:bg-[#1F1B18] text-[#1C1917] dark:text-[#F5EFE6] placeholder-stone-400 border border-stone-300 dark:border-stone-700 rounded-lg focus:outline-none focus:border-[#7A1C24] dark:focus:border-[#D4AF37]"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-1.5">
                Email (Optional)
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="priya@example.com"
                className="w-full px-4 py-2.5 text-sm bg-[#FAF7F2] dark:bg-[#1F1B18] text-[#1C1917] dark:text-[#F5EFE6] placeholder-stone-400 border border-stone-300 dark:border-stone-700 rounded-lg focus:outline-none focus:border-[#7A1C24] dark:focus:border-[#D4AF37]"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-1.5">
                Preferred Payment Mode
              </label>
              <select
                value={paymentMode}
                onChange={(e) => setPaymentMode(e.target.value)}
                className="w-full px-4 py-2.5 text-sm bg-[#FAF7F2] dark:bg-[#1F1B18] text-[#1C1917] dark:text-[#F5EFE6] border border-stone-300 dark:border-stone-700 rounded-lg focus:outline-none focus:border-[#7A1C24] dark:focus:border-[#D4AF37]"
              >
                <option value="UPI">UPI (At Pickup / Confirmation)</option>
                <option value="CASH">Cash at Boutique</option>
                <option value="CARD">Card at Boutique</option>
                <option value="BANK TRANSFER">Bank Transfer</option>
              </select>
            </div>

            <div className="border-t border-stone-100 dark:border-stone-800 pt-4 flex justify-between items-center">
              <span className="text-xs uppercase tracking-widest text-stone-500 dark:text-stone-400">
                Total Rental
              </span>
              <span className="font-serif text-2xl font-bold text-[#7A1C24] dark:text-[#D4AF37]">
                ₹{totalAmount}
              </span>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#7A1C24] hover:bg-[#5F151B] dark:bg-[#D4AF37] dark:hover:bg-[#C5951A] text-[#FAF7F2] dark:text-[#141210] text-xs uppercase tracking-[0.2em] font-bold py-4 rounded-full transition-all shadow-md disabled:opacity-60"
            >
              {submitting ? 'Confirming...' : 'Confirm Reservation'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default Cart;