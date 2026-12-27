import { Link } from "react-router-dom";
import {
  FaMoon,
  FaSignInAlt,
  FaSignOutAlt,
  FaSun,
  FaTimes,
  FaUserCircle,
} from "react-icons/fa";

import { formatCategory } from "../../utils/formatters";
import { useModalBehavior } from "../../hooks/useModalBehavior";

export default function CategoryDrawer({
  open,
  onClose,
  user,
  categories,
  wishlistCount,
  compareCount,
  darkMode,
  onToggleDarkMode,
  onSelectCategory,
  onDemoSignIn,
  onSignOut,
}) {
  useModalBehavior(open, onClose);
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[95] flex">
      <div
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Browse departments menu"
        className="relative w-80 max-w-[85vw] bg-white dark:bg-slate-900 h-full shadow-2xl flex flex-col animate-slide-in-left"
      >
        <div className="bg-amazonLightBlue text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <FaUserCircle className="text-2xl text-amazonOrange" />
            <div>
              <p className="font-bold text-base">
                Hello, {user ? user.displayName.split(" ")[0] : "Guest"}
              </p>
              <p className="text-xs text-slate-300">
                Browse departments &amp; account
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/10"
            aria-label="Close navigation menu"
          >
            <FaTimes />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-4 px-3 space-y-5 text-sm">
          <div>
            <h3 className="px-3 text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              Shop By Department
            </h3>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => onSelectCategory(cat)}
                className="w-full text-left px-3 py-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 font-medium flex items-center justify-between"
              >
                <span>{cat === "all" ? "All Products" : formatCategory(cat)}</span>
                <span className="text-slate-400">›</span>
              </button>
            ))}
          </div>

          <hr className="border-slate-200 dark:border-slate-800" />

          <div>
            <h3 className="px-3 text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              Programs &amp; Shortcuts
            </h3>
            <Link
              to="/deals"
              onClick={onClose}
              className="block px-3 py-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold text-amber-600 dark:text-amber-400"
            >
              Today&apos;s Lightning Deals
            </Link>
            <Link
              to="/wishlist"
              onClick={onClose}
              className="block px-3 py-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Your Wishlist ({wishlistCount})
            </Link>
            <Link
              to="/compare"
              onClick={onClose}
              className="block px-3 py-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Compare Products ({compareCount})
            </Link>
            <Link
              to="/orders"
              onClick={onClose}
              className="block px-3 py-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Returns &amp; Orders
            </Link>
            <Link
              to="/account"
              onClick={onClose}
              className="block px-3 py-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Your Account
            </Link>
          </div>

          <hr className="border-slate-200 dark:border-slate-800" />

          <div className="px-3 space-y-2">
            <button onClick={onToggleDarkMode} className="btn-secondary w-full">
              {darkMode ? <FaSun className="text-amber-500" /> : <FaMoon />}
              {darkMode ? "Light Mode" : "Dark Mode"}
            </button>
            {user ? (
              <button
                onClick={() => {
                  onClose();
                  onSignOut();
                }}
                className="btn-secondary w-full text-rose-600"
              >
                <FaSignOutAlt /> Sign Out
              </button>
            ) : (
              <button
                onClick={() => {
                  onClose();
                  onDemoSignIn();
                }}
                className="btn w-full"
              >
                <FaSignInAlt /> Sign In (Demo Guest)
              </button>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}
