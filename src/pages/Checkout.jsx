import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { FaShoppingBag, FaTimes } from "react-icons/fa";
import { toast } from "react-toastify";

import Banner from "../assets/banner2.png";
import CheckoutItem from "../components/CheckoutItem";
import OrderConfirmation from "../components/checkout/OrderConfirmation";
import OrderSummary from "../components/checkout/OrderSummary";
import ShippingForm from "../components/checkout/ShippingForm";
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
  const [errors, setErrors] = useState({});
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
  const effectiveTotal = Number(
    (baseTotal + (effectiveShipping - baseShipping)).toFixed(2)
  );

  const validateAddress = () => {
    const nextErrors = {};
    if (!address.fullName.trim()) nextErrors.fullName = "Full name is required.";
    if (!address.street.trim()) nextErrors.street = "Street address is required.";
    if (!address.city.trim()) nextErrors.city = "City is required.";
    if (!/^[A-Za-z0-9\s-]{4,10}$/.test(address.zip.trim())) {
      nextErrors.zip = "Enter a valid ZIP / postal code.";
    }
    if (
      address.phone.trim() &&
      !/^[+\d\s()-]{7,20}$/.test(address.phone.trim())
    ) {
      nextErrors.phone = "Enter a valid phone number.";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleApplyPromo = (e) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    const found = PROMO_CODES[code];
    if (!found) {
      toast.error("Invalid code. Try SAVE10, WELCOME15, PRIME20, or FREESHIP");
      return;
    }
    if (subtotal < found.minSubtotal) {
      toast.warning(
        `${code} requires a minimum subtotal of ${formatCurrency(found.minSubtotal)}`
      );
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
    if (!validateAddress()) {
      toast.warning("Please correct the highlighted shipping fields.");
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
    return <OrderConfirmation order={lastOrder} userEmail={user?.email} />;
  }

  return (
    <div className="px-3 sm:px-6 py-6 min-h-screen space-y-6">
      <div className="rounded-2xl overflow-hidden shadow-md hidden sm:block">
        <img
          src={Banner}
          alt="Shopping promotions"
          className="w-full h-44 lg:h-52 object-cover"
        />
      </div>

      {items.length > 0 && (
        <div className="card p-4 flex items-center justify-center gap-4 sm:gap-8 text-xs sm:text-sm font-semibold">
          <button
            onClick={() => setStep("cart")}
            className={`flex items-center gap-2 ${
              step === "cart"
                ? "text-amber-600 dark:text-amber-400 font-extrabold"
                : "text-slate-400"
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
            <span className="w-6 h-6 rounded-full border border-slate-300 dark:border-slate-600 flex items-center justify-center text-xs">
              3
            </span>
            Confirmed
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-6">
          {step === "cart" ? (
            <>
              <div className="card p-5 sm:p-6">
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4 mb-5">
                  <h1 className="text-2xl sm:text-3xl font-extrabold">
                    Shopping Basket
                  </h1>
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-slate-500">
                      {itemCount} {itemCount === 1 ? "item" : "items"}
                    </span>
                    {items.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          dispatch(clearBasket());
                          toast.info("Basket cleared");
                        }}
                        className="text-xs font-semibold text-rose-500 hover:underline"
                      >
                        Clear basket
                      </button>
                    )}
                  </div>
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
            <ShippingForm
              address={address}
              setAddress={setAddress}
              errors={errors}
              deliverySpeed={deliverySpeed}
              setDeliverySpeed={setDeliverySpeed}
              deliveryOffset={deliveryLocation.daysOffset || 0}
              baseShipping={baseShipping}
              promoCode={promoCode}
              paymentMethod={paymentMethod}
              setPaymentMethod={setPaymentMethod}
              effectiveTotal={effectiveTotal}
              onBack={() => setStep("cart")}
              onSubmit={handlePlaceOrder}
            />
          )}
        </div>

        <OrderSummary
          itemCount={itemCount}
          subtotal={subtotal}
          discount={discount}
          effectiveShipping={effectiveShipping}
          tax={tax}
          effectiveTotal={effectiveTotal}
          promoCode={promoCode}
          promoInput={promoInput}
          setPromoInput={setPromoInput}
          onApplyPromo={handleApplyPromo}
          onSelectPromo={(code) => {
            const found = PROMO_CODES[code];
            if (!found || subtotal < found.minSubtotal) return;
            dispatch(applyPromo(code));
            toast.success(`Promo ${code} applied: ${found.label}`);
          }}
          onRemovePromo={() => dispatch(removePromo())}
          step={step}
          user={user}
          hasItems={items.length > 0}
          onProceed={() => setStep("shipping")}
          onSignIn={handleSignIn}
          onDemoSignIn={() => {
            dispatch(signInDemoUser());
            toast.success("Signed in as Demo Guest");
          }}
        />
      </div>
    </div>
  );
}
