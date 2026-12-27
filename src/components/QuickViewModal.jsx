import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import {
  FaTimes,
  FaHeart,
  FaRegHeart,
  FaShoppingCart,
  FaCheckCircle,
  FaShieldAlt,
  FaTruck,
} from "react-icons/fa";
import { toast } from "react-toastify";

import Prime from "../assets/prime.png";
import StarRating from "./StarRating";
import { addToBasket } from "../features/basket/basketSlice";
import {
  selectDeliveryLocation,
  selectQuickViewProduct,
  setQuickViewProduct,
} from "../features/catalog/catalogSlice";
import {
  selectWishlistItems,
  toggleWishlist,
} from "../features/wishlist/wishlistSlice";
import {
  formatCategory,
  formatCurrency,
  getDeliveryEstimate,
} from "../utils/formatters";
import { useModalBehavior } from "../hooks/useModalBehavior";

export default function QuickViewModal() {
  const dispatch = useDispatch();
  const product = useSelector(selectQuickViewProduct);
  const wishlist = useSelector(selectWishlistItems);
  const location = useSelector(selectDeliveryLocation);
  const [qty, setQty] = useState(1);

  const close = () => {
    setQty(1);
    dispatch(setQuickViewProduct(null));
  };
  useModalBehavior(Boolean(product), close);

  if (!product) return null;

  const isWishlisted = wishlist.some((i) => String(i.id) === String(product.id));

  const handleAdd = () => {
    dispatch(addToBasket({ ...product, quantity: qty }));
    toast.success(`Added ${qty} × item to cart`, { position: "bottom-right" });
    close();
  };

  return (
    <div className="fixed inset-0 z-[95] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-slate-900/65 backdrop-blur-sm"
        onClick={close}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Quick view: ${product.title}`}
        className="relative bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 w-full max-w-3xl overflow-hidden animate-fade-in max-h-[90vh] overflow-y-auto"
      >
        <button
          onClick={close}
          className="absolute top-3 right-3 z-10 p-2 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700"
          aria-label="Close quick view"
        >
          <FaTimes />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 sm:p-8">
          {/* Image */}
          <div className="bg-white rounded-xl p-6 flex items-center justify-center border border-slate-200 dark:border-slate-700 min-h-[260px]">
            <img
              src={product.image}
              alt={product.title}
              className="max-h-72 object-contain"
            />
          </div>

          {/* Info */}
          <div className="flex flex-col">
            <span className="text-xs font-bold uppercase tracking-wider text-amazonTeal dark:text-sky-400">
              {product.brand} &bull; {formatCategory(product.category)}
            </span>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white mt-1 leading-snug">
              {product.title}
            </h2>
            <div className="mt-2">
              <StarRating
                rate={product.rating?.rate}
                count={product.rating?.count}
                showNumber
              />
            </div>

            <div className="mt-4 flex items-baseline gap-2.5">
              <span className="text-3xl font-extrabold text-slate-900 dark:text-white">
                {formatCurrency(product.price)}
              </span>
              {product.discountPercent > 0 && (
                <>
                  <span className="text-sm text-slate-400 line-through">
                    {formatCurrency(product.originalPrice)}
                  </span>
                  <span className="text-xs font-bold text-rose-600 bg-rose-100 dark:bg-rose-900/60 dark:text-rose-300 px-2 py-0.5 rounded-full">
                    Save {product.discountPercent}%
                  </span>
                </>
              )}
            </div>

            <p className="text-sm text-slate-600 dark:text-slate-400 mt-3 line-clamp-4">
              {product.description}
            </p>

            <div className="mt-4 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
              <p className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-semibold">
                <FaCheckCircle /> In Stock ({product.stock} available)
              </p>
              <p className="flex items-center gap-2">
                <FaTruck className="text-amazonTeal" />
                {product.hasPrime && (
                  <img src={Prime} alt="Prime" className="h-4 object-contain" />
                )}
                FREE delivery{" "}
                <strong>
                  {getDeliveryEstimate(product.hasPrime, location.daysOffset)}
                </strong>
              </p>
              <p className="flex items-center gap-2">
                <FaShieldAlt className="text-slate-400" /> 30-day free returns &amp;
                buyer protection
              </p>
            </div>

            <div className="mt-5 flex items-center gap-3">
              <select
                value={qty}
                onChange={(e) => setQty(Number(e.target.value))}
                className="input w-24 py-2"
                aria-label="Quantity"
              >
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>
                    Qty: {n}
                  </option>
                ))}
              </select>
              <button onClick={handleAdd} className="btn flex-1">
                <FaShoppingCart /> Add to Cart
              </button>
              <button
                onClick={() => {
                  dispatch(toggleWishlist(product));
                  toast.info(
                    isWishlisted ? "Removed from wishlist" : "Saved to wishlist",
                    { position: "bottom-right" }
                  );
                }}
                className="btn-secondary p-2.5"
                aria-label="Toggle wishlist"
              >
                {isWishlisted ? (
                  <FaHeart className="text-rose-500" />
                ) : (
                  <FaRegHeart />
                )}
              </button>
            </div>

            <Link
              to={`/products/${product.id}`}
              onClick={close}
              className="mt-4 text-center text-xs font-semibold text-amazonTeal dark:text-sky-400 hover:underline"
            >
              View full product details, specs &amp; reviews →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
