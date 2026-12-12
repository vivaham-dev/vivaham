import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Search,
  Sparkles,
  CalendarCheck,
  ShieldCheck,
  ArrowRight,
  SlidersHorizontal,
} from 'lucide-react';
import api from '../utils/api';

// High-res luxury gold bridal jewellery backdrop (gracefully falls back to rich dark gradient)
const HERO_BG_URL =
  'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=1800&q=80';

const Catalogue = () => {
  const [products, setProducts] = useState([]);
  const [activeSummary, setActiveSummary] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('featured');

  useEffect(() => {
    const fetchCatalogueData = async () => {
      try {
        const [prodRes, summaryRes] = await Promise.all([
          api.get('/api/products'),
          api.get('/api/bookings/active-summary').catch(() => ({ data: [] })),
        ]);
        setProducts(prodRes.data);
        setActiveSummary(summaryRes.data || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load collection.');
      } finally {
        setLoading(false);
      }
    };

    fetchCatalogueData();
  }, []);

  const categories = useMemo(() => {
    const unique = [...new Set(products.map((p) => p.category).filter(Boolean))];
    return ['All', ...unique];
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products
      .filter((product) => {
        const matchesCategory =
          selectedCategory === 'All' || product.category === selectedCategory;
        const matchesSearch =
          product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (product.description || '').toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.rentalPrice - b.rentalPrice;
        if (sortBy === 'price-desc') return b.rentalPrice - a.rentalPrice;
        return 0;
      });
  }, [products, selectedCategory, searchQuery, sortBy]);

  const getCardAvailability = (product) => {
    if (product.status !== 'AVAILABLE') {
      return { state: 'UNAVAILABLE', label: 'Unavailable' };
    }

    const now = new Date();
    now.setHours(0, 0, 0, 0);

    const productRanges = activeSummary.filter(
      (r) => r.productId?.toString() === product._id?.toString()
    );

    const activeToday = productRanges.filter((r) => {
      const s = new Date(r.startDate);
      const e = new Date(r.endDate);
      s.setHours(0, 0, 0, 0);
      e.setHours(23, 59, 59, 999);
      return now >= s && now <= e;
    });

    if (activeToday.length >= (product.quantity || 1)) {
      const isBooked = activeToday.some((r) => r.state === 'BOOKED');
      return isBooked
        ? { state: 'BOOKED', label: 'Booked' }
        : { state: 'ON_HOLD', label: 'On Hold' };
    }

    return { state: 'AVAILABLE', label: 'Available' };
  };

  return (
    <div>
      {/* Full-Bleed Cinematic Hero Section with Background Image */}
      <section className="relative min-h-[78vh] sm:min-h-[82vh] flex items-center justify-center bg-[#141110] text-[#FAF7F2] overflow-hidden">
        {/* Background Photo */}
        <img
          src={HERO_BG_URL}
          alt="Luxury Bridal Jewellery"
          loading="eager"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-45 scale-105"
        />

        {/* Layered Editorial Overlays */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#141110]/80 via-[#141110]/65 to-[#141110]/95" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(212,175,55,0.22),_transparent_50%),radial-gradient(circle_at_bottom_left,_rgba(122,28,36,0.45),_transparent_55%)]" />

        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: 'easeOut' }}
          className="relative max-w-5xl mx-auto px-5 sm:px-6 py-20 text-center"
        >
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-[#D4AF37]/40 text-[10px] sm:text-xs uppercase tracking-[0.28em] text-[#F5E6C8] mb-6">
            <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>Heritage Bridal & Temple Vault</span>
          </span>

          <h1 className="font-serif text-4xl sm:text-6xl md:text-7xl font-semibold tracking-tight leading-[1.06] drop-shadow-sm">
            Timeless Bridal Grandeur,{' '}
            <span className="italic text-[#F5E6C8] font-normal block sm:inline mt-1 sm:mt-0">
              Effortlessly Rented.
            </span>
          </h1>

          <p className="text-stone-200/90 text-sm sm:text-base md:text-lg max-w-2xl mx-auto mt-6 leading-relaxed">
            Reserve handcrafted bridal sets, antique temple bangles, and heirloom chokers for your
            wedding dates—instant date-lock confirmation with zero account hassle.
          </p>

          <div className="mt-9 flex flex-col sm:flex-row justify-center gap-3.5 sm:gap-4 max-w-md sm:max-w-none mx-auto">
            <a
              href="#collection"
              className="group inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#D4AF37] to-[#B8860B] hover:from-[#DFBE52] hover:to-[#C5951A] text-[#141110] text-xs uppercase tracking-[0.2em] font-bold px-8 py-4 rounded-full transition-all shadow-xl shadow-black/30"
            >
              <span>Explore Collection</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </a>
            <Link
              to="/track"
              className="inline-flex items-center justify-center bg-white/10 hover:bg-white/15 backdrop-blur-md border border-white/25 hover:border-[#F5E6C8]/60 text-[#FAF7F2] text-xs uppercase tracking-[0.2em] font-semibold px-8 py-4 rounded-full transition-all"
            >
              Track Booking
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Elevated Trust Strip */}
      <div className="bg-white dark:bg-[#171412] border-b border-stone-200/80 dark:border-stone-800/80 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-5 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 text-center text-[11px] sm:text-xs uppercase tracking-[0.16em] text-stone-600 dark:text-stone-300">
          <div className="flex items-center justify-center gap-2">
            <Sparkles className="w-4 h-4 text-[#C5A059] flex-shrink-0" />
            <span>Sanitized Before Every Rental</span>
          </div>
          <div className="flex items-center justify-center gap-2">
            <CalendarCheck className="w-4 h-4 text-[#C5A059] flex-shrink-0" />
            <span>Instant Date-Lock Confirmation</span>
          </div>
          <div className="flex items-center justify-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#C5A059] flex-shrink-0" />
            <span>Transparent Refundable Deposits</span>
          </div>
        </div>
      </div>

      {/* Collection Section */}
      <section id="collection" className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 sm:pt-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8">
          <div>
            <p className="text-[11px] uppercase tracking-[0.25em] text-[#8C6D46] dark:text-[#D4AF37]">
              Curated Vault
            </p>
            <h2 className="font-serif text-3xl sm:text-5xl font-semibold text-[#1C1917] dark:text-[#F5EFE6] mt-1">
              The Bridal Collection
            </h2>
          </div>

          {/* Search & Sort Controls */}
          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-stone-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search necklaces, bangles..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-3 sm:py-2.5 text-sm bg-white dark:bg-[#1A1715] text-[#1C1917] dark:text-[#F5EFE6] placeholder-stone-400 border border-stone-300 dark:border-stone-700 rounded-full focus:outline-none focus:border-[#7A1C24] dark:focus:border-[#D4AF37] w-full transition-colors"
              />
            </div>

            <div className="relative">
              <SlidersHorizontal className="w-3.5 h-3.5 text-stone-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full sm:w-auto pl-10 pr-6 py-3 sm:py-2.5 text-sm bg-white dark:bg-[#1A1715] text-stone-700 dark:text-stone-200 border border-stone-300 dark:border-stone-700 rounded-full focus:outline-none focus:border-[#7A1C24] dark:focus:border-[#D4AF37]"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Horizontal Scrollable Category Pills (Mobile-Friendly) */}
        {!loading && categories.length > 1 && (
          <div className="flex gap-2.5 mb-8 overflow-x-auto pb-2 no-scrollbar">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`flex-shrink-0 px-5 py-2.5 sm:py-2 rounded-full text-xs uppercase tracking-[0.15em] font-semibold transition-all ${
                  selectedCategory === cat
                    ? 'bg-[#7A1C24] dark:bg-[#D4AF37] text-[#FAF7F2] dark:text-[#141210] shadow-md'
                    : 'bg-white dark:bg-[#1A1715] text-stone-600 dark:text-stone-300 border border-stone-200 dark:border-stone-800 hover:border-[#7A1C24]/50 dark:hover:border-[#D4AF37]/50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {error && (
          <div className="text-center py-10 text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/40 rounded-2xl border border-red-200 dark:border-red-900">
            {error}
          </div>
        )}

        {/* Responsive Product Grid: 2 Columns on Mobile, 4 on Desktop */}
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-7">
          {loading ? (
            [...Array(8)].map((_, index) => (
              <div
                key={index}
                className="bg-white dark:bg-[#1A1715] rounded-2xl border border-stone-200/70 dark:border-stone-800 overflow-hidden animate-pulse"
              >
                <div className="h-44 sm:h-72 bg-stone-200 dark:bg-stone-800" />
                <div className="p-3.5 sm:p-5 space-y-3">
                  <div className="h-4 sm:h-5 bg-stone-200 dark:bg-stone-800 rounded w-3/4" />
                  <div className="h-3 sm:h-4 bg-stone-200 dark:bg-stone-800 rounded w-full" />
                  <div className="h-6 sm:h-8 bg-stone-200 dark:bg-stone-800 rounded w-1/2 mt-4" />
                </div>
              </div>
            ))
          ) : filteredProducts.length === 0 ? (
            <div className="col-span-full text-center py-16 text-stone-500 dark:text-stone-400">
              No pieces match your current filter.
            </div>
          ) : (
            filteredProducts.map((product, idx) => {
              const avail = getCardAvailability(product);
              return (
                <motion.div
                  key={product._id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: idx * 0.04 }}
                  whileHover={{ y: -5 }}
                >
                  <Link
                    to={`/product/${product._id}`}
                    className="group bg-white dark:bg-[#1A1715] rounded-2xl border border-stone-200/80 dark:border-stone-800 overflow-hidden hover:shadow-xl dark:hover:shadow-black/50 hover:border-[#C5A059]/70 dark:hover:border-[#D4AF37]/60 transition-all duration-300 flex flex-col h-full"
                  >
                    <div className="h-44 sm:h-72 bg-stone-100 dark:bg-[#24201D] relative overflow-hidden">
                      {product.images?.length > 0 ? (
                        <img
                          src={product.images[0]}
                          alt={product.name}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-stone-400 dark:text-stone-500 font-serif italic text-xs sm:text-base text-center px-2">
                          Image Coming Soon
                        </div>
                      )}

                      {/* Category Badge */}
                      <span className="absolute top-2.5 left-2.5 bg-[#FAF7F2]/90 dark:bg-[#141210]/85 backdrop-blur-sm text-[#1C1917] dark:text-[#F5E6C8] text-[9px] sm:text-[10px] uppercase tracking-[0.14em] font-semibold px-2.5 py-1 rounded-full">
                        {product.category}
                      </span>

                      {/* Live Vault Availability Badge */}
                      {product.status === 'AVAILABLE' && (
                        <span
                          className={`absolute top-2.5 right-2.5 inline-flex items-center gap-1.5 bg-[#FAF7F2]/92 dark:bg-[#141210]/88 backdrop-blur-sm text-[9px] sm:text-[10px] uppercase tracking-[0.12em] font-bold px-2.5 py-1 rounded-full border ${
                            avail.state === 'AVAILABLE'
                              ? 'text-emerald-700 dark:text-emerald-400 border-emerald-500/30'
                              : avail.state === 'ON_HOLD'
                              ? 'text-amber-700 dark:text-amber-300 border-amber-500/30'
                              : 'text-red-700 dark:text-red-400 border-red-500/30'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              avail.state === 'AVAILABLE'
                                ? 'bg-emerald-500'
                                : avail.state === 'ON_HOLD'
                                ? 'bg-amber-500'
                                : 'bg-red-500'
                            }`}
                          />
                          {avail.label}
                        </span>
                      )}

                      {product.status !== 'AVAILABLE' && (
                        <div className="absolute inset-0 bg-black/55 flex items-center justify-center backdrop-blur-[1px]">
                          <span className="bg-white text-[#1C1917] text-[10px] sm:text-xs uppercase tracking-[0.16em] font-bold px-3 py-1 rounded-full">
                            Unavailable
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="p-3.5 sm:p-5 flex flex-col flex-grow">
                      <h3 className="font-serif text-base sm:text-xl font-semibold text-[#1C1917] dark:text-[#F5EFE6] group-hover:text-[#7A1C24] dark:group-hover:text-[#D4AF37] transition-colors truncate">
                        {product.name}
                      </h3>
                      <p className="text-stone-500 dark:text-stone-400 text-[11px] sm:text-xs mt-1 line-clamp-2 leading-relaxed">
                        {product.description}
                      </p>

                      <div className="mt-auto pt-3.5 sm:pt-5 flex items-center justify-between border-t border-stone-100 dark:border-stone-800/80">
                        <div>
                          <span className="text-sm sm:text-lg font-bold text-[#1C1917] dark:text-[#F5EFE6]">
                            ₹{product.rentalPrice}
                          </span>
                          <span className="text-[10px] sm:text-[11px] text-stone-400 ml-0.5 sm:ml-1">
                            /day
                          </span>
                        </div>
                        <span className="text-[10px] sm:text-xs uppercase tracking-[0.12em] font-semibold text-[#7A1C24] dark:text-[#D4AF37] inline-flex items-center gap-1">
                          <span className="hidden sm:inline">
                            {avail.state === 'AVAILABLE' ? 'Reserve' : 'Check Dates'}
                          </span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })
          )}
        </div>
      </section>

      {/* How VIVAHAM Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 mt-20 sm:mt-24">
        <div className="bg-white dark:bg-[#171412] rounded-3xl border border-stone-200/80 dark:border-stone-800 p-7 sm:p-14 shadow-xs transition-colors duration-300">
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
            <p className="text-[11px] uppercase tracking-[0.25em] text-[#8C6D46] dark:text-[#D4AF37]">
              Simple 3-Step Process
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] dark:text-[#F5EFE6] mt-1">
              How Bridal Renting Works
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-8">
            {[
              {
                step: '01',
                title: 'Pick Piece & Dates',
                desc: 'Choose your jewellery, pick your wedding dates, and add to bag—no login or password needed.',
              },
              {
                step: '02',
                title: 'Instant Booking ID',
                desc: 'Enter your name and phone number to get a Booking ID that locks your jewellery immediately.',
              },
              {
                step: '03',
                title: 'Collect & Shine',
                desc: 'Pick up your sanitized pieces from our boutique, celebrate stress-free, and return after the event.',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="p-6 rounded-2xl bg-[#FAF7F2] dark:bg-[#1F1B18] border border-stone-200/70 dark:border-stone-800"
              >
                <span className="font-serif text-4xl font-bold text-[#C5A059]/75 dark:text-[#D4AF37]/70">
                  {item.step}
                </span>
                <h3 className="font-serif text-2xl font-semibold text-[#1C1917] dark:text-[#F5EFE6] mt-2">
                  {item.title}
                </h3>
                <p className="text-sm text-stone-600 dark:text-stone-400 mt-2 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Catalogue;