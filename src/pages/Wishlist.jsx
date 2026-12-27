import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { FaHeart, FaShoppingCart, FaTrash } from "react-icons/fa";
import { toast } from "react-toastify";

import StarRating from "../components/StarRating";
import { addToBasket } from "../features/basket/basketSlice";
import {
  clearWishlist,
  removeFromWishlist,
  selectWishlistItems,
} from "../features/wishlist/wishlistSlice";
import { formatCategory, formatCurrency } from "../utils/formatters";

export default function Wishlist() {
  const dispatch = useDispatch();
  const items = useSelector(selectWishlistItems);

  const handleMoveAll = () => {
    items.forEach((item) => dispatch(addToBasket({ ...item, quantity: 1 })));
    dispatch(clearWishlist());
    toast.success(`Moved ${items.length} items to your cart!`);
  };

  return (
    <div className="px-3 sm:px-6 py-6 min-h-screen space-y-6">
      <div className="card p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold flex items-center gap-2.5 text-slate-900 dark:text-white">
            <FaHeart className="text-rose-500" /> Your Wishlist
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            {items.length} saved {items.length === 1 ? "item" : "items"} ready to move to your cart
          </p>
        </div>
        {items.length > 0 && (
          <div className="flex items-center gap-2">
            <button onClick={handleMoveAll} className="btn text-xs">
              <FaShoppingCart /> Move All to Cart
            </button>
            <button
              onClick={() => {
                dispatch(clearWishlist());
                toast.info("Wishlist cleared");
              }}
              className="btn-secondary text-xs text-rose-600"
            >
              Clear All
            </button>
          </div>
        )}
      </div>

      {items.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="w-16 h-16 mx-auto rounded-full bg-rose-50 dark:bg-rose-950/40 flex items-center justify-center mb-4">
            <FaHeart className="text-2xl text-rose-400" />
          </div>
          <h2 className="text-xl font-bold mb-1">Your wishlist is empty</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">
            Tap the heart icon on any product to save it here for later.
          </p>
          <Link to="/" className="btn">
            Discover Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {items.map((item) => (
            <article key={item.id} className="card p-5 flex flex-col">
              <Link
                to={`/products/${item.id}`}
                className="h-44 bg-white rounded-xl p-4 mb-3 flex items-center justify-center"
              >
                <img
                  src={item.image}
                  alt={item.title}
                  className="h-full w-full object-contain hover:scale-105 transition"
                />
              </Link>
              <span className="text-[11px] uppercase tracking-wider font-semibold text-amazonTeal dark:text-sky-400">
                {item.brand || formatCategory(item.category)}
              </span>
              <Link
                to={`/products/${item.id}`}
                className="font-semibold text-sm line-clamp-2 min-h-[2.5rem] mt-1 hover:text-amazonTeal"
              >
                {item.title}
              </Link>
              <div className="mt-1.5">
                <StarRating rate={item.rating?.rate} count={item.rating?.count} />
              </div>
              <p className="text-xl font-extrabold mt-2">
                {formatCurrency(item.price)}
              </p>
              <div className="mt-auto pt-4 flex gap-2">
                <button
                  onClick={() => {
                    dispatch(addToBasket({ ...item, quantity: 1 }));
                    dispatch(removeFromWishlist({ id: item.id }));
                    toast.success("Moved to cart");
                  }}
                  className="btn flex-1 text-xs py-2"
                >
                  <FaShoppingCart /> Move to Cart
                </button>
                <button
                  onClick={() => {
                    dispatch(removeFromWishlist({ id: item.id }));
                    toast.info("Removed from wishlist");
                  }}
                  className="btn-secondary p-2 text-rose-500"
                  aria-label="Remove item"
                >
                  <FaTrash className="text-xs" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
