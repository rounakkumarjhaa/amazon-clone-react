import { Link } from "react-router-dom";
import { formatCategory } from "../utils/formatters";

export default function CategoryBento({ products = [] }) {
  const categories = Array.from(new Set(products.map((p) => p.category))).slice(0, 4);
  if (categories.length === 0) return null;

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
      {categories.map((cat) => {
        const items = products.filter((p) => p.category === cat).slice(0, 4);
        return (
          <div
            key={cat}
            className="card p-5 flex flex-col hover:shadow-card-hover transition-shadow duration-300"
          >
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white mb-3">
              {formatCategory(cat)}
            </h2>
            <div className="grid grid-cols-2 gap-3 mb-4">
              {items.map((item) => (
                <Link
                  key={item.id}
                  to={`/products/${item.id}`}
                  className="group block"
                >
                  <div className="aspect-square bg-white rounded-lg p-2.5 border border-slate-100 dark:border-slate-700 flex items-center justify-center overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-200"
                    />
                  </div>
                  <p className="text-[11px] font-medium text-slate-600 dark:text-slate-300 line-clamp-1 mt-1 group-hover:text-amazonTeal">
                    {item.title}
                  </p>
                </Link>
              ))}
            </div>
            <Link
              to={`/search?category=${encodeURIComponent(cat)}`}
              className="mt-auto text-xs font-semibold text-amazonTeal dark:text-sky-400 hover:underline"
            >
              Shop all {formatCategory(cat)} →
            </Link>
          </div>
        );
      })}
    </section>
  );
}
