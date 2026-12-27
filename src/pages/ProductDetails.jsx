import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  FaArrowLeft,
  FaCheckCircle,
  FaHeart,
  FaRegHeart,
  FaBalanceScale,
  FaShareAlt,
  FaShieldAlt,
  FaTruck,
  FaUndo,
  FaShoppingCart,
  FaBolt,
  FaThumbsUp,
  FaStar,
} from "react-icons/fa";
import { toast } from "react-toastify";

import Prime from "../assets/prime.png";
import StarRating from "../components/StarRating";
import Product from "../components/Product";
import { addToBasket } from "../features/basket/basketSlice";
import {
  addRecentlyViewed,
  selectCompareList,
  selectDeliveryLocation,
  selectProducts,
  setProducts,
  toggleCompare,
} from "../features/catalog/catalogSlice";
import {
  selectIsWishlisted,
  toggleWishlist,
} from "../features/wishlist/wishlistSlice";
import { getProducts } from "../utils/getProducts";
import {
  formatCategory,
  formatCurrency,
  getDeliveryEstimate,
  getSeedReviews,
} from "../utils/formatters";

const REVIEWS_KEY = "amz-clone-user-reviews";

function loadUserReviews(productId) {
  try {
    const raw = JSON.parse(localStorage.getItem(REVIEWS_KEY) || "{}");
    return raw[String(productId)] || [];
  } catch {
    return [];
  }
}

function saveUserReview(productId, review) {
  try {
    const raw = JSON.parse(localStorage.getItem(REVIEWS_KEY) || "{}");
    const list = raw[String(productId)] || [];
    raw[String(productId)] = [review, ...list];
    localStorage.setItem(REVIEWS_KEY, JSON.stringify(raw));
  } catch {
    // ignore storage quota errors
  }
}

