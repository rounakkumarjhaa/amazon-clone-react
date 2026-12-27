import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import {
  FaBalanceScale,
  FaCheck,
  FaShoppingCart,
  FaTimes,
  FaTrophy,
} from "react-icons/fa";
import { toast } from "react-toastify";

import StarRating from "../components/StarRating";
import { addToBasket } from "../features/basket/basketSlice";
import {
  clearCompare,
  removeFromCompare,
  selectCompareList,
} from "../features/catalog/catalogSlice";
import { formatCategory, formatCurrency } from "../utils/formatters";

export default function Compare() {
  const dispatch = useDispatch();
  const items = useSelector(selectCompareList);

  const lowestPrice =
    items.length > 0 ? Math.min(...items.map((i) => i.price)) : null;
  const highestRate =
    items.length > 0
      ? Math.max(...items.map((i) => i.rating?.rate || 0))
      : null;

  return (
    <div className="px-3 sm:px-6 py-6 min-h-screen space-y-6">
      <div className="card p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold flex items-center gap-2.5">
            <FaBalanceScale className="text-indigo-500" /> Compare Products
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Compare up to 4 items side-by-side ({items.length}/4 selected)
          </p>
        </div>
        {items.length > 0 && (
          <button
            onClick={() => dispatch(clearCompare())}
            className="btn-secondary text-xs text-rose-600"
          >
            Clear Comparison
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="w-16 h-16 mx-auto rounded-full bg-indigo-50 dark:bg-indigo-950/40 flex items-center justify-center mb-4">
            <FaBalanceScale className="text-2xl text-indigo-400" />
          </div>
          <h2 className="text-xl font-bold mb-1">Nothing to compare yet</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">
            Tap the scale icon on any product card to compare specs and prices side-by-side.
          </p>
          <Link to="/" className="btn">
            Browse Catalog
          </Link>
        </div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[680px] text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800">
                <th className="text-left p-4 w-40 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Product
                </th>
                {items.map((item) => (
                  <th key={item.id} className="p-4 align-top relative min-w-[200px]">
                    <button
                      onClick={() => dispatch(removeFromCompare({ id: item.id }))}
                      className="absolute top-3 right-3 p-1.5 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-rose-100 text-slate-500 hover:text-rose-600"
                      aria-label="Remove from compare"
                    >
                      <FaTimes className="text-xs" />
                    </button>
                    <Link to={`/products/${item.id}`} className="block">
                      <div className="h-36 bg-white rounded-xl p-3 mb-3 flex items-center justify-center border border-slate-100">
                        <img
                          src={item.image}
                          alt={item.title}
                          className="h-full w-full object-contain"
                        />
                      </div>
                      <p className="font-bold text-slate-900 dark:text-white line-clamp-2 hover:text-amazonTeal">
                        {item.title}
                      </p>
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              <tr>
                <td className="p-4 font-semibold text-slate-500">Price</td>
                {items.map((item) => (
                  <td key={item.id} className="p-4">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xl font-extrabold">
                        {formatCurrency(item.price)}
                      </span>
                      {item.price === lowestPrice && items.length > 1 && (
                        <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded-full">
                          <FaTrophy /> Best Price
                        </span>
                      )}
                    </div>
                    {item.discountPercent > 0 && (
                      <p className="text-xs text-rose-500 font-semibold mt-0.5">
                        -{item.discountPercent}% off ({formatCurrency(item.originalPrice)})
                      </p>
                    )}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-slate-500">Customer Rating</td>
                {items.map((item) => (
                  <td key={item.id} className="p-4">
                    <StarRating
                      rate={item.rating?.rate}
                      count={item.rating?.count}
                      showNumber
                    />
                    {item.rating?.rate === highestRate && items.length > 1 && (
                      <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 text-[10px] font-bold px-2 py-0.5 rounded-full mt-1">
                        <FaTrophy /> Top Rated
                      </span>
                    )}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-slate-500">Brand</td>
                {items.map((item) => (
                  <td key={item.id} className="p-4 font-medium">
                    {item.brand || "PrimePick"}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-slate-500">Department</td>
                {items.map((item) => (
                  <td key={item.id} className="p-4">
                    {formatCategory(item.category)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-slate-500">Prime Eligible</td>
                {items.map((item) => (
                  <td key={item.id} className="p-4">
                    {item.hasPrime ? (
                      <span className="inline-flex items-center gap-1 text-sky-600 dark:text-sky-400 font-bold">
                        <FaCheck /> Yes — Next Day
                      </span>
                    ) : (
                      <span className="text-slate-400">Standard Shipping</span>
                    )}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-slate-500">Availability</td>
                {items.map((item) => (
                  <td
                    key={item.id}
                    className="p-4 text-emerald-700 dark:text-emerald-400 font-semibold"
                  >
                    In Stock ({item.stock})
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-slate-500">Action</td>
                {items.map((item) => (
                  <td key={item.id} className="p-4">
                    <button
                      onClick={() => {
                        dispatch(addToBasket({ ...item, quantity: 1 }));
                        toast.success("Added to cart");
                      }}
                      className="btn w-full text-xs"
                    >
                      <FaShoppingCart /> Add to Cart
                    </button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
