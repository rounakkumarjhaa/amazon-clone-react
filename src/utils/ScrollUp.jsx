import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export default function ScrollUp() {
  const { pathname, search } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, search]);

  return null;
}
