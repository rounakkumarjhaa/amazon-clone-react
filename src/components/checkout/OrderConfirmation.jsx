import { Link } from "react-router-dom";
import { FaCheckCircle } from "react-icons/fa";
import { formatCurrency } from "../../utils/formatters";

export default function OrderConfirmation({ order, userEmail }) {
  return (
    <div className="px-3 sm:px-6 py-10 min-h-[80vh] max-w-3xl mx-auto">
      <div className="card p-8 sm:p-10 text-center space-y-5 animate-fade-in">
        <div className="w-20 h-20 mx-auto rounded-full bg-emerald-100 dark:bg-emerald-900/60 flex items-center justify-center">
          <FaCheckCircle className="text-4xl text-emerald-500" />
        </div>
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
            Order Confirmed
          </span>
          <h1 className="text-3xl font-extrabold mt-1">
            Thank you for your purchase!
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
            Confirmation sent to{" "}
            <strong>{userEmail || "your account email"}</strong>. Estimated
            delivery: <strong>{order.estimatedDelivery}</strong>.
          </p>
        </div>

        <div className="bg-slate-50 dark:bg-slate-800/60 rounded-xl p-5 text-left space-y-2 text-sm border border-slate-200 dark:border-slate-700">
          <div className="flex justify-between">
            <span className="text-slate-500">Order ID</span>
            <span className="font-mono font-bold text-slate-900 dark:text-white">
              {order.id}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Items Ordered</span>
            <span className="font-semibold">{order.itemCount}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Shipping To</span>
            <span className="font-semibold">
              {order.address.fullName}, {order.address.city}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Payment</span>
            <span className="font-semibold">{order.paymentMethod}</span>
          </div>
          <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-slate-700 text-base font-extrabold">
            <span>Total Paid</span>
            <span className="text-emerald-600 dark:text-emerald-400">
              {formatCurrency(order.total)}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link to="/orders" className="btn-orange px-6 py-2.5">
            Track Your Order
          </Link>
          <Link to="/" className="btn-secondary px-6 py-2.5">
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
