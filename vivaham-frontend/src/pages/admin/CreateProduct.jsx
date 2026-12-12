import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { UploadCloud, ArrowLeft, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../utils/api';

const CreateProduct = () => {
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [rentalPrice, setRentalPrice] = useState('');
  const [securityDeposit, setSecurityDeposit] = useState('');
  const [images, setImages] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files).slice(0, 5);
    setImages(files);
    setPreviews(files.map((file) => URL.createObjectURL(file)));
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('description', description);
      formData.append('category', category);
      formData.append('quantity', quantity);
      formData.append('rentalPrice', rentalPrice);
      formData.append('securityDeposit', securityDeposit);
      images.forEach((img) => formData.append('images', img));

      await api.post('/api/products', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      toast.success('Jewellery piece added to the vault!');
      navigate('/admin/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error creating product.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
      <Link
        to="/admin/dashboard"
        className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-stone-500 dark:text-stone-400 hover:text-[#7A1C24] dark:hover:text-[#D4AF37] transition-colors mb-6 sm:mb-8"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to Dashboard</span>
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-[#171412] rounded-3xl border border-stone-200/80 dark:border-stone-800 shadow-sm overflow-hidden transition-colors duration-300"
      >
        <div className="bg-[#1C1917] dark:bg-[#0D0B0A] px-6 sm:px-8 py-7 text-[#FAF7F2] border-b border-stone-800">
          <p className="text-[10px] uppercase tracking-[0.25em] text-[#D4AF37]">
            Vault Inventory
          </p>
          <h1 className="font-serif text-3xl font-semibold mt-1">Add New Jewellery</h1>
        </div>

        <form onSubmit={submitHandler} className="p-6 sm:p-8 space-y-6">
          <div>
            <label className="block text-[11px] uppercase tracking-[0.16em] text-stone-500 dark:text-stone-400 font-semibold mb-2">
              Piece Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Royal Kundan Bridal Choker"
              className="w-full px-4 py-3 text-sm bg-[#FAF7F2] dark:bg-[#1F1B18] text-[#1C1917] dark:text-[#F5EFE6] placeholder-stone-400 border border-stone-300 dark:border-stone-700 rounded-xl focus:outline-none focus:border-[#7A1C24] dark:focus:border-[#D4AF37]"
            />
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-[0.16em] text-stone-500 dark:text-stone-400 font-semibold mb-2">
              Description *
            </label>
            <textarea
              rows="3"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe craftsmanship, finish, and ideal occasions..."
              className="w-full px-4 py-3 text-sm bg-[#FAF7F2] dark:bg-[#1F1B18] text-[#1C1917] dark:text-[#F5EFE6] placeholder-stone-400 border border-stone-300 dark:border-stone-700 rounded-xl focus:outline-none focus:border-[#7A1C24] dark:focus:border-[#D4AF37]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-[11px] uppercase tracking-[0.16em] text-stone-500 dark:text-stone-400 font-semibold mb-2">
                Category *
              </label>
              <input
                type="text"
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Necklace, Bangle, Bridal Set..."
                className="w-full px-4 py-3 text-sm bg-[#FAF7F2] dark:bg-[#1F1B18] text-[#1C1917] dark:text-[#F5EFE6] placeholder-stone-400 border border-stone-300 dark:border-stone-700 rounded-xl focus:outline-none focus:border-[#7A1C24] dark:focus:border-[#D4AF37]"
              />
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-[0.16em] text-stone-500 dark:text-stone-400 font-semibold mb-2">
                Quantity *
              </label>
              <input
                type="number"
                min="1"
                required
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full px-4 py-3 text-sm bg-[#FAF7F2] dark:bg-[#1F1B18] text-[#1C1917] dark:text-[#F5EFE6] border border-stone-300 dark:border-stone-700 rounded-xl focus:outline-none focus:border-[#7A1C24] dark:focus:border-[#D4AF37]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-[11px] uppercase tracking-[0.16em] text-stone-500 dark:text-stone-400 font-semibold mb-2">
                Rental Price (₹ / day) *
              </label>
              <input
                type="number"
                min="1"
                required
                value={rentalPrice}
                onChange={(e) => setRentalPrice(e.target.value)}
                placeholder="1500"
                className="w-full px-4 py-3 text-sm bg-[#FAF7F2] dark:bg-[#1F1B18] text-[#1C1917] dark:text-[#F5EFE6] placeholder-stone-400 border border-stone-300 dark:border-stone-700 rounded-xl focus:outline-none focus:border-[#7A1C24] dark:focus:border-[#D4AF37]"
              />
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-[0.16em] text-stone-500 dark:text-stone-400 font-semibold mb-2">
                Security Deposit (₹) *
              </label>
              <input
                type="number"
                min="0"
                required
                value={securityDeposit}
                onChange={(e) => setSecurityDeposit(e.target.value)}
                placeholder="3000"
                className="w-full px-4 py-3 text-sm bg-[#FAF7F2] dark:bg-[#1F1B18] text-[#1C1917] dark:text-[#F5EFE6] placeholder-stone-400 border border-stone-300 dark:border-stone-700 rounded-xl focus:outline-none focus:border-[#7A1C24] dark:focus:border-[#D4AF37]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-[0.16em] text-stone-500 dark:text-stone-400 font-semibold mb-2">
              Product Images (Max 5)
            </label>
            <label className="flex flex-col items-center justify-center border-2 border-dashed border-stone-300 dark:border-stone-700 hover:border-[#C5A059] dark:hover:border-[#D4AF37] rounded-2xl p-6 bg-[#FAF7F2] dark:bg-[#1F1B18] cursor-pointer transition-colors">
              <UploadCloud className="w-7 h-7 text-[#8C6D46] dark:text-[#D4AF37] mb-2" />
              <span className="text-sm font-medium text-stone-700 dark:text-stone-200 text-center">
                Click to select up to 5 high-res photos
              </span>
              <span className="text-xs text-stone-400 mt-1">JPG, PNG, WEBP supported</span>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />
            </label>

            {previews.length > 0 && (
              <div className="flex gap-3 mt-4 overflow-x-auto pb-1">
                {previews.map((src, idx) => (
                  <img
                    key={idx}
                    src={src}
                    alt={`Preview ${idx + 1}`}
                    className="w-20 h-20 rounded-xl object-cover border border-stone-200 dark:border-stone-700 shadow-2xs"
                  />
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 pt-2">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 flex items-center justify-center gap-2 bg-[#7A1C24] hover:bg-[#5F151B] dark:bg-[#D4AF37] dark:hover:bg-[#C5951A] text-[#FAF7F2] dark:text-[#141210] text-xs uppercase tracking-[0.18em] font-bold py-4 rounded-full transition-all shadow-md disabled:opacity-60"
            >
              <Sparkles className="w-4 h-4" />
              <span>{loading ? 'Uploading to Vault...' : 'Add to Collection'}</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/admin/dashboard')}
              className="px-7 py-4 rounded-full border border-stone-300 dark:border-stone-700 text-xs uppercase tracking-[0.16em] font-semibold text-stone-600 dark:text-stone-300 hover:border-stone-500 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default CreateProduct;