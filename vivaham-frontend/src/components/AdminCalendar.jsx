import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Phone, Gem } from 'lucide-react';

const DAYS_OF_WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const toMidnight = (d) => {
  const date = new Date(d);
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
};

const formatShortDate = (d) =>
  new Date(d).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

const AdminCalendar = ({ bookings }) => {
  const today = new Date();
  const [currentMonth, setCurrentMonth] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1)
  );
  const [selectedDate, setSelectedDate] = useState(toMidnight(today));

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const prevMonth = () => setCurrentMonth(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentMonth(new Date(year, month + 1, 1));
  const goToToday = () => {
    const now = new Date();
    setCurrentMonth(new Date(now.getFullYear(), now.getMonth(), 1));
    setSelectedDate(toMidnight(now));
  };

  const getBookingsForDate = (dateObj) => {
    const target = toMidnight(dateObj).getTime();
    return bookings.filter((booking) => {
      if (booking.items && booking.items.length > 0) {
        return booking.items.some((item) => {
          const start = toMidnight(item.startDate).getTime();
          const end = toMidnight(item.endDate).getTime();
          return target >= start && target <= end;
        });
      }
      const start = toMidnight(booking.startDate).getTime();
      const end = toMidnight(booking.endDate).getTime();
      return target >= start && target <= end;
    });
  };

  const selectedDayBookings = useMemo(
    () => getBookingsForDate(selectedDate),
    [selectedDate, bookings]
  );

  const monthLabel = currentMonth.toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  });

  const cells = [];
  for (let i = 0; i < firstDayOfMonth; i++) cells.push(null);
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push(new Date(year, month, day));
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-4 sm:p-6">
      {/* Left: Monthly Grid */}
      <div className="lg:col-span-2">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-serif text-2xl font-semibold text-[#1C1917] dark:text-[#F5EFE6]">
            {monthLabel}
          </h3>
          <div className="flex items-center gap-2">
            <button
              onClick={goToToday}
              className="px-3.5 py-1.5 text-[11px] uppercase tracking-[0.15em] font-semibold text-stone-600 dark:text-stone-300 bg-[#FAF7F2] dark:bg-[#1F1B18] border border-stone-300 dark:border-stone-700 rounded-full hover:border-[#7A1C24] dark:hover:border-[#D4AF37] transition-colors"
            >
              Today
            </button>
            <button
              onClick={prevMonth}
              className="p-2 rounded-full border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={nextMonth}
              className="p-2 rounded-full border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Weekday Headers */}
        <div className="grid grid-cols-7 gap-1.5 sm:gap-2 mb-2 text-center">
          {DAYS_OF_WEEK.map((day) => (
            <div
              key={day}
              className="text-[10px] sm:text-[11px] uppercase tracking-[0.14em] font-semibold text-stone-400 py-1"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Date Cells */}
        <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
          {cells.map((dateObj, idx) => {
            if (!dateObj) {
              return (
                <div
                  key={`empty-${idx}`}
                  className="h-16 sm:h-24 rounded-xl bg-stone-50/50 dark:bg-[#141110]/60"
                />
              );
            }

            const dayBookings = getBookingsForDate(dateObj);
            const isSelected = toMidnight(dateObj).getTime() === selectedDate.getTime();
            const isToday = toMidnight(dateObj).getTime() === toMidnight(today).getTime();

            const hasActive = dayBookings.some((b) =>
              ['PENDING', 'CONFIRMED', 'READY FOR COLLECTION', 'RENTED'].includes(b.bookingStatus)
            );

            return (
              <button
                key={dateObj.toISOString()}
                onClick={() => setSelectedDate(toMidnight(dateObj))}
                className={`h-16 sm:h-24 p-1.5 sm:p-2 rounded-xl border text-left flex flex-col justify-between transition-all ${
                  isSelected
                    ? 'border-[#7A1C24] dark:border-[#D4AF37] bg-[#7A1C24]/5 dark:bg-[#D4AF37]/10 ring-2 ring-[#7A1C24]/20 dark:ring-[#D4AF37]/25'
                    : 'border-stone-200/80 dark:border-stone-800 bg-white dark:bg-[#1F1B18] hover:border-[#C5A059]'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span
                    className={`text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center ${
                      isToday
                        ? 'bg-[#7A1C24] dark:bg-[#D4AF37] text-[#FAF7F2] dark:text-[#141210]'
                        : isSelected
                        ? 'text-[#7A1C24] dark:text-[#D4AF37]'
                        : 'text-stone-700 dark:text-stone-200'
                    }`}
                  >
                    {dateObj.getDate()}
                  </span>
                  {dayBookings.length > 0 && (
                    <span
                      className={`w-2 h-2 rounded-full ${
                        hasActive ? 'bg-[#7A1C24] dark:bg-[#D4AF37]' : 'bg-stone-400'
                      }`}
                    />
                  )}
                </div>

                <div className="hidden sm:block space-y-1 overflow-hidden w-full">
                  {dayBookings.slice(0, 2).map((b) => (
                    <div
                      key={b._id}
                      className={`text-[10px] font-semibold px-1.5 py-0.5 rounded truncate ${
                        b.bookingStatus === 'COMPLETED' || b.bookingStatus === 'RETURNED'
                          ? 'bg-stone-100 dark:bg-stone-800 text-stone-500 dark:text-stone-400'
                          : b.bookingStatus === 'PENDING'
                          ? 'bg-amber-100 dark:bg-amber-950/70 text-amber-900 dark:text-amber-300'
                          : 'bg-[#7A1C24]/15 dark:bg-[#D4AF37]/20 text-[#7A1C24] dark:text-[#F5E6C8]'
                      }`}
                    >
                      {b.bookingNumber}
                    </div>
                  ))}
                  {dayBookings.length > 2 && (
                    <div className="text-[10px] text-stone-400 font-semibold pl-1">
                      +{dayBookings.length - 2} more
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-5 mt-5 pt-4 border-t border-stone-100 dark:border-stone-800 text-[11px] text-stone-500 dark:text-stone-400">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> Pending
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#7A1C24] dark:bg-[#D4AF37]" /> Confirmed / Rented
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-stone-300 dark:bg-stone-600" /> Returned / Completed
          </span>
        </div>
      </div>

      {/* Right: Selected Day Details */}
      <div className="bg-[#FAF7F2] dark:bg-[#1F1B18] rounded-2xl border border-stone-200/80 dark:border-stone-800 p-5 flex flex-col">
        <div className="flex items-center gap-2 pb-4 border-b border-stone-200/80 dark:border-stone-800">
          <CalendarIcon className="w-4 h-4 text-[#7A1C24] dark:text-[#D4AF37]" />
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#8C6D46] dark:text-[#D4AF37] font-semibold">
              Schedule For
            </p>
            <h4 className="font-serif text-xl font-semibold text-[#1C1917] dark:text-[#F5EFE6]">
              {selectedDate.toLocaleDateString('en-IN', {
                weekday: 'short',
                day: '2-digit',
                month: 'long',
                year: 'numeric',
              })}
            </h4>
          </div>
        </div>

        <div className="mt-4 space-y-3 overflow-y-auto max-h-[520px] pr-1">
          {selectedDayBookings.length === 0 ? (
            <div className="text-center py-12 text-stone-400 text-sm">
              No jewellery reserved on this date.
            </div>
          ) : (
            selectedDayBookings.map((booking) => (
              <motion.div
                key={booking._id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white dark:bg-[#171412] rounded-xl p-4 border border-stone-200/80 dark:border-stone-800 shadow-2xs space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-[#1C1917] dark:text-[#F5EFE6]">
                    {booking.bookingNumber}
                  </span>
                  <span className="text-[10px] uppercase tracking-wider font-bold px-2.5 py-0.5 rounded-full bg-[#7A1C24]/10 dark:bg-[#D4AF37]/15 text-[#7A1C24] dark:text-[#D4AF37]">
                    {booking.bookingStatus}
                  </span>
                </div>

                <div className="text-xs text-stone-600 dark:text-stone-300 space-y-1">
                  <p className="font-semibold text-[#1C1917] dark:text-[#F5EFE6]">
                    {booking.guestDetails?.name || booking.userId?.name || 'Guest'}
                  </p>
                  {booking.guestDetails?.phone && (
                    <p className="flex items-center gap-1.5 text-stone-500 dark:text-stone-400">
                      <Phone className="w-3 h-3" /> {booking.guestDetails.phone}
                    </p>
                  )}
                </div>

                <div className="pt-2 border-t border-stone-100 dark:border-stone-800 space-y-1.5">
                  {booking.items?.map((item, idx) => (
                    <div key={idx} className="text-xs">
                      <p className="font-medium text-[#1C1917] dark:text-[#F5EFE6] flex items-center gap-1.5">
                        <Gem className="w-3 h-3 text-[#C5A059]" /> {item.productName}
                      </p>
                      <p className="text-[11px] text-stone-400 pl-4.5">
                        {formatShortDate(item.startDate)} → {formatShortDate(item.endDate)}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="pt-2 border-t border-stone-100 dark:border-stone-800 flex justify-between items-center text-xs">
                  <span className="text-stone-400">Total Rental</span>
                  <span className="font-bold text-[#7A1C24] dark:text-[#D4AF37]">
                    ₹{booking.totalAmount}
                  </span>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminCalendar;