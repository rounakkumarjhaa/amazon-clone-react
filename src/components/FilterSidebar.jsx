import { useDispatch, useSelector } from "react-redux";
import { FaFilter, FaRedo, FaStar } from "react-icons/fa";
import {
  resetFilters,
  selectCatalog,
  setMaxPrice,
  setMinRating,
  setPrimeOnly,
  setSelectedCategory,
} from "../features/catalog/catalogSlice";
import { formatCategory, formatCurrency } from "../utils/formatters";

export default function FilterSidebar({ categories = [], resultCount = 0 }) {
  const dispatch = useDispatch();
  const { selectedCategory, primeOnly, minRating, maxPrice } =
    useSelector(selectCatalog);

  return (
    <aside className="card p-5 space-y-6 h-fit sticky top-32">
      <div className="flex items-center justify-between">
        <h2 className="font-bold text-sm uppercase tracking-wider flex items-center gap-2 text-slate-800 dark:text-slate-100">
          <FaFilter className="text-amazonOrange" /> Filters
        </h2>
        <button
          onClick={() => dispatch(resetFilters())}
          className="text-xs font-semibold text-amazonTeal dark:text-sky-400 hover:underline flex items-center gap-1"
        >
          <FaRedo className="text-[10px]" /> Reset
        </button>
      </div>

      <p className="text-xs text-slate-500 dark:text-slate-400 -mt-3">
        Showing <strong>{resultCount}</strong>{" "}
        {resultCount === 1 ? "product" : "products"}
      </p>

      {/* Prime toggle */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
          Delivery
        </h3>
        <label className="flex items-center gap-2.5 cursor-pointer text-sm">
          <input
            type="checkbox"
            checked={primeOnly}
            onChange={(e) => dispatch(setPrimeOnly(e.target.checked))}
            className="w-4 h-4 accent-amber-500 rounded"
          />
          <span className="font-semibold text-sky-600 dark:text-sky-400">
            Prime
          </span>
          <span className="text-slate-600 dark:text-slate-300">
            Next-Day Delivery
          </span>
        </label>
      </div>

      {/* Category */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
          Department
        </h3>
        <div className="space-y-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => dispatch(setSelectedCategory(cat))}
              className={`w-full text-left px-3 py-1.5 rounded-lg text-sm transition ${
                selectedCategory === cat
                  ? "bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-300 font-semibold"
                  : "hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
              }`}
            >
              {cat === "all" ? "All Departments" : formatCategory(cat)}
            </button>
          ))}
        </div>
      </div>

      {/* Price range */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Max Price
          </h3>
          <span className="text-xs font-bold text-slate-900 dark:text-white">
            {maxPrice >= 1000 ? "Any" : formatCurrency(maxPrice)}
          </span>
        </div>
        <input
          type="range"
          min="20"
          max="1000"
          step="10"
          value={maxPrice}
          onChange={(e) => dispatch(setMaxPrice(Number(e.target.value)))}
          className="w-full accent-amber-500 cursor-pointer"
        />
        <div className="flex justify-between text-[10px] text-slate-400 mt-1">
          <span>$20</span>
          <span>$250</span>
          <span>$500</span>
          <span>$1000+</span>
        </div>
      </div>

      {/* Rating */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
          Customer Rating
        </h3>
        <div className="space-y-1">
          {[4.5, 4, 3, 0].map((stars) => (
            <button
              key={stars}
              onClick={() => dispatch(setMinRating(stars))}
              className={`w-full text-left px-3 py-1.5 rounded-lg text-sm flex items-center gap-2 transition ${
                minRating === stars
                  ? "bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-300 font-semibold"
                  : "hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
              }`}
            >
              {stars === 0 ? (
                "All ratings"
              ) : (
                <>
                  <FaStar className="text-amber-400 text-xs" />
                  <span>{stars}+ Stars &amp; Up</span>
                </>
              )}
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}
