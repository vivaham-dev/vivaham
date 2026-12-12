import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { GoogleLogin } from '@react-oauth/google';
import { Mail, Lock, User, Phone, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { setCredentials } from '../store/authSlice';

const CustomerAuth = () => {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { userInfo } = useSelector((state) => state.auth);

  const redirectTo = location.state?.from || '/my-bookings';

  useEffect(() => {
    if (userInfo) {
      navigate(userInfo.role === 'ADMIN' ? '/admin/dashboard' : redirectTo, { replace: true });
    }
  }, [userInfo, navigate, redirectTo]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const payload =
        mode === 'login' ? { email, password } : { name, email, password, phone };

      const { data } = await api.post(endpoint, payload);
      dispatch(setCredentials(data));
      toast.success(
        mode === 'login' ? `Welcome back, ${data.name}!` : `Welcome to VIVAHAM, ${data.name}!`
      );
      navigate(data.role === 'ADMIN' ? '/admin/dashboard' : redirectTo);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      const { data } = await api.post('/api/auth/google', {
        credential: credentialResponse.credential,
      });
      dispatch(setCredentials(data));
      toast.success(`Signed in as ${data.name}`);
      navigate(data.role === 'ADMIN' ? '/admin/dashboard' : redirectTo);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Google sign-in failed.');
    }
  };

  return (
    <div className="min-h-[82vh] flex items-center justify-center px-4 sm:px-6 py-12 sm:py-16">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="w-full max-w-md bg-white dark:bg-[#171412] rounded-3xl border border-stone-200/80 dark:border-stone-800 shadow-xl overflow-hidden transition-colors duration-300"
      >
        {/* Header */}
        <div className="bg-[#1C1917] dark:bg-[#0D0B0A] px-8 py-8 text-center relative overflow-hidden border-b border-stone-800">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(212,175,55,0.22),_transparent_60%)]" />
          <div className="relative">
            <p className="text-[10px] uppercase tracking-[0.28em] text-[#D4AF37]">
              VIVAHAM Member Access
            </p>
            <h1 className="font-serif text-3xl font-semibold text-[#FAF7F2] mt-1">
              {mode === 'login' ? 'Sign In' : 'Create Account'}
            </h1>
            <p className="text-xs text-stone-400 mt-1.5">
              Save your details and view all your bridal reservations in one place.
            </p>
          </div>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          {/* Mode Toggle */}
          <div className="grid grid-cols-2 bg-[#FAF7F2] dark:bg-[#1F1B18] p-1 rounded-full border border-stone-200 dark:border-stone-800">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`py-2 text-xs uppercase tracking-[0.14em] font-semibold rounded-full transition-all ${
                mode === 'login'
                  ? 'bg-[#7A1C24] dark:bg-[#D4AF37] text-[#FAF7F2] dark:text-[#141210] shadow-xs'
                  : 'text-stone-500 dark:text-stone-400'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setMode('register')}
              className={`py-2 text-xs uppercase tracking-[0.14em] font-semibold rounded-full transition-all ${
                mode === 'register'
                  ? 'bg-[#7A1C24] dark:bg-[#D4AF37] text-[#FAF7F2] dark:text-[#141210] shadow-xs'
                  : 'text-stone-500 dark:text-stone-400'
              }`}
            >
              Sign Up
            </button>
          </div>

          {/* Google Sign-In */}
          <div className="flex justify-center">
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={() => toast.error('Google Sign-In was cancelled or failed.')}
              shape="pill"
              size="large"
              width="340"
              text={mode === 'login' ? 'signin_with' : 'signup_with'}
            />
          </div>

          <div className="relative flex items-center justify-center">
            <div className="border-t border-stone-200 dark:border-stone-800 w-full" />
            <span className="bg-white dark:bg-[#171412] px-3 text-[10px] uppercase tracking-[0.2em] text-stone-400 absolute">
              or with email
            </span>
          </div>

          {/* Email Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <>
                <div className="relative">
                  <User className="w-4 h-4 text-stone-400 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full Name"
                    className="w-full pl-11 pr-4 py-3 text-sm bg-[#FAF7F2] dark:bg-[#1F1B18] text-[#1C1917] dark:text-[#F5EFE6] placeholder-stone-400 border border-stone-300 dark:border-stone-700 rounded-xl focus:outline-none focus:border-[#7A1C24] dark:focus:border-[#D4AF37]"
                  />
                </div>
                <div className="relative">
                  <Phone className="w-4 h-4 text-stone-400 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Phone / WhatsApp Number"
                    className="w-full pl-11 pr-4 py-3 text-sm bg-[#FAF7F2] dark:bg-[#1F1B18] text-[#1C1917] dark:text-[#F5EFE6] placeholder-stone-400 border border-stone-300 dark:border-stone-700 rounded-xl focus:outline-none focus:border-[#7A1C24] dark:focus:border-[#D4AF37]"
                  />
                </div>
              </>
            )}

            <div className="relative">
              <Mail className="w-4 h-4 text-stone-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address"
                className="w-full pl-11 pr-4 py-3 text-sm bg-[#FAF7F2] dark:bg-[#1F1B18] text-[#1C1917] dark:text-[#F5EFE6] placeholder-stone-400 border border-stone-300 dark:border-stone-700 rounded-xl focus:outline-none focus:border-[#7A1C24] dark:focus:border-[#D4AF37]"
              />
            </div>

            <div className="relative">
              <Lock className="w-4 h-4 text-stone-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full pl-11 pr-4 py-3 text-sm bg-[#FAF7F2] dark:bg-[#1F1B18] text-[#1C1917] dark:text-[#F5EFE6] placeholder-stone-400 border border-stone-300 dark:border-stone-700 rounded-xl focus:outline-none focus:border-[#7A1C24] dark:focus:border-[#D4AF37]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-[#7A1C24] hover:bg-[#5F151B] dark:bg-[#D4AF37] dark:hover:bg-[#C5951A] text-[#FAF7F2] dark:text-[#141210] text-xs uppercase tracking-[0.2em] font-bold py-4 rounded-full transition-all shadow-md disabled:opacity-60"
            >
              <span>
                {loading
                  ? 'Please wait...'
                  : mode === 'login'
                  ? 'Sign In'
                  : 'Create Account'}
              </span>
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <div className="text-center pt-1">
            <Link
              to="/cart"
              className="text-xs text-stone-500 dark:text-stone-400 hover:text-[#7A1C24] dark:hover:text-[#D4AF37] transition-colors"
            >
              Prefer not to sign in? Continue as Guest →
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default CustomerAuth;