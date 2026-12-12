import { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../utils/api';

const STATUS_STEPS = [
  'PENDING',
  'CONFIRMED',
  'READY FOR COLLECTION',
  'RENTED',
  'RETURNED',
  'COMPLETED',
];

const TrackBooking = () => {
  const [bookingNumber, setBookingNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [booking, setBooking] = useState(null);

  const handleTrack = async (e) => {
    e.preventDefault();
    setLoading(true);
    setBooking(null);

    try {
      const { data } = await api.post('/api/bookings/track', {
        bookingNumber,
        phone,
      });
      setBooking(data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking not found.');
    } finally {
      setLoading(false);
    }
  };

  const currentStepIndex = booking ? STATUS_STEPS.indexOf(booking.bookingStatus) : -1;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <div className="text-center mb-10">
        <p className="text-xs uppercase tracking-[0.25em] text-[#8C6D46] dark:text-[#D4AF37]">
          Concierge
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] dark:text-[#F5EFE6] mt-1">
          Track Your Reservation
        </h1>
        <p className="text-sm text-stone-500 dark:text-stone-400 mt-2">
          Enter your Booking ID and registered phone number to check live status.
        </p>
      </div>

      <form
        onSubmit={handleTrack}
        className="bg-white dark:bg-[#171412] rounded-2xl border border-stone-200/80 dark:border-stone-800 p-5 sm:p-8 shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-4 transition-colors duration-300"
      >
        <input
          type="text"
          required
          value={bookingNumber}
          onChange={(e) => setBookingNumber(e.target.value)}
          placeholder="Booking ID (e.g. JR6750)"
          className="px-4 py-3 text-sm bg-[#FAF7F2] dark:bg-[#1F1B18] text-[#1C1917] dark:text-[#F5EFE6] placeholder-stone-400 dark:placeholder-stone-500 border border-stone-300 dark:border-stone-700 rounded-xl focus:outline-none focus:border-[#7A1C24] dark:focus:border-[#D4AF37] uppercase"
        />
        <input
          type="tel"
          required
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Phone Number"
          className="px-4 py-3 text-sm bg-[#FAF7F2] dark:bg-[#1F1B18] text-[#1C1917] dark:text-[#F5EFE6] placeholder-stone-400 dark:placeholder-stone-500 border border-stone-300 dark:border-stone-700 rounded-xl focus:outline-none focus:border-[#7A1C24] dark:focus:border-[#D4AF37]"
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-[#7A1C24] hover:bg-[#5F151B] dark:bg-[#D4AF37] dark:hover:bg-[#C5951A] text-[#FAF7F2] dark:text-[#141210] text-xs uppercase tracking-[0.18em] font-bold py-3.5 sm:py-3 rounded-xl transition-all disabled:opacity-60"
        >
          {loading ? 'Searching...' : 'Track Status'}
        </button>
      </form>

      {booking && (
        <div className="mt-8 bg-white dark:bg-[#171412] rounded-2xl border border-[#C5A059]/60 dark:border-[#D4AF37]/40 p-6 sm:p-8 shadow-sm space-y-6 transition-colors duration-300">
          <div className="flex flex-wrap justify-between items-center gap-4 border-b border-stone-100 dark:border-stone-800 pb-5">
            <div>
              <p className="text-xs uppercase tracking-widest text-stone-400">Booking ID</p>
              <h2 className="font-serif text-3xl font-bold text-[#1C1917] dark:text-[#F5EFE6]">
                {booking.bookingNumber}
              </h2>
            </div>
            <span className="bg-[#7A1C24]/10 dark:bg-[#D4AF37]/15 text-[#7A1C24] dark:text-[#D4AF37] text-xs uppercase tracking-[0.16em] font-bold px-4 py-2 rounded-full">
              {booking.bookingStatus}
            </span>
          </div>

          {/* Status Progress Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2 pt-2">
            {STATUS_STEPS.map((step, idx) => (
              <div key={step} className="text-center">
                <div
                  className={`h-1.5 rounded-full mb-2 ${
                    idx <= currentStepIndex
                      ? 'bg-[#7A1C24] dark:bg-[#D4AF37]'
                      : 'bg-stone-200 dark:bg-stone-800'
                  }`}
                />
                <span
                  className={`text-[10px] uppercase tracking-wider block ${
                    idx <= currentStepIndex
                      ? 'text-[#1C1917] dark:text-[#F5EFE6] font-semibold'
                      : 'text-stone-400 dark:text-stone-600'
                  }`}
                >
                  {step}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-3 pt-4 border-t border-stone-100 dark:border-stone-800">
            {booking.items.map((item, idx) => (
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

          <div className="border-t border-stone-200 dark:border-stone-800 pt-4 flex justify-between items-center text-sm">
            <span className="text-stone-500 dark:text-stone-400">
              Guest:{' '}
              <strong className="text-[#1C1917] dark:text-[#F5EFE6]">
                {booking.guestDetails?.name}
              </strong>
            </span>
            <span className="font-serif text-2xl font-bold text-[#7A1C24] dark:text-[#D4AF37]">
              ₹{booking.totalAmount}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default TrackBooking;