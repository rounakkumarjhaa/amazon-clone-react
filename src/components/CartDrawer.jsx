import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import {
  FaTimes,
  FaTrash,
  FaPlus,
  FaMinus,
  FaShoppingBag,
  FaCheckCircle,
  FaArrowRight,
} from "react-icons/fa";
import {
  decrementQty,
  incrementQty,
  removeFromBasket,
  selectItemCount,
  selectItems,
  selectSubtotal,
} from "../features/basket/basketSlice";
import {
  selectCartDrawerOpen,
  setCartDrawerOpen,
} from "../features/catalog/catalogSlice";
import { formatCurrency, FREE_SHIPPING_THRESHOLD } from "../utils/formatters";
import { useModalBehavior } from "../hooks/useModalBehavior";
import { toast } from "react-toastify";

export default function CartDrawer() {
  const dispatch = useDispatch();
  const open = useSelector(selectCartDrawerOpen);
  const items = useSelector(selectItems);
  const itemCount = useSelector(selectItemCount);
  const subtotal = useSelector(selectSubtotal);

  const close = () => dispatch(setCartDrawerOpen(false));
  useModalBehavior(open, close);

  if (!open) return null;

  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  return (
    <div className="fixed inset-0 z-[90] flex justify-end">
      <div
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
        onClick={close}
        aria-hidden="true"
      />
      <aside
        role="dialog"
        aria-modal="true"
        className="relative w-full max-w-md bg-white dark:bg-slate-900 h-full shadow-2xl flex flex-col animate-slide-in-right border-l border-slate-200 dark:border-slate-800"
        aria-label="Shopping Cart Drawer"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-amazonDarkBlue text-white">
          <div className="flex items-center gap-2.5">
            <FaShoppingBag className="text-amazonOrange text-lg" />
            <h2 className="font-bold text-lg">
              Your Cart{" "}
              <span className="text-sm font-normal text-slate-300">
                ({itemCount} {itemCount === 1 ? "item" : "items"})
              </span>
            </h2>
          </div>
          <button
            onClick={close}
            className="p-1.5 rounded-full hover:bg-white/10 transition"
            aria-label="Close cart drawer"
          >
            <FaTimes />
          </button>
        </div>

        {/* Free shipping progress */}
        <div className="px-5 py-3 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800">
          {remaining === 0 && subtotal > 0 ? (
            <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
              <FaCheckCircle /> You unlocked FREE Express Shipping!
            </p>
          ) : (
            <p className="text-xs text-slate-700 dark:text-slate-300">
              Add{" "}
              <span className="font-bold text-amber-600 dark:text-amber-400">
                {formatCurrency(remaining)}
              </span>{" "}
              more for <span className="font-semibold">FREE Shipping</span>
            </p>
          )}
          <div className="mt-2 h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                remaining === 0 && subtotal > 0
                  ? "bg-emerald-500"
                  : "bg-gradient-to-r from-amber-400 to-orange-500"
              }`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4">
                <FaShoppingBag className="text-2xl text-slate-400" />
              </div>
              <p className="font-semibold text-slate-800 dark:text-slate-200">
                Your basket is empty
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 mb-5">
                Discover flash deals and trending essentials.
              </p>
              <Link to="/deals" onClick={close} className="btn">
                Explore Today&apos;s Deals
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="flex gap-3.5 pb-4 border-b border-slate-100 dark:border-slate-800 last:border-b-0"
              >
                <Link
                  to={`/products/${item.id}`}
                  onClick={close}
                  className="w-20 h-20 rounded-lg bg-white p-2 border border-slate-200 dark:border-slate-700 shrink-0 flex items-center justify-center"
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-contain"
                  />
                </Link>
                <div className="flex-1 min-w-0">
                  <Link
                    to={`/products/${item.id}`}
                    onClick={close}
                    className="text-sm font-semibold line-clamp-2 text-slate-900 dark:text-slate-100 hover:text-amazonTeal dark:hover:text-sky-400"
                  >
                    {item.title}
                  </Link>
                  <p className="text-sm font-bold text-slate-900 dark:text-white mt-1">
                    {formatCurrency(item.price)}
                  </p>
                  <div className="flex items-center justify-between mt-2.5">
                    <div className="inline-flex items-center border border-slate-300 dark:border-slate-700 rounded-full overflow-hidden">
                      <button
                        onClick={() => dispatch(decrementQty({ id: item.id }))}
                        className="px-2.5 py-1 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs"
                        aria-label="Decrease quantity"
                      >
                        <FaMinus />
                      </button>
                      <span className="px-3 text-xs font-bold">
                        {item.quantity || 1}
                      </span>
                      <button
                        onClick={() => dispatch(incrementQty({ id: item.id }))}
                        className="px-2.5 py-1 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs"
                        aria-label="Increase quantity"
                      >
                        <FaPlus />
                      </button>
                    </div>
                    <button
                      onClick={() => {
                        dispatch(removeFromBasket({ id: item.id }));
                        toast.info("Removed from cart", { position: "bottom-right" });
                      }}
                      className="text-xs text-rose-500 hover:text-rose-600 flex items-center gap-1"
                    >
                      <FaTrash /> Remove
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="p-5 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600 dark:text-slate-300">
                Subtotal ({itemCount} {itemCount === 1 ? "item" : "items"})
              </span>
              <span className="text-lg font-extrabold text-slate-900 dark:text-white">
                {formatCurrency(subtotal)}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Promo codes, shipping speed &amp; taxes are calculated at checkout.
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button onClick={close} className="btn-secondary w-full">
                Keep Shopping
              </button>
              <Link to="/checkout" onClick={close} className="btn-orange w-full">
                Checkout <FaArrowRight className="text-xs" />
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
