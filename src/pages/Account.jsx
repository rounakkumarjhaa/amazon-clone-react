import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import {
  FaBalanceScale,
  FaBoxOpen,
  FaHeart,
  FaMapMarkerAlt,
  FaMoon,
  FaSignInAlt,
  FaSignOutAlt,
  FaSun,
  FaTag,
  FaUserCircle,
} from "react-icons/fa";
import { toast } from "react-toastify";

import { selectOrders, selectSavedAddress } from "../features/orders/ordersSlice";
import { selectWishlistItems } from "../features/wishlist/wishlistSlice";
import {
  selectCompareList,
  selectDarkMode,
  toggleDarkMode,
} from "../features/catalog/catalogSlice";
import {
  selectUser,
  signInDemoUser,
  signOutUser,
} from "../features/user/userSlice";
import { formatCurrency } from "../utils/formatters";
import { signInWithGooglePopup } from "../utils/firebase.config";

export default function Account() {
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const orders = useSelector(selectOrders);
  const wishlist = useSelector(selectWishlistItems);
  const compare = useSelector(selectCompareList);
  const savedAddress = useSelector(selectSavedAddress);
  const darkMode = useSelector(selectDarkMode);

  const totalSpent = orders.reduce((sum, o) => sum + (o.total || 0), 0);

  return (
    <div className="px-3 sm:px-6 py-6 min-h-screen space-y-6 max-w-5xl mx-auto">
      {/* Profile card */}
      <div className="card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-amazonDarkBlue text-amazonOrange flex items-center justify-center text-3xl font-extrabold">
            {user ? user.displayName.charAt(0).toUpperCase() : <FaUserCircle />}
          </div>
          <div>
            <h1 className="text-2xl font-extrabold">
              {user ? user.displayName : "Guest Account"}
            </h1>
            <p className="text-sm text-slate-500">
              {user ? user.email : "Sign in to sync orders & saved addresses"}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => dispatch(toggleDarkMode())}
            className="btn-secondary text-xs"
          >
            {darkMode ? <FaSun className="text-amber-500" /> : <FaMoon />}
            {darkMode ? "Light Mode" : "Dark Mode"}
          </button>
          {user ? (
            <button
              onClick={() => {
                dispatch(signOutUser());
                toast.info("Signed out");
              }}
              className="btn-secondary text-xs text-rose-600"
            >
              <FaSignOutAlt /> Sign Out
            </button>
          ) : (
            <>
              <button
                onClick={() =>
                  signInWithGooglePopup()
                    .then(() => toast.success("Signed in with Google"))
                    .catch(() => {
                      dispatch(signInDemoUser());
                      toast.info("Signed in as Demo Guest");
                    })
                }
                className="btn text-xs"
              >
                <FaSignInAlt /> Google Sign In
              </button>
              <button
                onClick={() => {
                  dispatch(signInDemoUser());
                  toast.success("Signed in as Demo Guest");
                }}
                className="btn-secondary text-xs"
              >
                Demo Guest
              </button>
            </>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Orders", value: orders.length, color: "text-amber-500" },
          { label: "Total Spent", value: formatCurrency(totalSpent), color: "text-emerald-500" },
          { label: "Wishlist Items", value: wishlist.length, color: "text-rose-500" },
          { label: "Compare Queue", value: `${compare.length}/4`, color: "text-indigo-500" },
        ].map((stat) => (
          <div key={stat.label} className="card p-5">
            <p className="text-xs uppercase tracking-wider text-slate-500">
              {stat.label}
            </p>
            <p className={`text-2xl font-extrabold mt-1 ${stat.color}`}>
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Shortcuts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {[
          {
            to: "/orders",
            icon: FaBoxOpen,
            title: "Your Orders",
            desc: "Track packages, print invoices, or buy again",
            accent: "text-amber-500",
          },
          {
            to: "/wishlist",
            icon: FaHeart,
            title: "Your Wishlist",
            desc: "Manage saved products and move items to cart",
            accent: "text-rose-500",
          },
          {
            to: "/compare",
            icon: FaBalanceScale,
            title: "Product Comparison",
            desc: "Compare specs, ratings, and best prices side-by-side",
            accent: "text-indigo-500",
          },
          {
            to: "/deals",
            icon: FaTag,
            title: "Today's Deals",
            desc: "Browse active lightning deals & promo codes",
            accent: "text-emerald-500",
          },
        ].map(({ to, icon: Icon, title, desc, accent }) => (
          <Link
            key={to}
            to={to}
            className="card p-5 flex items-start gap-4 hover:border-amazonOrange transition group"
          >
            <div className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
              <Icon className={`text-xl ${accent}`} />
            </div>
            <div>
              <h2 className="font-bold text-base group-hover:text-amazonTeal">
                {title}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">{desc}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Default address */}
      <div className="card p-5 flex items-start gap-3">
        <FaMapMarkerAlt className="text-amazonTeal mt-1" />
        <div>
          <h3 className="font-bold text-sm">Saved Shipping Address</h3>
          <p className="text-xs text-slate-500 mt-1">
            {savedAddress?.street
              ? `${savedAddress.fullName}, ${savedAddress.street}, ${savedAddress.city}, ${savedAddress.state} ${savedAddress.zip}`
              : "No address saved yet. Complete checkout to save your default address."}
          </p>
        </div>
      </div>
    </div>
  );
}
