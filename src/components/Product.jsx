import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import {
  FaHeart,
  FaRegHeart,
  FaBalanceScale,
  FaEye,
  FaShoppingCart,
  FaCheck,
} from "react-icons/fa";
import { toast } from "react-toastify";

import Prime from "../assets/prime.png";
import StarRating from "./StarRating";
import { addToBasket, selectItems } from "../features/basket/basketSlice";
import {
  selectIsWishlisted,
  toggleWishlist,
} from "../features/wishlist/wishlistSlice";
import {
  selectCompareList,
  selectDeliveryLocation,
  setQuickViewProduct,
  toggleCompare,
} from "../features/catalog/catalogSlice";
import {
  formatCategory,
  formatCurrency,
  getDeliveryEstimate,
} from "../utils/formatters";

export default function Product({ data, variant = "grid" }) {
  const dispatch = useDispatch();
  const isWishlisted = useSelector(selectIsWishlisted(data.id));
  const compareList = useSelector(selectCompareList);
  const basketItems = useSelector(selectItems);
  const location = useSelector(selectDeliveryLocation);

  const isCompared = compareList.some((p) => String(p.id) === String(data.id));
  const inCartItem = basketItems.find((i) => String(i.id) === String(data.id));
  const deliveryEta = getDeliveryEstimate(data.hasPrime, location.daysOffset);

  const handleAddToCart = () => {
    dispatch(addToBasket({ ...data, quantity: 1 }));
    toast.success(`Added to cart`, { position: "bottom-right" });
  };

  const handleToggleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch(toggleWishlist(data));
    toast.info(isWishlisted ? "Removed from wishlist" : "Saved to wishlist", {
      position: "bottom-right",
    });
  };

  const handleToggleCompare = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isCompared && compareList.length >= 4) {
      toast.warning("Compare up to 4 products at once", {
        position: "bottom-right",
      });
      return;
    }
    dispatch(toggleCompare(data));
    toast.info(isCompared ? "Removed from compare" : "Added to compare", {
      position: "bottom-right",
    });
  };

  const handleQuickView = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch(setQuickViewProduct(data));
  };

  const badge = data.badges?.[0];

  if (variant === "list") {
    return (
      <article className="card p-4 sm:p-5 flex flex-col sm:flex-row gap-5 hover:shadow-card-hover transition-all duration-300 group">
        <Link
          to={`/products/${data.id}`}
          className="w-full sm:w-48 h-48 bg-white rounded-xl p-4 flex items-center justify-center shrink-0 relative overflow-hidden"
        >
          <img
            src={data.image}
            alt={data.title}
            className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
          />
          {data.discountPercent > 0 && (
            <span className="absolute top-2 left-2 bg-rose-600 text-white text-[11px] font-bold px-2 py-0.5 rounded-full shadow">
              -{data.discountPercent}%
            </span>
          )}
        </Link>
        <div className="flex-1 flex flex-col">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-[11px] uppercase tracking-wider font-semibold text-amazonTeal dark:text-sky-400">
                {data.brand} &bull; {formatCategory(data.category)}
              </span>
              <Link to={`/products/${data.id}`}>
                <h3 className="font-bold text-base sm:text-lg text-slate-900 dark:text-white hover:text-amazonTeal dark:hover:text-sky-400 mt-0.5 line-clamp-2">
                  {data.title}
                </h3>
              </Link>
            </div>
            <div className="flex gap-1.5 shrink-0">
              <button
                onClick={handleToggleWishlist}
                aria-pressed={isWishlisted}
                className="p-2 rounded-full border border-slate-200 dark:border-slate-700 hover:bg-rose-50 dark:hover:bg-rose-900/40"
                aria-label="Toggle wishlist"
              >
                {isWishlisted ? (
                  <FaHeart className="text-rose-500 text-sm" />
                ) : (
                  <FaRegHeart className="text-slate-400 text-sm" />
                )}
              </button>
              <button
                onClick={handleToggleCompare}
                aria-pressed={isCompared}
                className={`p-2 rounded-full border transition ${
                  isCompared
                    ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400"
                    : "border-slate-200 dark:border-slate-700 text-slate-400 hover:text-indigo-500"
                }`}
                aria-label="Toggle compare"
              >
                <FaBalanceScale className="text-sm" />
              </button>
            </div>
          </div>

          <div className="mt-1.5 flex items-center gap-3 flex-wrap">
            <StarRating rate={data.rating?.rate} count={data.rating?.count} showNumber />
            {badge && (
              <span className="text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded bg-amazonDarkBlue text-amazonOrange">
                {badge}
              </span>
            )}
          </div>

          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 line-clamp-2 mt-2">
            {data.description}
          </p>

          <div className="mt-auto pt-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  {formatCurrency(data.price)}
                </span>
                {data.discountPercent > 0 && (
                  <span className="text-xs text-slate-400 line-through">
                    {formatCurrency(data.originalPrice)}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 mt-1 text-xs text-slate-600 dark:text-slate-400">
                {data.hasPrime && (
                  <img src={Prime} alt="Prime" className="h-4 object-contain" />
                )}
                <span>
                  FREE delivery <strong>{deliveryEta}</strong>
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={handleQuickView} className="btn-secondary text-xs">
                <FaEye /> Quick View
              </button>
              <button onClick={handleAddToCart} className="btn text-xs">
                {inCartItem ? (
                  <>
                    <FaCheck /> In Cart ({inCartItem.quantity})
                  </>
                ) : (
                  <>
                    <FaShoppingCart /> Add to Cart
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="card p-4 sm:p-5 flex flex-col h-full relative group hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-300 animate-fade-in">
      {/* Top badges & action buttons */}
      <div className="flex items-start justify-between gap-2 mb-2 min-h-[24px]">
        <div className="flex flex-wrap gap-1.5">
          {data.discountPercent > 0 && (
            <span className="bg-rose-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
              -{data.discountPercent}%
            </span>
          )}
          {badge && (
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                badge === "Best Seller"
                  ? "bg-amber-500 text-slate-900"
                  : badge === "Limited Deal"
                  ? "bg-rose-100 text-rose-700 dark:bg-rose-900/60 dark:text-rose-300"
                  : "bg-amazonDarkBlue text-amazonOrange"
              }`}
            >
              {badge}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={handleToggleWishlist}
            aria-pressed={isWishlisted}
            className="p-1.5 rounded-full bg-slate-100/90 dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-900/50 transition"
            title={isWishlisted ? "Remove from Wishlist" : "Save to Wishlist"}
            aria-label="Toggle wishlist"
          >
            {isWishlisted ? (
              <FaHeart className="text-rose-500 text-xs" />
            ) : (
              <FaRegHeart className="text-slate-400 hover:text-rose-500 text-xs" />
            )}
          </button>
          <button
            onClick={handleToggleCompare}
            aria-pressed={isCompared}
            className={`p-1.5 rounded-full transition ${
              isCompared
                ? "bg-indigo-100 dark:bg-indigo-900/60 text-indigo-600 dark:text-indigo-400"
                : "bg-slate-100/90 dark:bg-slate-800 text-slate-400 hover:text-indigo-500"
            }`}
            title={isCompared ? "Remove from Compare" : "Compare product"}
            aria-label="Toggle compare"
          >
            <FaBalanceScale className="text-xs" />
          </button>
        </div>
      </div>

      {/* Product image */}
      <Link
        to={`/products/${data.id}`}
        className="relative h-48 bg-white rounded-xl p-4 mb-3 flex items-center justify-center overflow-hidden"
      >
        <img
          src={data.image}
          alt={data.title}
          loading="lazy"
          className="h-full w-full object-contain group-hover:scale-105 transition-transform duration-300"
        />
        <button
          onClick={handleQuickView}
          className="absolute bottom-2 inset-x-3 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 sm:translate-y-2 sm:group-hover:translate-y-0 focus-visible:translate-y-0 transition-all duration-200 bg-slate-900/85 hover:bg-slate-900 text-white text-xs font-semibold py-1.5 rounded-full flex items-center justify-center gap-1.5 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-amazonOrange"
        >
          <FaEye /> Quick View
        </button>
      </Link>

      {/* Brand & category */}
      <span className="text-[11px] font-semibold uppercase tracking-wider text-amazonTeal dark:text-sky-400">
        {data.brand || formatCategory(data.category)}
      </span>

      {/* Title */}
      <Link to={`/products/${data.id}`}>
        <h3 className="font-semibold text-sm text-slate-900 dark:text-slate-100 hover:text-amazonTeal dark:hover:text-sky-400 line-clamp-2 mt-1 min-h-[2.5rem] leading-snug">
          {data.title}
        </h3>
      </Link>

      {/* Rating */}
      <div className="mt-1.5">
        <StarRating rate={data.rating?.rate} count={data.rating?.count} />
      </div>

      {/* Price */}
      <div className="mt-2.5 flex items-baseline gap-2">
        <span className="text-xl font-extrabold text-slate-900 dark:text-white">
          {formatCurrency(data.price)}
        </span>
        {data.discountPercent > 0 && (
          <span className="text-xs text-slate-400 line-through">
            {formatCurrency(data.originalPrice)}
          </span>
        )}
      </div>

      {/* Prime & delivery */}
      <div className="mt-1.5 mb-3 flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-400 min-h-[20px]">
        {data.hasPrime && (
          <img src={Prime} alt="Prime" className="h-4 object-contain" />
        )}
        <span>
          Get it <strong>{deliveryEta}</strong>
        </span>
      </div>

      {/* Add to Cart */}
      <button onClick={handleAddToCart} className="mt-auto btn w-full text-xs py-2.5">
        {inCartItem ? (
          <>
            <FaCheck className="text-emerald-700" /> Added ({inCartItem.quantity}) &bull; Add More
          </>
        ) : (
          <>
            <FaShoppingCart /> Add to Cart
          </>
        )}
      </button>
    </article>
  );
}
