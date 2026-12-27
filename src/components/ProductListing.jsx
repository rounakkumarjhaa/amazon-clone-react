import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { FaShieldAlt, FaTruck, FaUndo, FaHeadset } from "react-icons/fa";

import Product from "./Product";
import ProductSkeleton from "./ProductSkeleton";
import Banner from "../assets/banner.jpg";
import FlashDeals from "./FlashDeals";
import CategoryBento from "./CategoryBento";
import { getCatalogSource, getCategories, getProducts } from "../utils/getProducts";
import {
  selectProducts,
  selectRecentlyViewed,
  setProducts,
} from "../features/catalog/catalogSlice";
import { formatCategory } from "../utils/formatters";

export default function ProductListing() {
  const dispatch = useDispatch();
  const storeProducts = useSelector(selectProducts);
  const recentlyViewed = useSelector(selectRecentlyViewed);

  const [loading, setLoading] = useState(storeProducts.length === 0);
  const [activeCategory, setActiveCategory] = useState("all");
  const [sortBy, setSortBy] = useState("featured");
  const [usingFallback, setUsingFallback] = useState(
    getCatalogSource() === "fallback"
  );

  useEffect(() => {
    let active = true;
    async function load() {
      if (storeProducts.length === 0) setLoading(true);
      const data = await getProducts();
      if (active) {
        dispatch(setProducts(data));
        setUsingFallback(getCatalogSource() === "fallback");
        setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [dispatch, storeProducts.length]);

  const categories = useMemo(
    () => getCategories(storeProducts),
    [storeProducts]
  );

  const filteredProducts = useMemo(() => {
    const base =
      activeCategory === "all"
        ? storeProducts
        : storeProducts.filter((p) => p.category === activeCategory);

    const copy = [...base];
    switch (sortBy) {
      case "price-asc":
        return copy.sort((a, b) => a.price - b.price);
      case "price-desc":
        return copy.sort((a, b) => b.price - a.price);
      case "rating":
        return copy.sort((a, b) => (b.rating?.rate || 0) - (a.rating?.rate || 0));
      case "discount":
        return copy.sort((a, b) => (b.discountPercent || 0) - (a.discountPercent || 0));
      default:
        return copy;
    }
  }, [storeProducts, activeCategory, sortBy]);

  return (
    <div className="relative z-10 -mt-16 sm:-mt-28 px-3 sm:px-6 space-y-8">
      {!loading && usingFallback && (
        <div
          role="status"
          className="bg-amber-50 dark:bg-amber-900/40 border border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 rounded-xl px-4 py-2.5 text-xs flex items-center justify-between gap-3"
        >
          <span>
            Showing curated offline catalog because the live product API was unreachable.
          </span>
          <button
            onClick={() => setUsingFallback(false)}
            className="font-bold underline shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}
      {/* Category Bento Grid */}
      {!loading && <CategoryBento products={storeProducts} />}

      {/* Flash Deals with live countdown */}
      {!loading && <FlashDeals products={storeProducts} />}

      {/* Trust / Perks strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[
          { icon: FaTruck, title: "Fast Prime Delivery", sub: "Free on orders $35+" },
          { icon: FaShieldAlt, title: "Secure Checkout", sub: "Buyer protection included" },
          { icon: FaUndo, title: "Easy 30-Day Returns", sub: "No-hassle refunds" },
          { icon: FaHeadset, title: "24/7 Support", sub: "Dedicated shopping help" },
        ].map(({ icon: Icon, title, sub }) => (
          <div
            key={title}
            className="card p-4 flex items-center gap-3 hover:border-amazonOrange/70 transition"
          >
            <div className="w-10 h-10 rounded-full bg-amber-100 dark:bg-amber-900/50 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <Icon />
            </div>
            <div>
              <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                {title}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {sub}
              </p>
            </div>
          </div>
        ))}
      </section>

      {/* Main Catalog with Category Pills & Sort */}
      <section className="space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              Explore Our Catalog
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Curated products with live pricing, Prime eligibility &amp; quick compare
            </p>
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="input w-full md:w-52"
            aria-label="Sort products"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
            <option value="discount">Biggest Discounts</option>
          </select>
        </div>

        {/* Category filter tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition ${
                activeCategory === cat
                  ? "bg-amazonDarkBlue text-white dark:bg-amazonOrange dark:text-slate-900 shadow"
                  : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-amazonOrange"
              }`}
            >
              {cat === "all" ? "All Products" : formatCategory(cat)}
            </button>
          ))}
        </div>

        {loading ? (
          <ProductSkeleton count={8} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredProducts.slice(0, 8).map((product) => (
              <Product key={product.id} data={product} />
            ))}
            {filteredProducts.length > 8 && (
              <div className="col-span-full rounded-2xl overflow-hidden shadow-md my-2">
                <img
                  src={Banner}
                  alt="Featured promo banner"
                  className="w-full h-44 sm:h-60 object-cover"
                />
              </div>
            )}
            {filteredProducts.slice(8).map((product) => (
              <Product key={product.id} data={product} />
            ))}
          </div>
        )}
      </section>

      {/* Recently Viewed Strip */}
      {recentlyViewed.length > 0 && (
        <section className="card p-5 sm:p-6">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white mb-4">
            Recently Viewed
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {recentlyViewed.slice(0, 4).map((product) => (
              <Product key={product.id} data={product} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
