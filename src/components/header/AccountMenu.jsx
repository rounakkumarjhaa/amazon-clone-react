import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  FaBalanceScale,
  FaBoxOpen,
  FaChevronDown,
  FaHeart,
  FaSignInAlt,
  FaSignOutAlt,
  FaUserCircle,
} from "react-icons/fa";

export default function AccountMenu({
  user,
  wishlistCount,
  compareCount,
  onSignIn,
  onDemoSignIn,
  onSignOut,
}) {
  const [open, setOpen] = useState(false);
  const accountRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (accountRef.current && !accountRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div ref={accountRef} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="hoverOutline text-left leading-tight flex items-center gap-1"
      >
        <div>
          <span className="block text-[11px] text-slate-300 truncate max-w-[110px]">
            Hello, {user ? user.displayName.split(" ")[0] : "Sign in"}
          </span>
          <span className="block text-xs font-bold whitespace-nowrap">
            Account &amp; Lists
          </span>
        </div>
        <FaChevronDown className="text-[10px] text-slate-300 mt-3" />
      </button>

      {open && (
        <div className="absolute right-0 top-12 w-64 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700 p-3 z-[70] animate-fade-in">
          {user ? (
            <div className="pb-3 mb-2 border-b border-slate-200 dark:border-slate-700">
              <p className="font-bold text-sm truncate">{user.displayName}</p>
              <p className="text-xs text-slate-500 truncate">{user.email}</p>
            </div>
          ) : (
            <div className="pb-3 mb-2 border-b border-slate-200 dark:border-slate-700 space-y-2">
              <button
                onClick={() => {
                  setOpen(false);
                  onSignIn();
                }}
                className="btn w-full text-xs"
              >
                <FaSignInAlt /> Sign in with Google
              </button>
              <button
                onClick={() => {
                  setOpen(false);
                  onDemoSignIn();
                }}
                className="btn-secondary w-full text-xs"
              >
                Continue as Demo Guest
              </button>
            </div>
          )}

          <div className="space-y-1 text-sm">
            <Link
              to="/account"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <FaUserCircle className="text-amazonTeal" /> Your Account
            </Link>
            <Link
              to="/orders"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <FaBoxOpen className="text-amber-500" /> Your Orders
            </Link>
            <Link
              to="/wishlist"
              onClick={() => setOpen(false)}
              className="flex items-center justify-between px-2.5 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <span className="flex items-center gap-2.5">
                <FaHeart className="text-rose-500" /> Wishlist
              </span>
              <span className="text-xs font-semibold text-slate-500">
                {wishlistCount}
              </span>
            </Link>
            <Link
              to="/compare"
              onClick={() => setOpen(false)}
              className="flex items-center justify-between px-2.5 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <span className="flex items-center gap-2.5">
                <FaBalanceScale className="text-indigo-500" /> Compare
              </span>
              <span className="text-xs font-semibold text-slate-500">
                {compareCount}
              </span>
            </Link>
            {user && (
              <button
                onClick={() => {
                  setOpen(false);
                  onSignOut();
                }}
                className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-900/40 text-rose-600 dark:text-rose-400"
              >
                <FaSignOutAlt /> Sign Out
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
