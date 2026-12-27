import { FaTimes } from "react-icons/fa";
import { DELIVERY_LOCATIONS } from "../../utils/formatters";
import { useModalBehavior } from "../../hooks/useModalBehavior";

export default function LocationModal({ open, onClose, selectedLocation, onSelect }) {
  useModalBehavior(open, onClose);
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[95] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Choose your delivery location"
        className="relative bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 w-full max-w-md overflow-hidden animate-fade-in"
      >
        <div className="bg-slate-100 dark:bg-slate-800 px-5 py-3.5 flex items-center justify-between border-b border-slate-200 dark:border-slate-700">
          <h3 className="font-bold text-slate-900 dark:text-white">
            Choose your location
          </h3>
          <button
            onClick={onClose}
            aria-label="Close location modal"
            className="p-1 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700"
          >
            <FaTimes />
          </button>
        </div>
        <div className="p-5 space-y-3">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Delivery speeds and availability vary by destination.
          </p>
          <div className="space-y-2">
            {DELIVERY_LOCATIONS.map((loc) => {
              const selected = loc.zip === selectedLocation.zip;
              return (
                <button
                  key={loc.zip}
                  onClick={() => onSelect(loc)}
                  className={`w-full text-left px-4 py-3 rounded-xl border transition flex items-center justify-between ${
                    selected
                      ? "border-amazonOrange bg-amber-50 dark:bg-amber-900/30"
                      : "border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
                  }`}
                >
                  <div>
                    <p className="text-sm font-semibold">
                      {loc.label}{" "}
                      <span className="text-xs text-slate-500 font-normal">
                        {loc.zip}
                      </span>
                    </p>
                    <p className="text-xs text-slate-500">{loc.country}</p>
                  </div>
                  {selected && (
                    <span className="text-xs font-bold text-amber-600 dark:text-amber-400">
                      Selected
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
