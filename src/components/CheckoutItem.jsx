import { FaBookmark, FaMinus, FaPlus, FaTrash } from "react-icons/fa";
import { useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";

import Prime from "../assets/prime.png";
import StarRating from "./StarRating";
import {
  decrementQty,
  incrementQty,
  moveToSaved,
  removeFromBasket,
} from "../features/basket/basketSlice";
import { formatCategory, formatCurrency } from "../utils/formatters";

export default function CheckoutItem({ data }) {
  const dispatch = useDispatch();
  const qty = data.quantity || 1;
  const lineTotal = (Number(data.price) || 0) * qty;

  return (
    <article className="flex flex-col sm:flex-row gap-5 pb-6 border-b border-slate-200 dark:border-slate-800 last:border-b-0 last:pb-0">
      {/* Image */}
      <Link
        to={`/products/${data.id}`}
        className="w-full sm:w-36 h-36 bg-white rounded-xl p-3 border border-slate-200 dark:border-slate-700 shrink-0 flex items-center justify-center"
      >
        <img
          src={data.image}
          alt={data.title}
          className="w-full h-full object-contain"
        />
      </Link>

      {/* Details */}
      <div className="flex-1 space-y-1.5 min-w-0">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <span className="text-[11px] uppercase tracking-wider font-semibold text-amazonTeal dark:text-sky-400">
              {data.brand || formatCategory(data.category)}
            </span>
            <Link to={`/products/${data.id}`}>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white hover:text-amazonTeal dark:hover:text-sky-400 line-clamp-2">
                {data.title}
              </h3>
            </Link>
          </div>
          <div className="text-right shrink-0">
            <p className="text-lg font-extrabold text-slate-900 dark:text-white">
              {formatCurrency(lineTotal)}
            </p>
            {qty > 1 && (
              <p className="text-[11px] text-slate-500">
                {formatCurrency(data.price)} each
              </p>
            )}
          </div>
        </div>

        <StarRating rate={data.rating?.rate} count={data.rating?.count} />

        <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-400 font-semibold">
          <span>In Stock</span>
          {data.hasPrime && (
            <img src={Prime} alt="Prime" className="h-4 object-contain" />
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <div className="inline-flex items-center border border-slate-300 dark:border-slate-700 rounded-full overflow-hidden bg-slate-50 dark:bg-slate-800">
            <button
              onClick={() => dispatch(decrementQty({ id: data.id }))}
              className="px-3 py-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs transition"
              aria-label="Decrease quantity"
            >
              <FaMinus />
            </button>
            <span className="px-3.5 text-xs font-bold">{qty}</span>
            <button
              onClick={() => dispatch(incrementQty({ id: data.id }))}
              className="px-3 py-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs transition"
              aria-label="Increase quantity"
            >
              <FaPlus />
            </button>
          </div>

          <button
            onClick={() => {
              dispatch(moveToSaved({ id: data.id }));
              toast.info("Saved for later", { position: "bottom-right" });
            }}
            className="text-xs font-semibold text-amazonTeal dark:text-sky-400 hover:underline inline-flex items-center gap-1"
          >
            <FaBookmark className="text-[10px]" /> Save for later
          </button>

          <button
            onClick={() => {
              dispatch(removeFromBasket({ id: data.id }));
              toast.info("Removed from basket", { position: "bottom-right" });
            }}
            className="text-xs font-semibold text-rose-500 hover:underline inline-flex items-center gap-1"
          >
            <FaTrash className="text-[10px]" /> Remove
          </button>
        </div>
      </div>
    </article>
  );
}
