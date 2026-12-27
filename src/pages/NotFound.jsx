import { Link } from "react-router-dom";
import { FaCompass, FaHome, FaTag } from "react-icons/fa";

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-12">
      <div className="card p-8 sm:p-12 max-w-lg w-full text-center space-y-5">
        <div className="w-16 h-16 mx-auto rounded-full bg-amber-100 dark:bg-amber-900/50 text-amber-600 dark:text-amber-400 flex items-center justify-center">
          <FaCompass className="text-3xl" />
        </div>
        <div>
          <p className="text-xs font-extrabold uppercase tracking-widest text-amber-600 dark:text-amber-400">
            Error 404
          </p>
          <h1 className="text-3xl font-extrabold mt-1">Page not found</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
            We couldn&apos;t find the page you were looking for. It may have moved
            or the URL may contain a typo.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-3 pt-1">
          <Link to="/" className="btn px-5 py-2.5">
            <FaHome /> Back to Home
          </Link>
          <Link to="/deals" className="btn-secondary px-5 py-2.5">
            <FaTag /> Browse Deals
          </Link>
        </div>
      </div>
    </div>
  );
}
