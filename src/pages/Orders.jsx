import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import {
  FaBoxOpen,
  FaCheckCircle,
  FaPrint,
  FaRedo,
  FaSearch,
  FaShippingFast,
  FaTruck,
} from "react-icons/fa";
import { toast } from "react-toastify";

import { addToBasket } from "../features/basket/basketSlice";
import { advanceOrderStatus, selectOrders } from "../features/orders/ordersSlice";
import { formatCurrency } from "../utils/formatters";

const TRACK_STEPS = [
  { step: 1, label: "Confirmed", icon: FaCheckCircle },
  { step: 2, label: "Shipped", icon: FaBoxOpen },
  { step: 3, label: "Out for Delivery", icon: FaShippingFast },
  { step: 4, label: "Delivered", icon: FaTruck },
];

export default function Orders() {
  const dispatch = useDispatch();
  const orders = useSelector(selectOrders);
  const [search, setSearch] = useState("");

  const filtered = orders.filter((o) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      o.id.toLowerCase().includes(q) ||
      o.items?.some((item) => item.title?.toLowerCase().includes(q))
    );
  });

  const handleBuyAgain = (item) => {
    dispatch(addToBasket({ ...item, quantity: 1 }));
    toast.success("Added back to your cart!", { position: "bottom-right" });
  };

  return (
    <div className="px-3 sm:px-6 py-6 min-h-screen space-y-6">
      <div className="card p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold flex items-center gap-2.5">
            <FaBoxOpen className="text-amber-500" /> Your Orders
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            {orders.length} {orders.length === 1 ? "order" : "orders"} placed
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
          <input
            type="text"
            placeholder="Search order ID or item..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input pl-9"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="w-16 h-16 mx-auto rounded-full bg-amber-50 dark:bg-amber-950/40 flex items-center justify-center mb-4">
            <FaBoxOpen className="text-2xl text-amber-500" />
          </div>
          <h2 className="text-xl font-bold mb-1">
            {orders.length === 0 ? "No orders placed yet" : "No matching orders"}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">
            {orders.length === 0
              ? "Complete a checkout to see live order tracking here."
              : "Try searching with a different order ID or product name."}
          </p>
          <Link to="/" className="btn">
            Shop Now
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {filtered.map((order) => (
            <article key={order.id} className="card overflow-hidden">
              {/* Order header */}
              <div className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 px-5 py-3.5 flex flex-wrap items-center justify-between gap-4 text-xs">
                <div className="flex flex-wrap gap-6">
                  <div>
                    <span className="uppercase text-slate-400 block">Order Placed</span>
                    <span className="font-semibold">
                      {new Date(order.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                  <div>
                    <span className="uppercase text-slate-400 block">Total</span>
                    <span className="font-bold">{formatCurrency(order.total)}</span>
                  </div>
                  <div>
                    <span className="uppercase text-slate-400 block">Ship To</span>
                    <span className="font-semibold">
                      {order.address?.fullName || "Customer"}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono font-bold text-slate-600 dark:text-slate-300">
                    {order.id}
                  </span>
                  <button
                    onClick={() => window.print()}
                    className="btn-secondary text-[11px] py-1 px-2.5"
                  >
                    <FaPrint /> Invoice
                  </button>
                </div>
              </div>

              {/* Progress timeline */}
              <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <p className="text-sm font-bold text-emerald-700 dark:text-emerald-400">
                    Status: {order.status} &bull; ETA: {order.estimatedDelivery}
                  </p>
                  {order.statusStep < 4 && (
                    <button
                      onClick={() => {
                        dispatch(advanceOrderStatus({ id: order.id }));
                        toast.info("Order tracking status updated!");
                      }}
                      className="text-xs font-semibold text-amazonTeal dark:text-sky-400 hover:underline"
                    >
                      Simulate Next Delivery Step →
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {TRACK_STEPS.map(({ step, label, icon: Icon }) => {
                    const active = order.statusStep >= step;
                    return (
                      <div key={step} className="flex flex-col items-center text-center">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-xs transition ${
                            active
                              ? "bg-emerald-500 text-white shadow"
                              : "bg-slate-200 dark:bg-slate-700 text-slate-400"
                          }`}
                        >
                          <Icon />
                        </div>
                        <span
                          className={`text-[11px] mt-1 font-medium ${
                            active
                              ? "text-slate-900 dark:text-white"
                              : "text-slate-400"
                          }`}
                        >
                          {label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Items */}
              <div className="p-5 space-y-4">
                {(order.items || []).map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col sm:flex-row items-start sm:items-center gap-4"
                  >
                    <Link
                      to={`/products/${item.id}`}
                      className="w-20 h-20 bg-white rounded-lg p-2 border border-slate-200 shrink-0 flex items-center justify-center"
                    >
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-full h-full object-contain"
                      />
                    </Link>
                    <div className="flex-1 min-w-0">
                      <Link
                        to={`/products/${item.id}`}
                        className="font-semibold text-sm hover:text-amazonTeal line-clamp-1"
                      >
                        {item.title}
                      </Link>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Qty: {item.quantity || 1} &bull; {formatCurrency(item.price)} each
                      </p>
                    </div>
                    <button
                      onClick={() => handleBuyAgain(item)}
                      className="btn-secondary text-xs shrink-0"
                    >
                      <FaRedo className="text-[10px]" /> Buy It Again
                    </button>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
