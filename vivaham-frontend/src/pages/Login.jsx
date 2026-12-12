import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import { Lock, Mail, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { setCredentials } from '../store/authSlice';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const submitHandler = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data } = await api.post('/api/auth/login', { email, password });
      dispatch(setCredentials(data));
      toast.success('Welcome back to VIVAHAM Admin.');

      if (data.role === 'ADMIN') {
        navigate('/admin/dashboard');
      } else {
        navigate('/');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 sm:px-6 py-14 sm:py-16">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md bg-white dark:bg-[#171412] rounded-3xl border border-stone-200/80 dark:border-stone-800 shadow-xl overflow-hidden transition-colors duration-300"
      >
        <div className="bg-[#1C1917] dark:bg-[#0D0B0A] px-8 py-9 text-center relative overflow-hidden border-b border-stone-800">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(197,160,89,0.25),_transparent_60%)]" />
          <div className="relative">
            <div className="w-12 h-12 rounded-full border border-[#C5A059]/60 bg-[#7A1C24] flex items-center justify-center mx-auto mb-4 shadow-md">
              <span className="font-serif text-[#F5E6C8] text-2xl font-semibold">V</span>
            </div>
            <p className="text-[10px] uppercase tracking-[0.28em] text-[#D4AF37]">
              Concierge Management
            </p>
            <h1 className="font-serif text-3xl font-semibold text-[#FAF7F2] mt-1">
              Admin Portal
            </h1>
          </div>
        </div>

        <form onSubmit={submitHandler} className="p-6 sm:p-8 space-y-5">
          <div>
            <label className="block text-[11px] uppercase tracking-[0.18em] text-stone-500 dark:text-stone-400 font-semibold mb-2">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-stone-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@vivaham.com"
                className="w-full pl-11 pr-4 py-3 text-sm bg-[#FAF7F2] dark:bg-[#1F1B18] text-[#1C1917] dark:text-[#F5EFE6] placeholder-stone-400 border border-stone-300 dark:border-stone-700 rounded-xl focus:outline-none focus:border-[#7A1C24] dark:focus:border-[#D4AF37] transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-[0.18em] text-stone-500 dark:text-stone-400 font-semibold mb-2">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-stone-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-11 pr-4 py-3 text-sm bg-[#FAF7F2] dark:bg-[#1F1B18] text-[#1C1917] dark:text-[#F5EFE6] placeholder-stone-400 border border-stone-300 dark:border-stone-700 rounded-xl focus:outline-none focus:border-[#7A1C24] dark:focus:border-[#D4AF37] transition-colors"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-[#7A1C24] hover:bg-[#5F151B] dark:bg-[#D4AF37] dark:hover:bg-[#C5951A] text-[#FAF7F2] dark:text-[#141210] text-xs uppercase tracking-[0.2em] font-bold py-4 rounded-full transition-all shadow-md disabled:opacity-60 mt-2"
          >
            <span>{loading ? 'Authenticating...' : 'Sign In'}</span>
            {!loading && <ArrowRight className="w-4 h-4" />}
          </button>

          <div className="text-center pt-2">
            <Link
              to="/"
              className="text-xs text-stone-400 hover:text-[#7A1C24] dark:hover:text-[#D4AF37] transition-colors"
            >
              ← Return to Boutique Storefront
            </Link>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default Login;