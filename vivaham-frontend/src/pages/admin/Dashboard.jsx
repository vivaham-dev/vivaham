import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import {
  IndianRupee,
  CalendarClock,
  Gem,
  Users,
  Plus,
  List,
  CalendarDays,
  Check,
  X,
  RotateCcw,
  Lock,
  Trash2,
  AlertTriangle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../utils/api';
import AdminCalendar from '../../components/AdminCalendar';

const STATUS_OPTIONS = [
  'PENDING',
  'CONFIRMED',
  'READY FOR COLLECTION',
  'RENTED',
  'RETURNED',
  'COMPLETED',
  'CANCELLED',
];

const STATUS_STYLES = {
  PENDING: 'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800',
  CONFIRMED: 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
  'READY FOR COLLECTION': 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-800 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800',
  RENTED: 'bg-purple-50 dark:bg-purple-950/50 text-purple-800 dark:text-purple-300 border-purple-200 dark:border-purple-800',
  RETURNED: 'bg-sky-50 dark:bg-sky-950/50 text-sky-800 dark:text-sky-300 border-sky-200 dark:border-sky-800',
  COMPLETED: 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border-stone-300 dark:border-stone-700',
  CANCELLED: 'bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800',
};

const formatDate = (d) =>
  new Date(d).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

const Dashboard = () => {
  const { userInfo } = useSelector((state) => state.auth);
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [viewMode, setViewMode] = useState('table');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!userInfo || userInfo.role !== 'ADMIN') {
      navigate('/', { replace: true });
      return;
    }

    const fetchDashboardData = async () => {
      try {
        const [statsRes, bookingsRes, productsRes] = await Promise.all([
          api.get('/api/admin/dashboard'),
          api.get('/api/admin/bookings'),
          api.get('/api/products'),
        ]);
        setStats(statsRes.data);
        setBookings(bookingsRes.data);
        setProducts(productsRes.data);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to load dashboard.');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [userInfo, navigate]);

  const handleStatusChange = async (bookingId, newStatus) => {
    try {
      await api.put(`/api/bookings/${bookingId}/status`, { status: newStatus });
      const updatedList = bookings.map((b) =>
        b._id === bookingId ? { ...b, bookingStatus: newStatus } : b
      );
      setBookings(updatedList);

      const activeCount = updatedList.filter((b) =>
        ['PENDING', 'CONFIRMED', 'READY FOR COLLECTION', 'RENTED'].includes(b.bookingStatus)
      ).length;
      setStats((prev) => (prev ? { ...prev, activeBookings: activeCount } : prev));

      const labelMap = {
        CONFIRMED: 'Approved & Booked!',
        CANCELLED: 'Rejected — piece released back to vault.',
        RETURNED: 'Marked as Returned to Vault.',
        COMPLETED: 'Transaction Closed.',
      };
      toast.success(labelMap[newStatus] || `Status updated to ${newStatus}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update status.');
    }
  };

  const handleDeleteProduct = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/api/products/${deleteTarget.product._id}`);
      const updatedProducts = products.filter((p) => p._id !== deleteTarget.product._id);
      setProducts(updatedProducts);
      setStats((prev) =>
        prev ? { ...prev, totalProducts: updatedProducts.length } : prev
      );
      toast.success(`"${deleteTarget.product.name}" removed from vault.`);
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete piece.');
    } finally {
      setDeleting(false);
    }
  };

  // Compute live vault availability per product
  const getProductVaultStatus = (product) => {
    const activeForProduct = bookings.filter(
      (b) =>
        ['PENDING', 'CONFIRMED', 'READY FOR COLLECTION', 'RENTED'].includes(b.bookingStatus) &&
        b.items?.some((item) => item.productId === product._id || item.productId?._id === product._id)
    );

    if (activeForProduct.length === 0) {
      return { state: 'AVAILABLE', label: 'Available in Vault', detail: 'Ready for booking' };
    }

    const latest = activeForProduct[0];
    const matchingItem = latest.items.find(
      (item) => item.productId === product._id || item.productId?._id === product._id
    );
    const guestName = latest.guestDetails?.name || 'Customer';

    if (latest.bookingStatus === 'PENDING') {
      return {
        state: 'PENDING',
        label: 'On Hold (Approval Needed)',
        detail: `${guestName} • ${formatDate(matchingItem.startDate)} – ${formatDate(matchingItem.endDate)}`,
      };
    }

    return {
      state: 'BOOKED',
      label: latest.bookingStatus === 'RENTED' ? 'Out on Rental' : 'Booked',
      detail: `${guestName} • Due back ${formatDate(matchingItem.endDate)}`,
    };
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 animate-pulse space-y-8">
        <div className="h-10 bg-stone-200 dark:bg-stone-800 rounded w-64" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 bg-stone-200 dark:bg-stone-800 rounded-2xl" />
          ))}
        </div>
        <div className="h-80 bg-stone-200 dark:bg-stone-800 rounded-2xl" />
      </div>
    );
  }

  const filteredBookings =
    statusFilter === 'ALL'
      ? bookings
      : bookings.filter((b) => b.bookingStatus === statusFilter);

  const kpiCards = [
    {
      label: 'Total Revenue',
      value: `₹${stats?.totalRevenue || 0}`,
      icon: IndianRupee,
      accent: 'text-[#7A1C24] dark:text-[#D4AF37] bg-[#7A1C24]/10 dark:bg-[#D4AF37]/15',
    },
    {
      label: 'Active Bookings',
      value: stats?.activeBookings || 0,
      icon: CalendarClock,
      accent: 'text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50',
    },
    {
      label: 'Vault Pieces',
      value: products.length || stats?.totalProducts || 0,
      icon: Gem,
      accent: 'text-[#8C6D46] dark:text-[#D4AF37] bg-[#C5A059]/15 dark:bg-[#D4AF37]/15',
    },
    {
      label: 'Registered Users',
      value: stats?.totalCustomers || 0,
      icon: Users,
      accent: 'text-stone-700 dark:text-stone-300 bg-stone-100 dark:bg-stone-800',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12 space-y-8 sm:space-y-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-[#8C6D46] dark:text-[#D4AF37]">
            Concierge Overview
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] dark:text-[#F5EFE6] mt-1">
            Admin Dashboard
          </h1>
        </div>
        <Link
          to="/admin/product/create"
          className="inline-flex items-center justify-center gap-2 bg-[#7A1C24] hover:bg-[#5F151B] dark:bg-[#D4AF37] dark:hover:bg-[#C5951A] text-[#FAF7F2] dark:text-[#141210] text-xs uppercase tracking-[0.18em] font-bold px-6 py-3.5 rounded-full transition-all shadow-md"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Piece</span>
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {kpiCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.06 }}
              className="bg-white dark:bg-[#171412] rounded-2xl border border-stone-200/80 dark:border-stone-800 p-4 sm:p-6 shadow-2xs flex items-center justify-between transition-colors duration-300"
            >
              <div>
                <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.16em] text-stone-400 font-semibold">
                  {card.label}
                </p>
                <p className="font-serif text-2xl sm:text-3xl font-bold text-[#1C1917] dark:text-[#F5EFE6] mt-1.5 sm:mt-2">
                  {card.value}
                </p>
              </div>
              <div
                className={`w-10 h-10 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center flex-shrink-0 ${card.accent}`}
              >
                <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Live Vault Piece Status (Available vs On Hold vs Booked) */}
      <div className="bg-white dark:bg-[#171412] rounded-2xl border border-stone-200/80 dark:border-stone-800 p-5 sm:p-6 shadow-2xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#8C6D46] dark:text-[#D4AF37] font-semibold">
              Live Inventory Status
            </p>
            <h2 className="font-serif text-2xl font-semibold text-[#1C1917] dark:text-[#F5EFE6]">
              Vault Pieces
            </h2>
          </div>
        </div>

        {products.length === 0 ? (
          <div className="py-10 text-center rounded-xl bg-[#FAF7F2] dark:bg-[#1F1B18] border border-dashed border-stone-300 dark:border-stone-700">
            <p className="text-sm text-stone-500 dark:text-stone-400">
              No pieces in the vault yet. Click <span className="font-semibold text-[#7A1C24] dark:text-[#D4AF37]">+ Add New Piece</span> to add your bridal collection.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {products.map((product) => {
              const vault = getProductVaultStatus(product);
              return (
                <div
                  key={product._id}
                  className="flex items-center gap-3.5 p-3.5 rounded-xl bg-[#FAF7F2] dark:bg-[#1F1B18] border border-stone-200/80 dark:border-stone-800 group"
                >
                  <div className="w-14 h-14 rounded-lg bg-stone-200 dark:bg-stone-800 overflow-hidden flex-shrink-0">
                    {product.images?.[0] ? (
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[10px] text-stone-400">
                        No Img
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-grow">
                    <p className="font-serif text-base font-semibold text-[#1C1917] dark:text-[#F5EFE6] truncate">
                      {product.name}
                    </p>
                    <span
                      className={`inline-block mt-1 text-[10px] uppercase tracking-[0.14em] font-bold px-2.5 py-0.5 rounded-full border ${
                        vault.state === 'AVAILABLE'
                          ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                          : vault.state === 'PENDING'
                          ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                          : 'bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800'
                      }`}
                    >
                      {vault.label}
                    </span>
                    <p className="text-[11px] text-stone-500 dark:text-stone-400 truncate mt-1">
                      {vault.detail}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget({ product, vault })}
                    title={`Delete ${product.name}`}
                    className="p-2 rounded-lg text-stone-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors flex-shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Reservations Section */}
      <div className="bg-white dark:bg-[#171412] rounded-2xl border border-stone-200/80 dark:border-stone-800 shadow-2xs overflow-hidden transition-colors duration-300">
        <div className="px-5 sm:px-6 py-5 border-b border-stone-100 dark:border-stone-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <h2 className="font-serif text-2xl font-semibold text-[#1C1917] dark:text-[#F5EFE6]">
              Reservations
            </h2>

            <div className="inline-flex bg-[#FAF7F2] dark:bg-[#1F1B18] p-1 rounded-full border border-stone-200 dark:border-stone-700">
              <button
                onClick={() => setViewMode('table')}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  viewMode === 'table'
                    ? 'bg-[#7A1C24] dark:bg-[#D4AF37] text-[#FAF7F2] dark:text-[#141210] shadow-xs'
                    : 'text-stone-600 dark:text-stone-300 hover:text-[#1C1917] dark:hover:text-white'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span>List</span>
              </button>
              <button
                onClick={() => setViewMode('calendar')}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  viewMode === 'calendar'
                    ? 'bg-[#7A1C24] dark:bg-[#D4AF37] text-[#FAF7F2] dark:text-[#141210] shadow-xs'
                    : 'text-stone-600 dark:text-stone-300 hover:text-[#1C1917] dark:hover:text-white'
                }`}
              >
                <CalendarDays className="w-3.5 h-3.5" />
                <span>Calendar</span>
              </button>
            </div>
          </div>

          {viewMode === 'table' && (
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 text-xs uppercase tracking-wider bg-[#FAF7F2] dark:bg-[#1F1B18] text-[#1C1917] dark:text-[#F5EFE6] border border-stone-300 dark:border-stone-700 rounded-full focus:outline-none focus:border-[#7A1C24] dark:focus:border-[#D4AF37]"
            >
              <option value="ALL">Filter: All Statuses</option>
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          )}
        </div>

        {viewMode === 'calendar' ? (
          <AdminCalendar bookings={bookings} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#FAF7F2] dark:bg-[#1F1B18] text-[11px] uppercase tracking-[0.16em] text-stone-500 dark:text-stone-400 border-b border-stone-200/80 dark:border-stone-800">
                  <th className="py-3.5 px-6">Booking ID</th>
                  <th className="py-3.5 px-6">Guest</th>
                  <th className="py-3.5 px-6">Pieces & Rental Dates</th>
                  <th className="py-3.5 px-6">Amount</th>
                  <th className="py-3.5 px-6">Status</th>
                  <th className="py-3.5 px-6">Workflow Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-stone-800/80 text-sm">
                {filteredBookings.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="py-12 text-center text-stone-400">
                      No reservations match this filter.
                    </td>
                  </tr>
                ) : (
                  filteredBookings.map((booking) => (
                    <tr
                      key={booking._id}
                      className="hover:bg-[#FAF7F2]/60 dark:hover:bg-[#1F1B18]/60 transition-colors"
                    >
                      <td className="py-4 px-6 font-bold text-[#1C1917] dark:text-[#F5EFE6]">
                        {booking.bookingNumber}
                      </td>
                      <td className="py-4 px-6">
                        <p className="font-semibold text-[#1C1917] dark:text-[#F5EFE6]">
                          {booking.guestDetails?.name || booking.userId?.name || 'Guest'}
                        </p>
                        {booking.guestDetails?.phone && (
                          <p className="text-xs text-stone-400">{booking.guestDetails.phone}</p>
                        )}
                      </td>
                      <td className="py-4 px-6">
                        <div className="space-y-1">
                          {booking.items?.map((item, idx) => (
                            <div key={idx} className="text-xs">
                              <span className="font-semibold text-[#1C1917] dark:text-[#F5EFE6]">
                                {item.productName}
                              </span>
                              <p className="text-[11px] text-stone-500 dark:text-stone-400">
                                {formatDate(item.startDate)} → {formatDate(item.endDate)}
                              </p>
                            </div>
                          ))}
                        </div>
                      </td>
                      <td className="py-4 px-6 font-semibold text-[#1C1917] dark:text-[#F5EFE6]">
                        ₹{booking.totalAmount}
                      </td>
                      <td className="py-4 px-6">
                        <span
                          className={`inline-block text-[10px] uppercase tracking-[0.14em] font-bold px-3 py-1 rounded-full border ${
                            STATUS_STYLES[booking.bookingStatus] ||
                            'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300'
                          }`}
                        >
                          {booking.bookingStatus === 'CONFIRMED'
                            ? 'BOOKED (APPROVED)'
                            : booking.bookingStatus}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex flex-wrap items-center gap-2">
                          {/* Step 1: Approve or Reject a Pending Hold */}
                          {booking.bookingStatus === 'PENDING' && (
                            <>
                              <button
                                onClick={() => handleStatusChange(booking._id, 'CONFIRMED')}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>Approve</span>
                              </button>
                              <button
                                onClick={() => handleStatusChange(booking._id, 'CANCELLED')}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-600/15 hover:bg-red-600/25 text-red-700 dark:text-red-400 text-xs font-semibold transition-colors"
                              >
                                <X className="w-3.5 h-3.5" />
                                <span>Reject</span>
                              </button>
                            </>
                          )}

                          {/* Step 2: Mark Booked/Rented Piece as Returned */}
                          {['CONFIRMED', 'READY FOR COLLECTION', 'RENTED'].includes(
                            booking.bookingStatus
                          ) && (
                            <button
                              onClick={() => handleStatusChange(booking._id, 'RETURNED')}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold transition-colors"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span>Mark Returned</span>
                            </button>
                          )}

                          {/* Step 3: Close Transaction after Return */}
                          {booking.bookingStatus === 'RETURNED' && (
                            <button
                              onClick={() => handleStatusChange(booking._id, 'COMPLETED')}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#7A1C24] dark:bg-[#D4AF37] text-[#FAF7F2] dark:text-[#141210] text-xs font-bold transition-colors"
                            >
                              <Lock className="w-3.5 h-3.5" />
                              <span>Close Transaction</span>
                            </button>
                          )}

                          {/* Manual status dropdown override */}
                          <select
                            value={booking.bookingStatus}
                            onChange={(e) => handleStatusChange(booking._id, e.target.value)}
                            className="px-2.5 py-1.5 text-xs bg-white dark:bg-[#1F1B18] text-stone-600 dark:text-stone-300 border border-stone-300 dark:border-stone-700 rounded-lg focus:outline-none focus:border-[#7A1C24] dark:focus:border-[#D4AF37]"
                          >
                            {STATUS_OPTIONS.map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md rounded-2xl bg-white dark:bg-[#171412] border border-stone-200 dark:border-stone-800 p-6 shadow-2xl space-y-5"
            >
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-400 flex items-center justify-center flex-shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-serif text-xl font-semibold text-[#1C1917] dark:text-[#F5EFE6]">
                    Remove Piece from Vault?
                  </h3>
                  <p className="text-sm text-stone-500 dark:text-stone-400 mt-1">
                    Are you sure you want to permanently delete{' '}
                    <span className="font-semibold text-[#1C1917] dark:text-[#F5EFE6]">
                      {deleteTarget.product.name}
                    </span>
                    ? This action cannot be undone.
                  </p>
                </div>
              </div>

              {deleteTarget.vault.state !== 'AVAILABLE' && (
                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300">
                  <strong>Heads up:</strong> This piece currently shows status{' '}
                  <span className="font-semibold">{deleteTarget.vault.label}</span> (
                  {deleteTarget.vault.detail}).
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => setDeleteTarget(null)}
                  className="px-4 py-2.5 rounded-full text-xs uppercase tracking-[0.14em] font-semibold text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={handleDeleteProduct}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs uppercase tracking-[0.14em] font-bold bg-red-600 hover:bg-red-700 text-white transition-colors disabled:opacity-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{deleting ? 'Deleting...' : 'Yes, Delete'}</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Dashboard;