import { FaStar, FaStarHalfAlt, FaRegStar } from "react-icons/fa";

export default function StarRating({ rate = 0, count, size = "sm", showNumber = false }) {
  const numericRate = Math.max(0, Math.min(5, Number(rate) || 0));
  const fullStars = Math.floor(numericRate);
  const hasHalf = numericRate - fullStars >= 0.3 && numericRate - fullStars < 0.8;
  const adjustedFull = numericRate - fullStars >= 0.8 ? fullStars + 1 : fullStars;
  const emptyStars = Math.max(0, 5 - adjustedFull - (hasHalf ? 1 : 0));

  const sizeClass =
    size === "lg" ? "text-lg" : size === "md" ? "text-base" : "text-xs";

  return (
    <div className="inline-flex items-center gap-1.5">
      <div
        className={`flex items-center gap-0.5 text-amber-400 ${sizeClass}`}
        aria-label={`Rated ${numericRate.toFixed(1)} out of 5 stars`}
      >
        {Array.from({ length: adjustedFull }).map((_, i) => (
          <FaStar key={`full-${i}`} />
        ))}
        {hasHalf && <FaStarHalfAlt />}
        {Array.from({ length: emptyStars }).map((_, i) => (
          <FaRegStar key={`empty-${i}`} className="text-amber-300/70" />
        ))}
      </div>
      {showNumber && (
        <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
          {numericRate.toFixed(1)}
        </span>
      )}
      {typeof count === "number" && (
        <span className="text-xs text-amazonTeal dark:text-sky-400 hover:underline">
          ({count.toLocaleString()})
        </span>
      )}
    </div>
  );
}
