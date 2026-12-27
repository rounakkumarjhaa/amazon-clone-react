import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { FaBolt, FaFire, FaTag } from "react-icons/fa";

import Product from "../components/Product";
import ProductSkeleton from "../components/ProductSkeleton";
import { selectProducts, setProducts } from "../features/catalog/catalogSlice";
import { getProducts } from "../utils/getProducts";

export default function Deals() {
  const dispatch = useDispatch();
  const products = useSelector(selectProducts);
  const [minDiscount, setMinDiscount] = useState(10);
  const [loading, setLoading] = useState(products.length === 0);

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

  const deals = useMemo(() => {
    return products
      .filter((p) => (p.discountPercent || 0) >= minDiscount)
      .sort((a, b) => (b.discountPercent || 0) - (a.discountPercent || 0));
  }, [products, minDiscount]);

  return (
    <div className="px-3 sm:px-6 py-6 space-y-6 min-h-screen">
      {/* Hero Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-amazonDarkBlue via-slate-800 to-rose-900 text-white p-6 sm:p-10 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="inline-flex items-center gap-1.5 bg-amber-400 text-slate-900 text-xs font-extrabold px-3 py-1 rounded-full mb-3">
            <FaBolt /> TODAY&apos;S DEALS HUB
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold">
            Biggest Drops &amp; Lightning Offers
          </h1>
          <p className="text-sm sm:text-base text-slate-200 mt-2 max-w-xl">
            Stack promo codes <strong className="text-amazonOrange">SAVE10</strong>,{" "}
            <strong className="text-amazonOrange">WELCOME15</strong>, or{" "}
            <strong className="text-amazonOrange">PRIME20</strong> at checkout for even
            deeper savings.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <div className="bg-white/10 backdrop-blur rounded-xl px-5 py-3 text-center border border-white/20">
            <p className="text-2xl font-extrabold text-amazonOrange">
              {deals.length}
            </p>
            <p className="text-[11px] uppercase tracking-wider text-slate-200">
              Active Deals
            </p>
          </div>
          <div className="bg-white/10 backdrop-blur rounded-xl px-5 py-3 text-center border border-white/20">
            <p className="text-2xl font-extrabold text-emerald-300">45%</p>
            <p className="text-[11px] uppercase tracking-wider text-slate-200">
              Max Discount
            </p>
          </div>
        </div>
      </div>

      {/* Discount filter chips */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5 mr-2">
          <FaTag /> Filter Discount:
        </span>
        {[
          { label: "All Deals (10%+)", value: 10 },
          { label: "20% Off & Up", value: 20 },
          { label: "30% Off & Up", value: 30 },
          { label: "40% Off & Up", value: 40 },
        ].map((opt) => (
          <button
            key={opt.value}
            onClick={() => setMinDiscount(opt.value)}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition ${
              minDiscount === opt.value
                ? "bg-rose-600 text-white shadow"
                : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-rose-500"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {loading ? (
        <ProductSkeleton count={8} />
      ) : deals.length === 0 ? (
        <div className="card p-12 text-center">
          <FaFire className="text-4xl text-slate-300 mx-auto mb-3" />
          <p className="font-bold text-lg">No deals at {minDiscount}%+ right now</p>
          <button onClick={() => setMinDiscount(10)} className="btn mt-4">
            Show All Deals
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {deals.map((deal) => (
            <Product key={deal.id} data={deal} />
          ))}
        </div>
      )}
    </div>
  );
}
