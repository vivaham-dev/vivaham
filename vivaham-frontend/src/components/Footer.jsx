import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-[#141110] dark:bg-[#090807] text-stone-300 border-t border-stone-800/80 mt-20 pb-20 md:pb-0 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-6 py-14 grid grid-cols-1 md:grid-cols-3 gap-10">
        <div>
          <h3 className="font-serif text-2xl tracking-[0.18em] text-[#F5E6C8] font-semibold">
            VIVAHAM
          </h3>
          <p className="text-sm text-stone-400 mt-3 leading-relaxed max-w-xs">
            Curated heirloom-inspired bridal and temple jewellery available on flexible rentals.
            Hand-inspected and sanitized before every celebration.
          </p>
        </div>

        <div>
          <h4 className="text-xs uppercase tracking-[0.2em] text-[#D4AF37] font-semibold mb-4">
            Quick Links
          </h4>
          <ul className="space-y-2.5 text-sm">
            <li>
              <Link to="/" className="hover:text-[#F5E6C8] transition-colors">
                Browse Collection
              </Link>
            </li>
            <li>
              <Link to="/track" className="hover:text-[#F5E6C8] transition-colors">
                Track Your Booking
              </Link>
            </li>
            <li>
              <Link to="/cart" className="hover:text-[#F5E6C8] transition-colors">
                Rental Bag
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs uppercase tracking-[0.2em] text-[#D4AF37] font-semibold mb-4">
            Boutique Concierge
          </h4>
          <p className="text-sm text-stone-400">Mon – Sun: 10:00 AM – 8:00 PM</p>
          <p className="text-sm text-stone-400 mt-1">concierge@vivaham.com</p>
        </div>
      </div>

      <div className="border-t border-stone-800/80 py-5 px-6">
        <div className="max-w-7xl mx-auto flex justify-center sm:justify-between items-center text-xs text-stone-500">
          <p>© {new Date().getFullYear()} VIVAHAM Bridal Rentals. All rights reserved.</p>
          <p className="hidden sm:block text-stone-600">Handcrafted Heritage • Sanitized Luxury</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;