import { useMemo, useRef, useState, useEffect } from "react";
import { FaSearch, FaTimes } from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom";

import StarRating from "../StarRating";
import { formatCategory, formatCurrency } from "../../utils/formatters";
import { useDebounce } from "../../hooks/useDebounce";

export default function SearchBar({
  query,
  setQuery,
  searchCat,
  setSearchCat,
  categories,
  catalogProducts,
  onSubmit,
}) {
  const navigate = useNavigate();
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const searchWrapRef = useRef(null);
  const debouncedQuery = useDebounce(query, 180);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target)) {
        setShowSuggestions(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const suggestions = useMemo(() => {
    const trimmed = debouncedQuery.trim().toLowerCase();
    if (!trimmed) return [];
    return catalogProducts
      .filter((p) => {
        const matchesCat = searchCat === "all" || p.category === searchCat;
        const matchesText =
          p.title?.toLowerCase().includes(trimmed) ||
          p.category?.toLowerCase().includes(trimmed) ||
          p.brand?.toLowerCase().includes(trimmed);
        return matchesCat && matchesText;
      })
      .slice(0, 6);
  }, [catalogProducts, debouncedQuery, searchCat]);

  useEffect(() => {
    setActiveIndex(-1);
  }, [debouncedQuery, searchCat]);

  const handleFormSubmit = (e) => {
    if (activeIndex >= 0 && suggestions[activeIndex]) {
      e.preventDefault();
      const chosen = suggestions[activeIndex];
      setShowSuggestions(false);
      setActiveIndex(-1);
      navigate(`/products/${chosen.id}`);
      return;
    }
    setShowSuggestions(false);
    setActiveIndex(-1);
    onSubmit(e);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Escape") {
      setShowSuggestions(false);
      setActiveIndex(-1);
      return;
    }
    if (!showSuggestions || suggestions.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
    }
  };

  const isListOpen = showSuggestions && query.trim().length > 0;
  const activeOptionId =
    activeIndex >= 0 && suggestions[activeIndex]
      ? `search-option-${suggestions[activeIndex].id}`
      : undefined;

  return (
    <div ref={searchWrapRef} className="relative w-full sm:flex-1 order-last sm:order-none">
      <form
        onSubmit={handleFormSubmit}
        className="flex h-10 rounded-md overflow-hidden ring-2 ring-transparent focus-within:ring-amazonOrange transition shadow-sm"
      >
        <select
          value={searchCat}
          onChange={(e) => setSearchCat(e.target.value)}
          className="hidden md:block bg-slate-100 text-slate-700 text-xs font-medium px-2.5 border-r border-slate-300 focus:outline-none cursor-pointer max-w-[140px]"
          aria-label="Search category"
        >
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat === "all" ? "All" : formatCategory(cat)}
            </option>
          ))}
        </select>
        <input
          type="text"
          role="combobox"
          aria-expanded={isListOpen}
          aria-controls="search-suggestions-list"
          aria-autocomplete="list"
          aria-activedescendant={activeOptionId}
          value={query}
          onFocus={() => setShowSuggestions(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setShowSuggestions(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Search products, brands, and categories..."
          className="flex-1 px-3.5 text-sm text-slate-900 bg-white placeholder:text-slate-400 focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setActiveIndex(-1);
            }}
            className="bg-white text-slate-400 hover:text-slate-700 px-2"
            aria-label="Clear search"
          >
            <FaTimes />
          </button>
        )}
        <button
          type="submit"
          className="bg-amazonOrange hover:bg-amber-400 text-slate-900 px-4 flex items-center justify-center transition"
          aria-label="Search"
        >
          <FaSearch className="text-base" />
        </button>
      </form>

      {isListOpen && (
        <div
          id="search-suggestions-list"
          role="listbox"
          aria-label="Search suggestions"
          className="absolute left-0 right-0 top-11 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden z-[70]"
        >
          {suggestions.length === 0 ? (
            <div className="p-4 text-sm text-slate-500 text-center">
              No instant matches for &ldquo;{query}&rdquo;. Press Enter to browse
              all results.
            </div>
          ) : (
            <>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {suggestions.map((product, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <Link
                      key={product.id}
                      id={`search-option-${product.id}`}
                      role="option"
                      aria-selected={isActive}
                      to={`/products/${product.id}`}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => {
                        setShowSuggestions(false);
                        setActiveIndex(-1);
                      }}
                      className={`flex items-center gap-3 p-3 transition ${
                        isActive
                          ? "bg-amber-50 dark:bg-slate-800"
                          : "hover:bg-amber-50 dark:hover:bg-slate-800"
                      }`}
                    >
                      <img
                        src={product.image}
                        alt={product.title}
                        className="w-11 h-11 object-contain bg-white rounded p-1 border border-slate-200 shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium line-clamp-1">
                          {product.title}
                        </p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <StarRating rate={product.rating?.rate} size="sm" />
                          <span className="text-[11px] text-slate-500 capitalize">
                            {product.category}
                          </span>
                        </div>
                      </div>
                      <span className="text-sm font-bold text-slate-900 dark:text-white shrink-0">
                        {formatCurrency(product.price)}
                      </span>
                    </Link>
                  );
                })}
              </div>
              <button
                onClick={handleFormSubmit}
                className="w-full py-2.5 text-xs font-semibold text-amazonTeal dark:text-sky-400 bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 border-t border-slate-200 dark:border-slate-700"
              >
                See all results for &ldquo;{query}&rdquo; →
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
