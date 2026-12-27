import { useEffect, useState } from "react";
import { FaArrowUp } from "react-icons/fa";

export default function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 420);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Back to top"
      className="fixed bottom-6 right-5 z-40 w-11 h-11 rounded-full bg-amazonDarkBlue hover:bg-amazonLightBlue text-amazonOrange shadow-xl border border-slate-700 flex items-center justify-center transition-transform hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-amazonOrange"
    >
      <FaArrowUp />
    </button>
  );
}
