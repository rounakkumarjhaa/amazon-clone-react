import { Link } from "react-router-dom";
import { FaGlobe, FaArrowUp } from "react-icons/fa";
import Logo from "../assets/logo.png";

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="mt-12 text-slate-300">
      <button
        onClick={scrollToTop}
        className="w-full py-3.5 bg-[#37475a] hover:bg-[#485769] text-white text-xs sm:text-sm font-semibold transition flex items-center justify-center gap-2"
      >
        <FaArrowUp className="text-xs" /> Back to top
      </button>

      <div className="bg-amazonLightBlue px-6 py-12">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-xs sm:text-sm">
          <div className="space-y-2.5">
            <h3 className="font-bold text-white text-sm mb-3">Get to Know Us</h3>
            <ul className="space-y-2">
              <li><Link to="/" className="hover:underline">About Amazon Clone</Link></li>
              <li><Link to="/deals" className="hover:underline">Lightning Deals</Link></li>
              <li><Link to="/search" className="hover:underline">Browse Catalog</Link></li>
              <li><Link to="/compare" className="hover:underline">Compare Products</Link></li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h3 className="font-bold text-white text-sm mb-3">Departments</h3>
            <ul className="space-y-2">
              <li><Link to="/search?category=electronics" className="hover:underline">Electronics</Link></li>
              <li><Link to="/search?category=jewelery" className="hover:underline">Jewelry</Link></li>
              <li><Link to="/search?category=men%27s%20clothing" className="hover:underline">Men&apos;s Clothing</Link></li>
              <li><Link to="/search?category=women%27s%20clothing" className="hover:underline">Women&apos;s Clothing</Link></li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h3 className="font-bold text-white text-sm mb-3">Your Account</h3>
            <ul className="space-y-2">
              <li><Link to="/account" className="hover:underline">Account Overview</Link></li>
              <li><Link to="/orders" className="hover:underline">Orders &amp; Tracking</Link></li>
              <li><Link to="/wishlist" className="hover:underline">Saved Wishlist</Link></li>
              <li><Link to="/checkout" className="hover:underline">Shopping Basket</Link></li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h3 className="font-bold text-white text-sm mb-3">Promo Codes</h3>
            <ul className="space-y-2 text-slate-300">
              <li><strong className="text-amazonOrange">SAVE10</strong> — 10% off any order</li>
              <li><strong className="text-amazonOrange">WELCOME15</strong> — 15% off $50+</li>
              <li><strong className="text-amazonOrange">PRIME20</strong> — 20% off $100+</li>
              <li><strong className="text-amazonOrange">FREESHIP</strong> — Free Express</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="bg-amazonDarkBlue border-t border-slate-700/60 px-6 py-8 text-center space-y-4">
        <div className="flex flex-wrap items-center justify-center gap-6">
          <Link to="/">
            <img src={Logo} alt="Amazon Clone" className="h-6 object-contain" />
          </Link>
          <span className="inline-flex items-center gap-2 border border-slate-600 rounded px-3 py-1.5 text-xs text-slate-300">
            <FaGlobe /> English &bull; USD ($)
          </span>
        </div>
        <p className="text-[11px] text-slate-400">
          Amazon Clone React — Portfolio demo built with React, Redux Toolkit,
          Tailwind CSS &amp; Firebase. Not affiliated with Amazon.com, Inc.
        </p>
      </div>
    </footer>
  );
}