export default function ProductDetails() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const allProducts = useSelector(selectProducts);
  const location = useSelector(selectDeliveryLocation);
  const compareList = useSelector(selectCompareList);
  const isWishlisted = useSelector(selectIsWishlisted(id));

  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [zoomed, setZoomed] = useState(false);

  const [userReviews, setUserReviews] = useState([]);
  const [helpfulVotes, setHelpfulVotes] = useState({});
  const [reviewForm, setReviewForm] = useState({
    author: "",
    rating: 5,
    title: "",
    comment: "",
  });

  useEffect(() => {
    let active = true;
    setLoading(true);
    setQty(1);

    async function load() {
      const [item, catalog] = await Promise.all([
        getProducts(id),
        allProducts.length === 0 ? getProducts() : Promise.resolve(allProducts),
      ]);
      if (!active) return;
      if (allProducts.length === 0 && Array.isArray(catalog)) {
        dispatch(setProducts(catalog));
      }
      setDetails(item);
      if (item) {
        dispatch(addRecentlyViewed(item));
        setUserReviews(loadUserReviews(item.id));
      }
      setLoading(false);
    }

    load();
    return () => {
      active = false;
    };
  }, [id, dispatch, allProducts.length]); // eslint-disable-line react-hooks/exhaustive-deps

  const allReviews = useMemo(() => {
    if (!details) return [];
    return [...userReviews, ...getSeedReviews(details)];
  }, [details, userReviews]);

  const ratingDistribution = useMemo(() => {
    const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    if (!details) return counts;
    const base = details.rating?.rate || 4.2;
    counts[5] = base >= 4.5 ? 70 : 54;
    counts[4] = base >= 4.5 ? 19 : 25;
    counts[3] = 7;
    counts[2] = 2;
    counts[1] = 2;
    return counts;
  }, [details]);

  const related = useMemo(() => {
    if (!details) return [];
    return allProducts
      .filter((p) => p.category === details.category && String(p.id) !== String(details.id))
      .slice(0, 4);
  }, [allProducts, details]);

  if (loading) {
    return (
      <div className="px-4 py-8 min-h-screen">
        <div className="card p-8 grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div className="h-[420px] rounded-xl skeleton" />
          <div className="space-y-4">
            <div className="h-4 w-32 rounded skeleton" />
            <div className="h-8 w-full rounded skeleton" />
            <div className="h-6 w-48 rounded skeleton" />
            <div className="h-12 w-40 rounded skeleton" />
            <div className="h-24 w-full rounded skeleton" />
            <div className="h-12 w-full rounded-full skeleton" />
          </div>
        </div>
      </div>
    );
  }

  if (!details) {
    return (
      <div className="px-4 py-16 text-center min-h-[70vh]">
        <h2 className="text-2xl font-bold mb-2">Product not found</h2>
        <p className="text-slate-500 mb-6">
          This item may have moved or is currently unavailable.
        </p>
        <Link to="/" className="btn">
          ← Back to Store
        </Link>
      </div>
    );
  }

  const isCompared = compareList.some((p) => String(p.id) === String(details.id));
  const deliveryEta = getDeliveryEstimate(details.hasPrime, location.daysOffset);

  const handleAddToCart = () => {
    dispatch(addToBasket({ ...details, quantity: qty }));
    toast.success(`Added ${qty} × item to cart`, { position: "bottom-right" });
  };

  const handleBuyNow = () => {
    dispatch(addToBasket({ ...details, quantity: qty }));
    navigate("/checkout");
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    toast.success("Product link copied to clipboard!", { position: "bottom-right" });
  };

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (!reviewForm.comment.trim()) {
      toast.warning("Please write a short review comment");
      return;
    }
    const newReview = {
      id: `user-${Date.now()}`,
      author: reviewForm.author.trim() || "Verified Shopper",
      rating: Number(reviewForm.rating),
      title: reviewForm.title.trim() || "Customer Review",
      comment: reviewForm.comment.trim(),
      date: new Date().toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      }),
      verified: true,
      helpful: 0,
    };
    saveUserReview(details.id, newReview);
    setUserReviews((prev) => [newReview, ...prev]);
    setReviewForm({ author: "", rating: 5, title: "", comment: "" });
    toast.success("Thanks! Your review has been posted.");
  };

  return (
    <div className="px-3 sm:px-6 py-6 space-y-8 min-h-screen">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400 flex-wrap">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-amazonTeal dark:text-sky-400 font-semibold hover:underline"
        >
          <FaArrowLeft className="text-xs" /> Home
        </Link>
        <span>/</span>
        <Link
          to={`/search?category=${encodeURIComponent(details.category)}`}
          className="hover:underline"
        >
          {formatCategory(details.category)}
        </Link>
        <span>/</span>
        <span className="text-slate-800 dark:text-slate-200 font-medium line-clamp-1">
          {details.title}
        </span>
      </nav>

      {/* Main product section */}
      <section className="card p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Image gallery with hover zoom */}
        <div className="lg:col-span-5">
          <div
            onMouseEnter={() => setZoomed(true)}
            onMouseLeave={() => setZoomed(false)}
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const x = ((e.clientX - rect.left) / rect.width) * 100;
              const y = ((e.clientY - rect.top) / rect.height) * 100;
              setZoomOrigin({ x, y });
            }}
            className="bg-white rounded-2xl border border-slate-200 dark:border-slate-700 p-8 h-[360px] sm:h-[440px] flex items-center justify-center overflow-hidden relative cursor-zoom-in"
          >
            {details.discountPercent > 0 && (
              <span className="absolute top-3 left-3 z-10 bg-rose-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow">
                Save {details.discountPercent}%
              </span>
            )}
            <img
              src={details.image}
              alt={details.title}
              style={{
                transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                transform: zoomed ? "scale(1.65)" : "scale(1)",
              }}
              className="max-h-full max-w-full object-contain transition-transform duration-150"
            />
          </div>
          <p className="text-[11px] text-center text-slate-400 mt-2">
            Hover over image to zoom in
          </p>
        </div>

        {/* Center details */}
        <div className="lg:col-span-4 space-y-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-xs font-bold uppercase tracking-wider text-amazonTeal dark:text-sky-400">
              Visit the {details.brand} Store
            </span>
            {details.badges?.[0] && (
              <span className="bg-amazonDarkBlue text-amazonOrange text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                {details.badges[0]}
              </span>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white leading-tight">
            {details.title}
          </h1>

          <div className="flex items-center gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
            <StarRating
              rate={details.rating?.rate}
              count={details.rating?.count}
              size="md"
              showNumber
            />
          </div>

          {/* Pricing */}
          <div className="space-y-1">
            <div className="flex items-baseline gap-3">
              {details.discountPercent > 0 && (
                <span className="text-xl font-bold text-rose-600 dark:text-rose-400">
                  -{details.discountPercent}%
                </span>
              )}
              <span className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
                {formatCurrency(details.price)}
              </span>
            </div>
            {details.discountPercent > 0 && (
              <p className="text-xs text-slate-500">
                List Price:{" "}
                <span className="line-through">
                  {formatCurrency(details.originalPrice)}
                </span>{" "}
                &bull; You save{" "}
                <strong className="text-emerald-600 dark:text-emerald-400">
                  {formatCurrency(details.originalPrice - details.price)}
                </strong>
              </p>
            )}
          </div>

          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            {details.description}
          </p>

          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-2">
              About this item
            </h3>
            <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-300 list-disc pl-5">
              {(details.highlights || []).map((bullet, i) => (
                <li key={i}>{bullet}</li>
              ))}
            </ul>
          </div>

          <div className="flex items-center gap-2 pt-2">
            <button onClick={handleShare} className="btn-secondary text-xs">
              <FaShareAlt /> Share
            </button>
            <button
              onClick={() => {
                if (!isCompared && compareList.length >= 4) {
                  toast.warning("Compare up to 4 products at once");
                  return;
                }
                dispatch(toggleCompare(details));
                toast.info(isCompared ? "Removed from compare" : "Added to compare");
              }}
              className={`btn-secondary text-xs ${
                isCompared ? "border-indigo-500 text-indigo-600 dark:text-indigo-400" : ""
              }`}
            >
              <FaBalanceScale /> {isCompared ? "In Compare" : "Compare"}
            </button>
          </div>
        </div>

        {/* Right Buy Box */}
        <aside className="lg:col-span-3">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 p-5 space-y-4 sticky top-32">
            <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {formatCurrency(details.price)}
            </p>

            <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
              {details.hasPrime && (
                <img src={Prime} alt="Prime" className="h-5 object-contain mb-1" />
              )}
              <p className="flex items-center gap-2">
                <FaTruck className="text-amazonTeal shrink-0" />
                <span>
                  FREE delivery <strong>{deliveryEta}</strong> to{" "}
                  <span className="font-semibold">{location.label.split(",")[0]}</span>
                </span>
              </p>
              <p className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-bold text-sm pt-1">
                <FaCheckCircle /> In Stock ({details.stock} left)
              </p>
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="detail-qty" className="text-xs font-semibold">
                Quantity:
              </label>
              <select
                id="detail-qty"
                value={qty}
                onChange={(e) => setQty(Number(e.target.value))}
                className="input py-1.5 w-24"
              >
                {[1, 2, 3, 4, 5, 6, 8, 10].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2.5">
              <button onClick={handleAddToCart} className="btn w-full py-2.5">
                <FaShoppingCart /> Add to Cart
              </button>
              <button onClick={handleBuyNow} className="btn-orange w-full py-2.5">
                <FaBolt /> Buy Now
              </button>
              <button
                onClick={() => {
                  dispatch(toggleWishlist(details));
                  toast.info(
                    isWishlisted ? "Removed from Wishlist" : "Saved to Wishlist",
                    { position: "bottom-right" }
                  );
                }}
                className="btn-secondary w-full py-2 text-xs"
              >
                {isWishlisted ? (
                  <>
                    <FaHeart className="text-rose-500" /> Saved in Wishlist
                  </>
                ) : (
                  <>
                    <FaRegHeart /> Add to Wishlist
                  </>
                )}
              </button>
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-700 space-y-1.5 text-[11px] text-slate-500 dark:text-slate-400">
              <p className="flex items-center gap-2">
                <FaShieldAlt /> Secure encrypted transaction
              </p>
              <p className="flex items-center gap-2">
                <FaUndo /> Eligible for 30-day free returns
              </p>
            </div>
          </div>
        </aside>
      </section>

      {/* Reviews Section */}
      <section className="card p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4 space-y-5">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Customer Reviews
            </h2>
            <div className="mt-2 flex items-center gap-2">
              <StarRating rate={details.rating?.rate} size="lg" showNumber />
              <span className="text-xs text-slate-500">
                {details.rating?.count?.toLocaleString()} global ratings
              </span>
            </div>
          </div>

          <div className="space-y-2">
            {[5, 4, 3, 2, 1].map((star) => (
              <div key={star} className="flex items-center gap-2.5 text-xs">
                <span className="w-12 font-semibold text-amazonTeal dark:text-sky-400">
                  {star} star
                </span>
                <div className="flex-1 h-2.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                  <div
                    className="h-full bg-amber-400 rounded-full"
                    style={{ width: `${ratingDistribution[star]}%` }}
                  />
                </div>
                <span className="w-9 text-right text-slate-500">
                  {ratingDistribution[star]}%
                </span>
              </div>
            ))}
          </div>

          {/* Write a review form */}
          <form
            onSubmit={handleReviewSubmit}
            className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3"
          >
            <h3 className="font-bold text-sm">Write a Customer Review</h3>
            <input
              type="text"
              placeholder="Your name (optional)"
              value={reviewForm.author}
              onChange={(e) =>
                setReviewForm((f) => ({ ...f, author: e.target.value }))
              }
              className="input"
            />
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold">Rating:</span>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewForm((f) => ({ ...f, rating: star }))}
                    className="p-0.5"
                    aria-label={`Rate ${star} stars`}
                  >
                    <FaStar
                      className={
                        star <= reviewForm.rating
                          ? "text-amber-400 text-lg"
                          : "text-slate-300 dark:text-slate-600 text-lg"
                      }
                    />
                  </button>
                ))}
              </div>
            </div>
            <input
              type="text"
              placeholder="Headline (e.g., Great value!)"
              value={reviewForm.title}
              onChange={(e) =>
                setReviewForm((f) => ({ ...f, title: e.target.value }))
              }
              className="input"
            />
            <textarea
              rows={3}
              placeholder="Share what you liked or disliked..."
              value={reviewForm.comment}
              onChange={(e) =>
                setReviewForm((f) => ({ ...f, comment: e.target.value }))
              }
              className="input"
            />
            <button type="submit" className="btn w-full">
              Post Review
            </button>
          </form>
        </div>

        <div className="lg:col-span-8 space-y-4">
          <h3 className="font-bold text-base">Top Reviews ({allReviews.length})</h3>
          {allReviews.map((review) => {
            const extraHelpful = helpfulVotes[review.id] ? 1 : 0;
            return (
              <article
                key={review.id}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 space-y-2"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-amazonDarkBlue text-amazonOrange text-xs font-bold flex items-center justify-center">
                      {review.author.charAt(0).toUpperCase()}
                    </div>
                    <span className="text-sm font-semibold">{review.author}</span>
                    {review.verified && (
                      <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400">
                        Verified Purchase
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-slate-400">{review.date}</span>
                </div>
                <div className="flex items-center gap-2">
                  <StarRating rate={review.rating} />
                  <h4 className="font-bold text-sm">{review.title}</h4>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  {review.comment}
                </p>
                <button
                  onClick={() =>
                    setHelpfulVotes((prev) => ({
                      ...prev,
                      [review.id]: !prev[review.id],
                    }))
                  }
                  className={`text-xs inline-flex items-center gap-1.5 px-3 py-1 rounded-full border transition ${
                    helpfulVotes[review.id]
                      ? "border-emerald-500 text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30"
                      : "border-slate-300 dark:border-slate-700 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  <FaThumbsUp className="text-[10px]" /> Helpful (
                  {review.helpful + extraHelpful})
                </button>
              </article>
            );
          })}
        </div>
      </section>

      {/* Related products */}
      {related.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Customers Also Viewed
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {related.map((item) => (
              <Product key={item.id} data={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
