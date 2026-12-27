import { useState } from "react";

export default function ProductGallery({ image, title, discountPercent = 0 }) {
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [zoomed, setZoomed] = useState(false);

  return (
    <div className="lg:col-span-5">
      <div
        onMouseEnter={() => setZoomed(true)}
        onMouseLeave={() => setZoomed(false)}
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const x = ((e.clientX - rect.left) / rect.width) * 100;
          const y = ((e.clientY - rect.top) / rect.height) * 100;
          setZoomOrigin({ x, y });
        }}
        className="bg-white rounded-2xl border border-slate-200 dark:border-slate-700 p-8 h-[360px] sm:h-[440px] flex items-center justify-center overflow-hidden relative cursor-zoom-in"
      >
        {discountPercent > 0 && (
          <span className="absolute top-3 left-3 z-10 bg-rose-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow">
            Save {discountPercent}%
          </span>
        )}
        <img
          src={image}
          alt={title}
          style={{
            transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
            transform: zoomed ? "scale(1.65)" : "scale(1)",
          }}
          className="max-h-full max-w-full object-contain transition-transform duration-150"
        />
      </div>
      <p className="text-[11px] text-center text-slate-400 mt-2">
        Hover over image to zoom in
      </p>
    </div>
  );
}
