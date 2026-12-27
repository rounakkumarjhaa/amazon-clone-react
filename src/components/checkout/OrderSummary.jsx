import { FaCheckCircle, FaLock, FaTag, FaTimes } from "react-icons/fa";
import { FREE_SHIPPING_THRESHOLD, PROMO_CODES, formatCurrency } from "../../utils/formatters";

export default function OrderSummary({
  itemCount,
  subtotal,
  discount,
  effectiveShipping,
  tax,
  effectiveTotal,
  promoCode,
  promoInput,
  setPromoInput,
  onApplyPromo,
  onSelectPromo,
  onRemovePromo,
  step,
  user,
  hasItems,
  onProceed,
  onSignIn,
  onDemoSignIn,
}) {
  const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const shippingProgress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  return (
    <aside className="lg:col-span-4 space-y-4">
      <div className="card p-5 space-y-4 sticky top-32">
        {hasItems && (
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

        {hasItems && (
          <div className="space-y-2">
            <form onSubmit={onApplyPromo} className="flex gap-2">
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
                  onClick={onRemovePromo}
                  aria-label="Remove promo code"
                  className="hover:text-rose-500"
                >
                  <FaTimes />
                </button>
              </div>
            )}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {Object.values(PROMO_CODES).map((promo) => {
                const eligible = subtotal >= promo.minSubtotal;
                const active = promoCode === promo.code;
                return (
                  <button
                    key={promo.code}
                    type="button"
                    disabled={!eligible || active}
                    onClick={() => onSelectPromo && onSelectPromo(promo.code)}
                    title={
                      eligible
                        ? promo.label
                        : `Requires ${formatCurrency(promo.minSubtotal)} subtotal`
                    }
                    className={`text-[10px] font-bold px-2 py-1 rounded-full border transition ${
                      active
                        ? "bg-emerald-600 text-white border-emerald-600"
                        : eligible
                        ? "border-amber-400 bg-amber-50 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300 hover:bg-amber-100"
                        : "border-slate-200 dark:border-slate-700 text-slate-400 cursor-not-allowed"
                    }`}
                  >
                    {promo.code}
                    {promo.minSubtotal > 0 ? ` ($${promo.minSubtotal}+)` : ""}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="space-y-2 text-sm border-t border-slate-200 dark:border-slate-800 pt-3">
          <div className="flex justify-between">
            <span className="text-slate-500">Items ({itemCount})</span>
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
                disabled={!hasItems}
                onClick={onProceed}
                className="btn-orange w-full py-3"
              >
                Proceed to Checkout ({itemCount})
              </button>
            ) : (
              <div className="space-y-2">
                <button
                  disabled={!hasItems}
                  onClick={onSignIn}
                  className="btn w-full py-2.5"
                >
                  Sign in with Google to Checkout
                </button>
                <button
                  disabled={!hasItems}
                  onClick={onDemoSignIn}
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
  );
}
