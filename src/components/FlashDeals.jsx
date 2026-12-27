import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaBolt, FaClock, FaFire } from "react-icons/fa";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";

import { addToBasket } from "../features/basket/basketSlice";
import { formatCurrency } from "../utils/formatters";
import StarRating from "./StarRating";

function useCountdown(initialSeconds = 14720) {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : initialSeconds));
    }, 1000);
    return () => clearInterval(timer);
  }, [initialSeconds]);

  const hrs = String(Math.floor(secondsLeft / 3600)).padStart(2, "0");
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");
  return { hrs, mins, secs };
}

export default function FlashDeals({ products = [] }) {
  const dispatch = useDispatch();
  const { hrs, mins, secs } = useCountdown();

  const deals = products
    .filter((p) => p.discountPercent >= 20)
    .sort((a, b) => b.discountPercent - a.discountPercent)
    .slice(0, 6);

  if (deals.length === 0) return null;

  return (
    <section className="card p-5 sm:p-6 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="inline-flex items-center gap-1.5 bg-gradient-to-r from-rose-600 to-orange-500 text-white text-xs font-extrabold px-3 py-1.5 rounded-full shadow">
            <FaBolt className="text-amber-200" /> LIGHTNING DEALS
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
            Flash Deals Ending Soon
          </h2>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold bg-slate-900 dark:bg-slate-800 text-white px-3 py-1.5 rounded-lg">
            <FaClock className="text-amazonOrange" />
            <span>{hrs}</span>:<span>{mins}</span>:<span>{secs}</span>
          </div>
        </div>
        <Link
          to="/deals"
          className="text-sm font-semibold text-amazonTeal dark:text-sky-400 hover:underline"
        >
          View all deals →
        </Link>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-2 no-scrollbar snap-x snap-mandatory">
        {deals.map((deal) => (
          <div
            key={deal.id}
            className="min-w-[235px] sm:min-w-[250px] max-w-[250px] snap-start border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col bg-slate-50/70 dark:bg-slate-800/40 hover:shadow-md transition"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="bg-rose-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                {deal.discountPercent}% OFF
              </span>
              <span className="text-[11px] font-semibold text-rose-600 dark:text-rose-400 flex items-center gap-1">
                <FaFire /> Hot
              </span>
            </div>

            <Link
              to={`/products/${deal.id}`}
              className="h-36 bg-white rounded-lg p-3 mb-3 flex items-center justify-center"
            >
              <img
                src={deal.image}
                alt={deal.title}
                className="h-full w-full object-contain hover:scale-105 transition-transform"
              />
            </Link>

            <Link
              to={`/products/${deal.id}`}
              className="text-sm font-semibold line-clamp-2 min-h-[2.5rem] hover:text-amazonTeal dark:hover:text-sky-400"
            >
              {deal.title}
            </Link>

            <div className="mt-1.5">
              <StarRating rate={deal.rating?.rate} count={deal.rating?.count} />
            </div>

            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-lg font-extrabold text-rose-600 dark:text-rose-400">
                {formatCurrency(deal.price)}
              </span>
              <span className="text-xs text-slate-400 line-through">
                {formatCurrency(deal.originalPrice)}
              </span>
            </div>

            {/* Claimed progress */}
            <div className="mt-2.5">
              <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-rose-500 to-amber-500"
                  style={{ width: `${deal.claimedPercent}%` }}
                />
              </div>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">
                {deal.claimedPercent}% claimed &bull; Only {deal.stock} left
              </p>
            </div>

            <button
              onClick={() => {
                dispatch(addToBasket({ ...deal, quantity: 1 }));
                toast.success("Deal added to cart!", { position: "bottom-right" });
              }}
              className="btn w-full text-xs mt-3 py-2"
            >
              Grab Deal
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
