import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { Calendar, Gem, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../utils/api';

const STATUS_STYLES = {
  PENDING: 'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800',
  CONFIRMED: 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
  'READY FOR COLLECTION': 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-800 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800',
  RENTED: 'bg-purple-50 dark:bg-purple-950/50 text-purple-800 dark:text-purple-300 border-purple-200 dark:border-purple-800',
  RETURNED: 'bg-sky-50 dark:bg-sky-950/50 text-sky-800 dark:text-sky-300 border-sky-200 dark:border-sky-800',
  COMPLETED: 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border-stone-300 dark:border-stone-700',
};

const formatDate = (d) =>
  new Date(d).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

const MyBookings = () => {
  const { userInfo } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userInfo) {
      navigate('/signin', { state: { from: '/my-bookings' }, replace: true });
      return;
    }

    const fetchMyBookings = async () => {
      try {
        const { data } = await api.get('/api/bookings/my');
        setBookings(data);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Unable to load your bookings.');
      } finally {
        setLoading(false);
      }
    };

    fetchMyBookings();
  }, [userInfo, navigate]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <div className="mb-8 sm:mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-[#8C6D46] dark:text-[#D4AF37]">
            Member Vault
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] dark:text-[#F5EFE6] mt-1">
            My Bookings
          </h1>
          <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
            Signed in as {userInfo?.name} ({userInfo?.email})
          </p>
        </div>
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] font-semibold text-[#7A1C24] dark:text-[#D4AF37] hover:underline"
        >
          <span>Explore Collection</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {loading ? (
        <div className="space-y-4 animate-pulse">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-36 bg-stone-200 dark:bg-stone-800 rounded-2xl" />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="bg-white dark:bg-[#171412] rounded-2xl border border-stone-200/80 dark:border-stone-800 p-12 text-center">
          <p className="font-serif text-2xl text-stone-700 dark:text-stone-200">
            No reservations yet.
          </p>
          <p className="text-sm text-stone-500 dark:text-stone-400 mt-2">
            Any bridal pieces you reserve while signed in will appear here automatically.
          </p>
          <Link
            to="/"
            className="inline-block mt-6 bg-[#7A1C24] hover:bg-[#5F151B] dark:bg-[#D4AF37] dark:hover:bg-[#C5951A] text-[#FAF7F2] dark:text-[#141210] text-xs uppercase tracking-[0.18em] font-bold px-8 py-3.5 rounded-full transition-all"
          >
            Browse Collection
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {bookings.map((booking, idx) => (
            <motion.div
              key={booking._id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="bg-white dark:bg-[#171412] rounded-2xl border border-stone-200/80 dark:border-stone-800 p-5 sm:p-6 shadow-2xs space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 dark:border-stone-800 pb-4">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-stone-400">
                    Booking ID
                  </p>
                  <h2 className="font-serif text-2xl font-bold text-[#1C1917] dark:text-[#F5EFE6]">
                    {booking.bookingNumber}
                  </h2>
                </div>
                <span
                  className={`text-[10px] uppercase tracking-[0.15em] font-bold px-3.5 py-1.5 rounded-full border ${
                    STATUS_STYLES[booking.bookingStatus] ||
                    'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300'
                  }`}
                >
                  {booking.bookingStatus}
                </span>
              </div>

              <div className="space-y-2.5">
                {booking.items?.map((item, i) => (
                  <div
                    key={i}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-sm"
                  >
                    <div className="flex items-center gap-2">
                      <Gem className="w-4 h-4 text-[#C5A059] flex-shrink-0" />
                      <span className="font-semibold text-[#1C1917] dark:text-[#F5EFE6]">
                        {item.productName}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-stone-500 dark:text-stone-400 pl-6 sm:pl-0">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {formatDate(item.startDate)} → {formatDate(item.endDate)}
                      </span>
                      <span className="font-bold text-[#1C1917] dark:text-[#F5EFE6]">
                        ₹{item.subtotal}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-stone-100 dark:border-stone-800 flex justify-between items-center text-sm">
                <span className="text-xs text-stone-400">
                  Booked on {formatDate(booking.createdAt)} • {booking.paymentMode}
                </span>
                <span className="font-serif text-xl font-bold text-[#7A1C24] dark:text-[#D4AF37]">
                  ₹{booking.totalAmount}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyBookings;