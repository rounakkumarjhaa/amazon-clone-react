import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import {
  FaCheckCircle,
  FaCreditCard,
  FaLock,
  FaShoppingBag,
  FaTag,
  FaTimes,
  FaTruck,
  FaArrowLeft,
  FaMoneyBillWave,
  FaMobileAlt,
} from "react-icons/fa";
import { toast } from "react-toastify";

import Banner from "../assets/banner2.png";
import CheckoutItem from "../components/CheckoutItem";
import {
  applyPromo,
  clearBasket,
  moveSavedToBasket,
  removePromo,
  removeSaved,
  selectDiscount,
  selectItemCount,
  selectItems,
  selectPromoCode,
  selectSavedItems,
  selectShipping,
  selectSubtotal,
  selectTax,
  selectTotal,
} from "../features/basket/basketSlice";
import { placeOrder, selectSavedAddress } from "../features/orders/ordersSlice";
import { selectDeliveryLocation } from "../features/catalog/catalogSlice";
import { selectUser, signInDemoUser } from "../features/user/userSlice";
import { signInWithGooglePopup } from "../utils/firebase.config";
import {
  FREE_SHIPPING_THRESHOLD,
  PROMO_CODES,
  formatCurrency,
  getDeliveryEstimate,
} from "../utils/formatters";

export default function Checkout() {
  const dispatch = useDispatch();
  const items = useSelector(selectItems);
  const savedItems = useSelector(selectSavedItems);
  const itemCount = useSelector(selectItemCount);
  const subtotal = useSelector(selectSubtotal);
  const discount = useSelector(selectDiscount);
  const baseShipping = useSelector(selectShipping);
  const tax = useSelector(selectTax);
  const baseTotal = useSelector(selectTotal);
  const promoCode = useSelector(selectPromoCode);
  const user = useSelector(selectUser);
  const savedAddress = useSelector(selectSavedAddress);
  const deliveryLocation = useSelector(selectDeliveryLocation);

  const [step, setStep] = useState("cart"); // cart | shipping | confirmation
  const [promoInput, setPromoInput] = useState("");
  const [deliverySpeed, setDeliverySpeed] = useState("standard");
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [lastOrder, setLastOrder] = useState(null);
  const [address, setAddress] = useState({
    fullName: savedAddress?.fullName || user?.displayName || "",
    street: savedAddress?.street || "",
    city: savedAddress?.city || "New York",
    state: savedAddress?.state || "NY",
    zip: savedAddress?.zip || "10001",
    phone: savedAddress?.phone || "",
  });

  const speedSurcharge =
    deliverySpeed === "same-day" ? 9.99 : deliverySpeed === "express" ? 4.99 : 0;
  const effectiveShipping =
    promoCode === "FREESHIP" && deliverySpeed === "express"
      ? 0
      : baseShipping + speedSurcharge;
  const effectiveTotal = Number((baseTotal + (effectiveShipping - baseShipping)).toFixed(2));
  const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const shippingProgress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  const handleApplyPromo = (e) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    const found = PROMO_CODES[code];
    if (!found) {
      toast.error("Invalid code. Try SAVE10, WELCOME15, PRIME20, or FREESHIP");
      return;
    }
    if (subtotal < found.minSubtotal) {
      toast.warning(`${code} requires a minimum subtotal of ${formatCurrency(found.minSubtotal)}`);
      return;
    }
    dispatch(applyPromo(code));
    setPromoInput("");
    toast.success(`Promo ${code} applied: ${found.label}`);
  };

  const handleSignIn = () => {
    signInWithGooglePopup()
      .then(() => toast.success("Signed in with Google"))
      .catch(() => {
        dispatch(signInDemoUser());
        toast.info("Signed in with Demo Account");
      });
  };

  const handlePlaceOrder = (e) => {
    e.preventDefault();
    if (!address.fullName.trim() || !address.street.trim() || !address.zip.trim()) {
      toast.warning("Please fill in your full name, street address, and ZIP code.");
      return;
    }

    const orderId = `AMZ-${Date.now().toString().slice(-6)}-${Math.floor(
      100 + Math.random() * 900
    )}`;
    const orderPayload = {
      id: orderId,
      items: items.map((i) => ({ ...i })),
      itemCount,
      subtotal,
      discount,
      promoCode,
      shipping: effectiveShipping,
      tax,
      total: effectiveTotal,
      deliverySpeed,
      estimatedDelivery: getDeliveryEstimate(
        true,
        deliveryLocation.daysOffset || 0,
        deliverySpeed
      ),
      paymentMethod:
        paymentMethod === "card"
          ? "Visa ending in 4242"
          : paymentMethod === "upi"
          ? "UPI / Instant Pay"
          : "Cash on Delivery",
      address: { ...address },
    };

    dispatch(placeOrder(orderPayload));
    setLastOrder(orderPayload);
    dispatch(clearBasket());
    setStep("confirmation");
    toast.success("Order placed successfully!");
  };

  if (step === "confirmation" && lastOrder) {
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
              <strong>{user?.email || "your account email"}</strong>. Estimated
              delivery: <strong>{lastOrder.estimatedDelivery}</strong>.
            </p>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800/60 rounded-xl p-5 text-left space-y-2 text-sm border border-slate-200 dark:border-slate-700">
            <div className="flex justify-between">
              <span className="text-slate-500">Order ID</span>
              <span className="font-mono font-bold text-slate-900 dark:text-white">
                {lastOrder.id}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Items Ordered</span>
              <span className="font-semibold">{lastOrder.itemCount}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Shipping To</span>
              <span className="font-semibold">
                {lastOrder.address.fullName}, {lastOrder.address.city}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Payment</span>
              <span className="font-semibold">{lastOrder.paymentMethod}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-slate-700 text-base font-extrabold">
              <span>Total Paid</span>
              <span className="text-emerald-600 dark:text-emerald-400">
                {formatCurrency(lastOrder.total)}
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

  return (
    <div className="px-3 sm:px-6 py-6 min-h-screen space-y-6">
      {/* Banner */}
      <div className="rounded-2xl overflow-hidden shadow-md hidden sm:block">
        <img
          src={Banner}
          alt="Shopping promotions"
          className="w-full h-44 lg:h-52 object-cover"
        />
      </div>

      {/* Step Indicator */}
      {items.length > 0 && (
        <div className="card p-4 flex items-center justify-center gap-4 sm:gap-8 text-xs sm:text-sm font-semibold">
          <button
            onClick={() => setStep("cart")}
            className={`flex items-center gap-2 ${
              step === "cart" ? "text-amber-600 dark:text-amber-400 font-extrabold" : "text-slate-400"
            }`}
          >
            <span
              className={`w-6 h-6 rounded-full border flex items-center justify-center text-xs ${
                step === "cart"
                  ? "bg-amber-100 dark:bg-amber-900/50 border-amber-500"
                  : "border-slate-300 dark:border-slate-600"
              }`}
            >
              1
            </span>
            Shopping Basket
          </button>
          <span className="h-px w-8 bg-slate-300 dark:bg-slate-700" />
          <button
            onClick={() => user && setStep("shipping")}
            disabled={!user}
            className={`flex items-center gap-2 ${
              step === "shipping"
                ? "text-amber-600 dark:text-amber-400 font-extrabold"
                : "text-slate-400"
            }`}
          >
            <span
              className={`w-6 h-6 rounded-full border flex items-center justify-center text-xs ${
                step === "shipping"
                  ? "bg-amber-100 dark:bg-amber-900/50 border-amber-500"
                  : "border-slate-300 dark:border-slate-600"
              }`}
            >
              2
            </span>
            Shipping &amp; Payment
          </button>
          <span className="h-px w-8 bg-slate-300 dark:bg-slate-700" />
          <span className="flex items-center gap-2 text-slate-400">
            <span className="w-6 h-6 rounded-full border border-current flex items-center justify-center text-xs">
              3
            </span>
            Confirmed
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left main column */}
        <div className="lg:col-span-8 space-y-6">
          {step === "cart" ? (
            <>
              <div className="card p-5 sm:p-6">
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4 mb-5">
                  <h1 className="text-2xl sm:text-3xl font-extrabold">
                    Shopping Basket
                  </h1>
                  <span className="text-sm text-slate-500">
                    {itemCount} {itemCount === 1 ? "item" : "items"}
                  </span>
                </div>

                {items.length === 0 ? (
                  <div className="py-12 text-center space-y-3">
                    <div className="w-16 h-16 mx-auto rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                      <FaShoppingBag className="text-2xl text-slate-400" />
                    </div>
                    <h2 className="text-xl font-bold">Your basket is empty</h2>
                    <p className="text-sm text-slate-500">
                      Browse today&apos;s deals or add items from your wishlist.
                    </p>
                    <div className="flex justify-center gap-3 pt-2">
                      <Link to="/" className="btn">
                        Start Shopping
                      </Link>
                      <Link to="/deals" className="btn-secondary">
                        View Deals
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {items.map((product) => (
                      <CheckoutItem key={product.id} data={product} />
                    ))}
                  </div>
                )}
              </div>

              {/* Save for Later */}
              {savedItems.length > 0 && (
                <div className="card p-5 sm:p-6">
                  <h2 className="text-lg font-extrabold mb-4">
                    Saved for Later ({savedItems.length})
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    {savedItems.map((item) => (
                      <div
                        key={item.id}
                        className="border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col"
                      >
                        <img
                          src={item.image}
                          alt={item.title}
                          className="h-28 w-full object-contain bg-white rounded-lg p-2 mb-2"
                        />
                        <p className="text-xs font-semibold line-clamp-2 min-h-[2rem]">
                          {item.title}
                        </p>
                        <p className="font-bold text-sm mt-1">
                          {formatCurrency(item.price)}
                        </p>
                        <div className="flex gap-2 mt-3">
                          <button
                            onClick={() => {
                              dispatch(moveSavedToBasket({ id: item.id }));
                              toast.success("Moved back to basket");
                            }}
                            className="btn flex-1 text-[11px] py-1.5"
                          >
                            Move to Cart
                          </button>
                          <button
                            onClick={() => dispatch(removeSaved({ id: item.id }))}
                            className="btn-secondary p-1.5 text-rose-500 text-xs"
                            aria-label="Delete saved item"
                          >
                            <FaTimes />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            /* Shipping & Payment Form */
            <form onSubmit={handlePlaceOrder} className="space-y-6">
              <div className="card p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-extrabold">1. Shipping Address</h2>
                  <button
                    type="button"
                    onClick={() => setStep("cart")}
                    className="text-xs font-semibold text-amazonTeal dark:text-sky-400 flex items-center gap-1 hover:underline"
                  >
                    <FaArrowLeft /> Back to Cart
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="text-xs font-semibold block mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={address.fullName}
                      onChange={(e) =>
                        setAddress((a) => ({ ...a, fullName: e.target.value }))
                      }
                      placeholder="Rounak Kumar"
                      className="input"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-xs font-semibold block mb-1">
                      Street Address *
                    </label>
                    <input
                      type="text"
                      required
                      value={address.street}
                      onChange={(e) =>
                        setAddress((a) => ({ ...a, street: e.target.value }))
                      }
                      placeholder="123 Market Street, Apt 4B"
                      className="input"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold block mb-1">City *</label>
                    <input
                      type="text"
                      required
                      value={address.city}
                      onChange={(e) =>
                        setAddress((a) => ({ ...a, city: e.target.value }))
                      }
                      className="input"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold block mb-1">
                        State
                      </label>
                      <input
                        type="text"
                        value={address.state}
                        onChange={(e) =>
                          setAddress((a) => ({ ...a, state: e.target.value }))
                        }
                        className="input"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold block mb-1">
                        ZIP *
                      </label>
                      <input
                        type="text"
                        required
                        value={address.zip}
                        onChange={(e) =>
                          setAddress((a) => ({ ...a, zip: e.target.value }))
                        }
                        className="input"
                      />
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-xs font-semibold block mb-1">
                      Phone Number (for delivery updates)
                    </label>
                    <input
                      type="tel"
                      value={address.phone}
                      onChange={(e) =>
                        setAddress((a) => ({ ...a, phone: e.target.value }))
                      }
                      placeholder="+1 (555) 234-5678"
                      className="input"
                    />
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
                    eta: getDeliveryEstimate(
                      true,
                      (deliveryLocation.daysOffset || 0) + 1,
                      "standard"
                    ),
                    cost: baseShipping === 0 ? "FREE" : formatCurrency(baseShipping),
                  },
                  {
                    id: "express",
                    title: "Express Next-Day Delivery",
                    eta: getDeliveryEstimate(
                      true,
                      deliveryLocation.daysOffset || 0,
                      "express"
                    ),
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
                        <p className="text-xs text-slate-500">
                          Arrives {opt.eta}
                        </p>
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
          )}
        </div>

        {/* Right Order Summary */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="card p-5 space-y-4 sticky top-32">
            {/* Free shipping bar */}
            {items.length > 0 && (
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                {remainingForFree === 0 ? (
                  <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                    <FaCheckCircle /> Your order qualifies for FREE Standard Shipping
                  </p>
                ) : (
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Add <strong>{formatCurrency(remainingForFree)}</strong> more for
                    FREE Shipping
                  </p>
                )}
                <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 mt-2 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      remainingForFree === 0 ? "bg-emerald-500" : "bg-amber-400"
                    }`}
                    style={{ width: `${shippingProgress}%` }}
                  />
                </div>
              </div>
            )}

            <h2 className="text-lg font-extrabold">Order Summary</h2>

            {/* Promo code input */}
            {items.length > 0 && (
              <div className="space-y-2">
                <form onSubmit={handleApplyPromo} className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Promo code (e.g. SAVE10)"
                    className="input flex-1 uppercase"
                  />
                  <button type="submit" className="btn-secondary text-xs px-4">
                    Apply
                  </button>
                </form>
                {promoCode && (
                  <div className="flex items-center justify-between text-xs bg-emerald-50 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 px-3 py-1.5 rounded-lg border border-emerald-200 dark:border-emerald-900">
                    <span className="flex items-center gap-1.5 font-semibold">
                      <FaTag /> {promoCode} applied
                    </span>
                    <button
                      onClick={() => dispatch(removePromo())}
                      className="hover:text-rose-500"
                    >
                      <FaTimes />
                    </button>
                  </div>
                )}
                <p className="text-[11px] text-slate-400">
                  Try: <strong>SAVE10</strong>, <strong>WELCOME15</strong> ($50+),{" "}
                  <strong>PRIME20</strong> ($100+), <strong>FREESHIP</strong>
                </p>
              </div>
            )}

            <div className="space-y-2 text-sm border-t border-slate-200 dark:border-slate-800 pt-3">
              <div className="flex justify-between">
                <span className="text-slate-500">
                  Items ({itemCount})
                </span>
                <span className="font-medium">{formatCurrency(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                  <span>Promo Discount</span>
                  <span className="font-semibold">-{formatCurrency(discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-slate-500">Shipping &amp; Handling</span>
                <span className="font-medium">
                  {effectiveShipping === 0
                    ? "FREE"
                    : formatCurrency(effectiveShipping)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Estimated Tax (8%)</span>
                <span className="font-medium">{formatCurrency(tax)}</span>
              </div>
              <div className="flex justify-between pt-3 border-t border-slate-200 dark:border-slate-800 text-lg font-extrabold">
                <span>Order Total</span>
                <span className="text-rose-600 dark:text-rose-400">
                  {formatCurrency(effectiveTotal)}
                </span>
              </div>
            </div>

            {step === "cart" && (
              <>
                {user ? (
                  <button
                    disabled={items.length === 0}
                    onClick={() => setStep("shipping")}
                    className="btn-orange w-full py-3"
                  >
                    Proceed to Checkout ({itemCount})
                  </button>
                ) : (
                  <div className="space-y-2">
                    <button
                      disabled={items.length === 0}
                      onClick={handleSignIn}
                      className="btn w-full py-2.5"
                    >
                      Sign in with Google to Checkout
                    </button>
                    <button
                      disabled={items.length === 0}
                      onClick={() => {
                        dispatch(signInDemoUser());
                        toast.success("Signed in as Demo Guest");
                      }}
                      className="btn-secondary w-full text-xs py-2"
                    >
                      Quick Demo Guest Checkout
                    </button>
                  </div>
                )}
              </>
            )}
            <p className="text-[11px] text-center text-slate-400 flex items-center justify-center gap-1">
              <FaLock /> SSL Encrypted Demo Checkout
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
