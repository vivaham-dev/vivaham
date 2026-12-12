import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { CalendarX2, CheckCircle2, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { addToCart } from '../store/cartSlice';

const formatShort = (d) =>
  new Date(d).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { items: cartItems } = useSelector((state) => state.cart);

  const [product, setProduct] = useState(null);
  const [availability, setAvailability] = useState({ quantity: 1, bookedRanges: [] });
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);

  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    const fetchProductAndAvailability = async () => {
      try {
        const [prodRes, availRes] = await Promise.all([
          api.get(`/api/products/${id}`),
          api.get(`/api/bookings/availability/${id}`),
        ]);
        setProduct(prodRes.data);
        setAvailability(availRes.data);
      } catch {
        toast.error('Unable to load jewellery details.');
      } finally {
        setLoading(false);
      }
    };
    fetchProductAndAvailability();
  }, [id]);

  // Check if the piece is currently out/booked today
  const currentLiveStatus = useMemo(() => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const activeToday = availability.bookedRanges.filter((r) => {
      const s = new Date(r.startDate);
      const e = new Date(r.endDate);
      s.setHours(0, 0, 0, 0);
      e.setHours(23, 59, 59, 999);
      return now >= s && now <= e;
    });

    if (activeToday.length >= (availability.quantity || 1)) {
      const isBooked = activeToday.some((r) => r.state === 'BOOKED');
      return isBooked ? 'BOOKED' : 'ON_HOLD';
    }
    return 'AVAILABLE';
  }, [availability]);

  // Check if user's chosen dates overlap existing holds/bookings (or their own bag)
  const dateConflict = useMemo(() => {
    if (!startDate || !endDate) return null;
    const selStart = new Date(startDate);
    const selEnd = new Date(endDate);
    if (selEnd < selStart) return 'End date cannot be earlier than start date.';

    const overlapping = availability.bookedRanges.filter((r) => {
      const bStart = new Date(r.startDate);
      const bEnd = new Date(r.endDate);
      return bStart <= selEnd && bEnd >= selStart;
    });

    if (overlapping.length >= (availability.quantity || 1)) {
      const hasConfirmed = overlapping.some((r) => r.state === 'BOOKED');
      return hasConfirmed
        ? 'Already booked for these dates. Please choose different dates.'
        : 'Currently on hold awaiting admin approval for these dates.';
    }

    const alreadyInBag = cartItems.some(
      (item) =>
        item.productId === id &&
        new Date(item.startDate) <= selEnd &&
        new Date(item.endDate) >= selStart
    );
    if (alreadyInBag) {
      return 'You already have this piece in your bag for these dates.';
    }

    return null;
  }, [startDate, endDate, availability, cartItems, id]);

  const calculateSummary = () => {
    if (!startDate || !endDate || !product || dateConflict) return null;
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (end < start) return null;

    const diffTime = Math.abs(end - start);
    const days = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
    return {
      days,
      subtotal: days * product.rentalPrice,
    };
  };

  const summary = calculateSummary();

  const handleAddToBag = () => {
    if (!startDate || !endDate) {
      toast.error('Please select both start and end rental dates.');
      return;
    }
    if (dateConflict) {
      toast.error(dateConflict);
      return;
    }

    dispatch(
      addToCart({
        productId: product._id,
        name: product.name,
        image: product.images?.[0] || '',
        category: product.category,
        rentalPrice: product.rentalPrice,
        securityDeposit: product.securityDeposit || 0,
        quantity: 1,
        startDate,
        endDate,
        days: summary.days,
        subtotal: summary.subtotal,
      })
    );

    toast.success(`Added '${product.name}' to your bag!`);
    navigate('/cart');
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16 animate-pulse grid grid-cols-1 md:grid-cols-2 gap-10">
        <div className="h-[360px] sm:h-[480px] bg-stone-200 dark:bg-stone-800 rounded-2xl" />
        <div className="space-y-4 py-6">
          <div className="h-6 bg-stone-200 dark:bg-stone-800 rounded w-1/4" />
          <div className="h-10 bg-stone-200 dark:bg-stone-800 rounded w-3/4" />
          <div className="h-24 bg-stone-200 dark:bg-stone-800 rounded w-full" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center py-24">
        <p className="font-serif text-2xl text-stone-700 dark:text-stone-300">Piece not found.</p>
        <Link
          to="/"
          className="text-xs uppercase tracking-widest text-[#7A1C24] dark:text-[#D4AF37] underline mt-4 inline-block"
        >
          Return to Collection
        </Link>
      </div>
    );
  }

  const isDisabled = product.status !== 'AVAILABLE' || Boolean(dateConflict);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <Link
        to="/"
        className="text-xs uppercase tracking-[0.18em] text-stone-500 dark:text-stone-400 hover:text-[#7A1C24] dark:hover:text-[#D4AF37] transition-colors inline-block mb-6 sm:mb-8"
      >
        ← Back to Collection
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 items-start">
        {/* Multi-Image Gallery */}
        <div className="space-y-4">
          <div className="aspect-[4/3] bg-stone-100 dark:bg-[#1A1715] rounded-2xl overflow-hidden border border-stone-200/80 dark:border-stone-800 shadow-sm">
            {product.images?.length > 0 ? (
              <img
                src={product.images[activeImage]}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-stone-400 dark:text-stone-500 font-serif italic text-lg">
                Image Coming Soon
              </div>
            )}
          </div>

          {product.images?.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImage(idx)}
                  className={`w-20 h-20 rounded-xl overflow-hidden border-2 flex-shrink-0 transition-all ${
                    activeImage === idx
                      ? 'border-[#7A1C24] dark:border-[#D4AF37] ring-2 ring-[#7A1C24]/20 dark:ring-[#D4AF37]/25'
                      : 'border-stone-200 dark:border-stone-800 opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details & Date Picker */}
        <div className="bg-white dark:bg-[#171412] rounded-2xl border border-stone-200/80 dark:border-stone-800 p-6 sm:p-8 shadow-sm transition-colors duration-300">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] uppercase tracking-[0.22em] font-semibold text-[#8C6D46] dark:text-[#D4AF37]">
              {product.category}
            </span>

            {/* Live Vault Availability Pill */}
            {currentLiveStatus === 'AVAILABLE' ? (
              <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] font-bold px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                <CheckCircle2 className="w-3.5 h-3.5" /> Available
              </span>
            ) : currentLiveStatus === 'ON_HOLD' ? (
              <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] font-bold px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                <Clock className="w-3.5 h-3.5" /> On Hold (Pending Approval)
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] font-bold px-3 py-1 rounded-full bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800">
                <CalendarX2 className="w-3.5 h-3.5" /> Currently Booked
              </span>
            )}
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] dark:text-[#F5EFE6] mt-2">
            {product.name}
          </h1>
          <p className="text-stone-600 dark:text-stone-400 text-sm leading-relaxed mt-3">
            {product.description}
          </p>

          <div className="mt-6 pt-6 border-t border-stone-100 dark:border-stone-800 flex items-baseline justify-between">
            <div>
              <span className="text-3xl font-bold text-[#1C1917] dark:text-[#F5EFE6]">
                ₹{product.rentalPrice}
              </span>
              <span className="text-xs uppercase tracking-wider text-stone-400 ml-1.5">/ day</span>
            </div>
            <div className="text-right">
              <span className="text-xs text-stone-500 dark:text-stone-400">Refundable Deposit</span>
              <p className="text-sm font-semibold text-[#1C1917] dark:text-[#F5EFE6]">
                ₹{product.securityDeposit || 0}
              </p>
            </div>
          </div>

          {/* Reserved / Unavailable Dates Notice */}
          {availability.bookedRanges.length > 0 && (
            <div className="mt-6 bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200/80 dark:border-amber-900/60 rounded-xl p-4">
              <p className="text-[11px] uppercase tracking-[0.16em] font-bold text-amber-800 dark:text-amber-300 mb-2">
                Unavailable Date Windows
              </p>
              <div className="flex flex-wrap gap-2">
                {availability.bookedRanges.map((r, i) => (
                  <span
                    key={i}
                    className="text-xs px-2.5 py-1 rounded-lg bg-white dark:bg-[#1F1B18] border border-amber-200 dark:border-stone-700 text-stone-700 dark:text-stone-300"
                  >
                    {formatShort(r.startDate)} – {formatShort(r.endDate)}{' '}
                    <strong className="text-[10px] uppercase text-[#7A1C24] dark:text-[#D4AF37]">
                      ({r.state === 'ON_HOLD' ? 'On Hold' : 'Booked'})
                    </strong>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Date Selection */}
          <div className="mt-6 bg-[#FAF7F2] dark:bg-[#1F1B18] p-5 rounded-xl border border-stone-200/70 dark:border-stone-800">
            <h3 className="text-xs uppercase tracking-[0.18em] font-bold text-[#1C1917] dark:text-[#F5EFE6] mb-4">
              Select Rental Dates
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-1.5">
                  Start Date
                </label>
                <input
                  type="date"
                  min={today}
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-[#141110] text-[#1C1917] dark:text-[#F5EFE6] border border-stone-300 dark:border-stone-700 rounded-lg focus:outline-none focus:border-[#7A1C24] dark:focus:border-[#D4AF37]"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-1.5">
                  End Date
                </label>
                <input
                  type="date"
                  min={startDate || today}
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-[#141110] text-[#1C1917] dark:text-[#F5EFE6] border border-stone-300 dark:border-stone-700 rounded-lg focus:outline-none focus:border-[#7A1C24] dark:focus:border-[#D4AF37]"
                />
              </div>
            </div>

            {dateConflict && (
              <p className="mt-3 text-xs font-semibold text-red-700 dark:text-red-400">
                {dateConflict}
              </p>
            )}

            {summary && (
              <div className="mt-4 pt-4 border-t border-stone-200 dark:border-stone-700 flex justify-between items-center text-sm">
                <span className="text-stone-600 dark:text-stone-300">
                  {summary.days} {summary.days === 1 ? 'day' : 'days'} × ₹{product.rentalPrice}
                </span>
                <span className="font-bold text-lg text-[#7A1C24] dark:text-[#D4AF37]">
                  ₹{summary.subtotal}
                </span>
              </div>
            )}
          </div>

          <button
            onClick={handleAddToBag}
            disabled={isDisabled}
            className={`w-full mt-6 py-4 rounded-full text-xs uppercase tracking-[0.2em] font-bold transition-all shadow-md ${
              !isDisabled
                ? 'bg-[#7A1C24] hover:bg-[#5F151B] dark:bg-[#D4AF37] dark:hover:bg-[#C5951A] text-[#FAF7F2] dark:text-[#141210]'
                : 'bg-stone-200 dark:bg-stone-800 text-stone-400 cursor-not-allowed'
            }`}
          >
            {product.status !== 'AVAILABLE'
              ? 'Currently Unavailable'
              : dateConflict
              ? 'Dates Unavailable'
              : 'Add to Rental Bag'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;