import {
  FaArrowLeft,
  FaCreditCard,
  FaLock,
  FaMobileAlt,
  FaMoneyBillWave,
  FaTruck,
} from "react-icons/fa";
import { formatCurrency, getDeliveryEstimate } from "../../utils/formatters";

export default function ShippingForm({
  address,
  setAddress,
  errors = {},
  deliverySpeed,
  setDeliverySpeed,
  deliveryOffset = 0,
  baseShipping,
  promoCode,
  paymentMethod,
  setPaymentMethod,
  effectiveTotal,
  onBack,
  onSubmit,
}) {
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <div className="card p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-extrabold">1. Shipping Address</h2>
          <button
            type="button"
            onClick={onBack}
            className="text-xs font-semibold text-amazonTeal dark:text-sky-400 flex items-center gap-1 hover:underline"
          >
            <FaArrowLeft /> Back to Cart
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label htmlFor="ship-name" className="text-xs font-semibold block mb-1">
              Full Name *
            </label>
            <input
              id="ship-name"
              type="text"
              value={address.fullName}
              onChange={(e) =>
                setAddress((a) => ({ ...a, fullName: e.target.value }))
              }
              placeholder="Rounak Kumar"
              className={`input ${errors.fullName ? "border-rose-500 ring-1 ring-rose-500" : ""}`}
            />
            {errors.fullName && (
              <p className="text-xs text-rose-500 mt-1">{errors.fullName}</p>
            )}
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="ship-street" className="text-xs font-semibold block mb-1">
              Street Address *
            </label>
            <input
              id="ship-street"
              type="text"
              value={address.street}
              onChange={(e) =>
                setAddress((a) => ({ ...a, street: e.target.value }))
              }
              placeholder="123 Market Street, Apt 4B"
              className={`input ${errors.street ? "border-rose-500 ring-1 ring-rose-500" : ""}`}
            />
            {errors.street && (
              <p className="text-xs text-rose-500 mt-1">{errors.street}</p>
            )}
          </div>
          <div>
            <label htmlFor="ship-city" className="text-xs font-semibold block mb-1">
              City *
            </label>
            <input
              id="ship-city"
              type="text"
              value={address.city}
              onChange={(e) =>
                setAddress((a) => ({ ...a, city: e.target.value }))
              }
              className={`input ${errors.city ? "border-rose-500 ring-1 ring-rose-500" : ""}`}
            />
            {errors.city && (
              <p className="text-xs text-rose-500 mt-1">{errors.city}</p>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="ship-state" className="text-xs font-semibold block mb-1">
                State
              </label>
              <input
                id="ship-state"
                type="text"
                value={address.state}
                onChange={(e) =>
                  setAddress((a) => ({ ...a, state: e.target.value }))
                }
                className="input"
              />
            </div>
            <div>
              <label htmlFor="ship-zip" className="text-xs font-semibold block mb-1">
                ZIP *
              </label>
              <input
                id="ship-zip"
                type="text"
                value={address.zip}
                onChange={(e) =>
                  setAddress((a) => ({ ...a, zip: e.target.value }))
                }
                className={`input ${errors.zip ? "border-rose-500 ring-1 ring-rose-500" : ""}`}
              />
              {errors.zip && (
                <p className="text-xs text-rose-500 mt-1">{errors.zip}</p>
              )}
            </div>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="ship-phone" className="text-xs font-semibold block mb-1">
              Phone Number (for delivery updates)
            </label>
            <input
              id="ship-phone"
              type="tel"
              value={address.phone}
              onChange={(e) =>
                setAddress((a) => ({ ...a, phone: e.target.value }))
              }
              placeholder="+1 (555) 234-5678"
              className={`input ${errors.phone ? "border-rose-500 ring-1 ring-rose-500" : ""}`}
            />
            {errors.phone && (
              <p className="text-xs text-rose-500 mt-1">{errors.phone}</p>
            )}
          </div>
        </div>
      </div>

      <div className="card p-5 sm:p-6 space-y-3">
        <h2 className="text-xl font-extrabold flex items-center gap-2">
          <FaTruck className="text-amazonTeal" /> 2. Delivery Speed
        </h2>
        {[
          {
            id: "standard",
            title: "Standard Shipping",
            eta: getDeliveryEstimate(true, deliveryOffset + 1, "standard"),
            cost: baseShipping === 0 ? "FREE" : formatCurrency(baseShipping),
          },
          {
            id: "express",
            title: "Express Next-Day Delivery",
            eta: getDeliveryEstimate(true, deliveryOffset, "express"),
            cost: promoCode === "FREESHIP" ? "FREE (Promo)" : "+$4.99",
          },
          {
            id: "same-day",
            title: "Prime Same-Day Delivery",
            eta: "Today by 9 PM",
            cost: "+$9.99",
          },
        ].map((opt) => (
          <label
            key={opt.id}
            className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition ${
              deliverySpeed === opt.id
                ? "border-amazonOrange bg-amber-50/70 dark:bg-amber-900/30"
                : "border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/50"
            }`}
          >
            <div className="flex items-center gap-3">
              <input
                type="radio"
                name="speed"
                checked={deliverySpeed === opt.id}
                onChange={() => setDeliverySpeed(opt.id)}
                className="accent-amber-500"
              />
              <div>
                <p className="font-bold text-sm">{opt.title}</p>
                <p className="text-xs text-slate-500">Arrives {opt.eta}</p>
              </div>
            </div>
            <span className="text-sm font-bold text-emerald-700 dark:text-emerald-400">
              {opt.cost}
            </span>
          </label>
        ))}
      </div>

      <div className="card p-5 sm:p-6 space-y-3">
        <h2 className="text-xl font-extrabold flex items-center gap-2">
          <FaCreditCard className="text-indigo-500" /> 3. Payment Method
        </h2>
        <p className="text-xs text-slate-500">
          Demo checkout only — no real payment is processed.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { id: "card", label: "Card (Visa •••• 4242)", icon: FaCreditCard },
            { id: "upi", label: "UPI / Instant Pay", icon: FaMobileAlt },
            { id: "cod", label: "Cash on Delivery", icon: FaMoneyBillWave },
          ].map(({ id: methodId, label, icon: Icon }) => (
            <button
              type="button"
              key={methodId}
              onClick={() => setPaymentMethod(methodId)}
              className={`p-3.5 rounded-xl border text-left transition flex flex-col gap-2 ${
                paymentMethod === methodId
                  ? "border-amazonOrange bg-amber-50/70 dark:bg-amber-900/30"
                  : "border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
              }`}
            >
              <Icon className="text-lg text-amazonTeal" />
              <span className="text-xs font-bold">{label}</span>
            </button>
          ))}
        </div>
        <button type="submit" className="btn-orange w-full py-3 text-base mt-2">
          <FaLock className="text-xs" /> Place Your Order &bull;{" "}
          {formatCurrency(effectiveTotal)}
        </button>
      </div>
    </form>
  );
}
