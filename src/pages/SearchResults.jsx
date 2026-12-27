import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams, Link } from "react-router-dom";
import { FaTh, FaList, FaSearch } from "react-icons/fa";

import Product from "../components/Product";
import FilterSidebar from "../components/FilterSidebar";
import ProductSkeleton from "../components/ProductSkeleton";
import {
  resetFilters,
  selectCatalog,
  selectProducts,
  setProducts,
  setSearchQuery,
  setSelectedCategory,
  setSortBy,
} from "../features/catalog/catalogSlice";
import { getCategories, getProducts } from "../utils/getProducts";
import { formatCategory } from "../utils/formatters";

export default function SearchResults() {
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const products = useSelector(selectProducts);
  const { searchQuery, selectedCategory, sortBy, primeOnly, minRating, maxPrice } =
    useSelector(selectCatalog);

  const [viewMode, setViewMode] = useState("grid");
  const [loading, setLoading] = useState(products.length === 0);

  // Sync URL query params to Redux
  useEffect(() => {
    const q = searchParams.get("q") ?? "";
    const cat = searchParams.get("category") ?? "all";
    dispatch(setSearchQuery(q));
    dispatch(setSelectedCategory(cat));
  }, [searchParams, dispatch]);

  useEffect(() => {
    if (products.length === 0) {
      getProducts().then((data) => {
        dispatch(setProducts(data));
        setLoading(false);
      });
    } else {
      setLoading(false);
    }
  }, [products.length, dispatch]);

  const categories = useMemo(() => getCategories(products), [products]);

  const filtered = useMemo(() => {
    const q = (searchQuery || "").trim().toLowerCase();
    let list = products.filter((p) => {
      if (selectedCategory !== "all" && p.category !== selectedCategory) return false;
      if (primeOnly && !p.hasPrime) return false;
      if ((p.rating?.rate || 0) < minRating) return false;
      if (maxPrice < 1000 && p.price > maxPrice) return false;
      if (q) {
        const hay = `${p.title} ${p.description} ${p.category} ${p.brand}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });

    list = [...list];
    switch (sortBy) {
      case "price-asc":
        return list.sort((a, b) => a.price - b.price);
      case "price-desc":
        return list.sort((a, b) => b.price - a.price);
      case "rating":
        return list.sort((a, b) => (b.rating?.rate || 0) - (a.rating?.rate || 0));
      case "discount":
        return list.sort((a, b) => (b.discountPercent || 0) - (a.discountPercent || 0));
      default:
        return list;
    }
  }, [products, searchQuery, selectedCategory, sortBy, primeOnly, minRating, maxPrice]);

  return (
    <div className="px-3 sm:px-6 py-6 min-h-screen">
      {/* Header bar */}
      <div className="card p-4 mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            <Link to="/" className="hover:underline text-amazonTeal dark:text-sky-400">
              Home
            </Link>{" "}
            / Search
          </p>
          <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
            {searchQuery
              ? `Results for "${searchQuery}"`
              : selectedCategory !== "all"
              ? formatCategory(selectedCategory)
              : "All Products"}{" "}
            <span className="text-sm font-normal text-slate-500">
              ({filtered.length})
            </span>
          </h1>
        </div>
        <div className="flex items-center gap-2.5">
          <select
            value={sortBy}
            onChange={(e) => dispatch(setSortBy(e.target.value))}
            className="input w-48"
            aria-label="Sort results"
          >
            <option value="featured">Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Avg. Customer Review</option>
            <option value="discount">Biggest Discounts</option>
          </select>
          <div className="hidden sm:flex border border-slate-300 dark:border-slate-700 rounded-lg overflow-hidden">
            <button
              onClick={() => setViewMode("grid")}
              className={`p-2.5 ${
                viewMode === "grid"
                  ? "bg-amazonDarkBlue text-white dark:bg-amazonOrange dark:text-slate-900"
                  : "bg-white dark:bg-slate-800 text-slate-500"
              }`}
              aria-label="Grid view"
            >
              <FaTh />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`p-2.5 ${
                viewMode === "list"
                  ? "bg-amazonDarkBlue text-white dark:bg-amazonOrange dark:text-slate-900"
                  : "bg-white dark:bg-slate-800 text-slate-500"
              }`}
              aria-label="List view"
            >
              <FaList />
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-6">
        <FilterSidebar categories={categories} resultCount={filtered.length} />

        <div>
          {loading ? (
            <ProductSkeleton count={6} />
          ) : filtered.length === 0 ? (
            <div className="card p-12 text-center">
              <div className="w-16 h-16 mx-auto rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4">
                <FaSearch className="text-2xl text-slate-400" />
              </div>
              <h2 className="text-xl font-bold mb-1">No matching products found</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">
                Try clearing a filter or searching for a broader term.
              </p>
              <button
                onClick={() => {
                  dispatch(resetFilters());
                  dispatch(setSearchQuery(""));
                }}
                className="btn"
              >
                Reset All Filters
              </button>
            </div>
          ) : viewMode === "list" ? (
            <div className="space-y-4">
              {filtered.map((p) => (
                <Product key={p.id} data={p} variant="list" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {filtered.map((p) => (
                <Product key={p.id} data={p} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
