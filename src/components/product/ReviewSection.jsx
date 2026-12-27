import { useMemo, useState } from "react";
import { FaStar, FaThumbsUp } from "react-icons/fa";
import { toast } from "react-toastify";

import StarRating from "../StarRating";
import { getSeedReviews } from "../../utils/formatters";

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

export default function ReviewSection({ product }) {
  const [userReviews, setUserReviews] = useState(() =>
    loadUserReviews(product.id)
  );
  const [helpfulVotes, setHelpfulVotes] = useState({});
  const [reviewForm, setReviewForm] = useState({
    author: "",
    rating: 5,
    title: "",
    comment: "",
  });

  const allReviews = useMemo(
    () => [...userReviews, ...getSeedReviews(product)],
    [product, userReviews]
  );

  const ratingDistribution = useMemo(() => {
    const base = product.rating?.rate || 4.2;
    return {
      5: base >= 4.5 ? 70 : 54,
      4: base >= 4.5 ? 19 : 25,
      3: 7,
      2: 2,
      1: 2,
    };
  }, [product]);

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
    saveUserReview(product.id, newReview);
    setUserReviews((prev) => [newReview, ...prev]);
    setReviewForm({ author: "", rating: 5, title: "", comment: "" });
    toast.success("Thanks! Your review has been posted.");
  };

  return (
    <section className="card p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
      <div className="lg:col-span-4 space-y-5">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
            Customer Reviews
          </h2>
          <div className="mt-2 flex items-center gap-2">
            <StarRating rate={product.rating?.rate} size="lg" showNumber />
            <span className="text-xs text-slate-500">
              {product.rating?.count?.toLocaleString()} global ratings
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
                aria-pressed={Boolean(helpfulVotes[review.id])}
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
  );
}
