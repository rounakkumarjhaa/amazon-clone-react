import { useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  FaSearch,
  FaBars,
  FaMapMarkerAlt,
  FaHeart,
  FaBalanceScale,
  FaSun,
  FaMoon,
  FaTimes,
  FaBoxOpen,
  FaUserCircle,
  FaTag,
  FaChevronDown,
  FaSignOutAlt,
  FaSignInAlt,
} from "react-icons/fa";
import { BsCart3 } from "react-icons/bs";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { signOut, onAuthStateChanged } from "firebase/auth";

import Logo from "../assets/logo.png";
import { auth, signInWithGooglePopup } from "../utils/firebase.config";
import { selectItemCount } from "../features/basket/basketSlice";
import { selectWishlistItems } from "../features/wishlist/wishlistSlice";
import {
  selectCompareList,
  selectDarkMode,
  selectDeliveryLocation,
  selectProducts,
  setCartDrawerOpen,
  setDeliveryLocation,
  setProducts,
  setSearchQuery,
  setSelectedCategory,
  toggleDarkMode,
} from "../features/catalog/catalogSlice";
import {
  selectUser,
  setUser,
  signInDemoUser,
  signOutUser,
} from "../features/user/userSlice";
import { getCategories, getProducts } from "../utils/getProducts";
import {
  DELIVERY_LOCATIONS,
  formatCategory,
  formatCurrency,
} from "../utils/formatters";
import StarRating from "./StarRating";
import { useModalBehavior } from "../hooks/useModalBehavior";
import { useDebounce } from "../hooks/useDebounce";

export default function Header() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const itemCount = useSelector(selectItemCount);
  const wishlistItems = useSelector(selectWishlistItems);
  const compareList = useSelector(selectCompareList);
  const user = useSelector(selectUser);
  const darkMode = useSelector(selectDarkMode);
  const deliveryLocation = useSelector(selectDeliveryLocation);
  const catalogProducts = useSelector(selectProducts);

  const [query, setQuery] = useState("");
  const [searchCat, setSearchCat] = useState("all");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [cartBump, setCartBump] = useState(false);
  const prevCountRef = useRef(itemCount);
  const searchWrapRef = useRef(null);
  const accountRef = useRef(null);

  useModalBehavior(drawerOpen, () => setDrawerOpen(false));
  useModalBehavior(locationModalOpen, () => setLocationModalOpen(false));

  // Ensure product catalog is available for live search
  useEffect(() => {
    if (catalogProducts.length === 0) {
      getProducts().then((data) => dispatch(setProducts(data)));
    }
  }, [catalogProducts.length, dispatch]);

  // Animate cart badge when item count increases
  useEffect(() => {
    if (itemCount > prevCountRef.current) {
      setCartBump(true);
      const timer = setTimeout(() => setCartBump(false), 320);
      return () => clearTimeout(timer);
    }
    prevCountRef.current = itemCount;
  }, [itemCount]);

  // Firebase auth state listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        dispatch(
          setUser({
            accessToken: firebaseUser.accessToken,
            displayName: firebaseUser.displayName,
            email: firebaseUser.email,
            uid: firebaseUser.uid,
          })
        );
      }
    });
    return () => unsubscribe();
  }, [dispatch]);

  // Close popovers on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
      if (accountRef.current && !accountRef.current.contains(e.target)) {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const categories = useMemo(
    () => getCategories(catalogProducts),
    [catalogProducts]
  );

  const debouncedQuery = useDebounce(query, 180);

  const suggestions = useMemo(() => {
    const trimmed = debouncedQuery.trim().toLowerCase();
    if (!trimmed) return [];
    return catalogProducts
      .filter((p) => {
        const matchesCat = searchCat === "all" || p.category === searchCat;
        const matchesText =
          p.title?.toLowerCase().includes(trimmed) ||
          p.category?.toLowerCase().includes(trimmed) ||
          p.brand?.toLowerCase().includes(trimmed);
        return matchesCat && matchesText;
      })
      .slice(0, 6);
  }, [catalogProducts, debouncedQuery, searchCat]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setShowSuggestions(false);
    dispatch(setSearchQuery(query.trim()));
    dispatch(setSelectedCategory(searchCat));
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (searchCat !== "all") params.set("category", searchCat);
    navigate(`/search?${params.toString()}`);
  };

  const handleSignIn = () => {
    setAccountMenuOpen(false);
    signInWithGooglePopup()
      .then(() => toast.success("Signed in with Google"))
      .catch(() => {
        dispatch(signInDemoUser());
        toast.info("Signed in with Demo Account (Rounak Kumar)");
      });
  };

  const handleDemoSignIn = () => {
    dispatch(signInDemoUser());
    setAccountMenuOpen(false);
    toast.success("Signed in as Demo Guest (Rounak Kumar)");
  };

  const handleSignOut = () => {
    setAccountMenuOpen(false);
    if (user?.isDemo) {
      dispatch(signOutUser());
      toast.success("Signed out");
      navigate("/");
      return;
    }
    signOut(auth)
      .then(() => {
        dispatch(signOutUser());
        navigate("/");
        toast.success("Signed out successfully");
      })
      .catch(() => {
        dispatch(signOutUser());
        toast.info("Signed out");
      });
  };

  const goToCategory = (cat) => {
    dispatch(setSelectedCategory(cat));
    dispatch(setSearchQuery(""));
    setQuery("");
    setDrawerOpen(false);
    navigate(cat === "all" ? "/search" : `/search?category=${encodeURIComponent(cat)}`);
  };

  return (
    <>
      <header className="sticky top-0 z-50 shadow-md">
        {/* Top bar */}
        <div className="bg-amazonDarkBlue text-white px-3 sm:px-4 py-2">
          <div className="2xl:max-w-screen-2xl mx-auto flex flex-wrap sm:flex-nowrap items-center gap-2 sm:gap-3">
            {/* Logo + mobile menu */}
            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={() => setDrawerOpen(true)}
                className="sm:hidden p-1.5 hoverOutline"
                aria-label="Open menu"
              >
                <FaBars className="text-xl" />
              </button>
              <Link to="/" className="hoverOutline flex items-center pt-2">
                <img
                  src={Logo}
                  alt="Amazon Clone"
                  className="h-6 sm:h-7 w-24 object-contain"
                />
              </Link>
            </div>

            {/* Deliver to */}
            <button
              onClick={() => setLocationModalOpen(true)}
              className="hidden lg:flex items-center gap-1.5 hoverOutline shrink-0 text-left"
            >
              <FaMapMarkerAlt className="text-white/90 text-sm mt-2" />
              <div className="leading-tight">
                <span className="block text-[11px] text-slate-300">
                  Deliver to {user?.displayName?.split(" ")[0] || "Guest"}
                </span>
                <span className="block text-xs font-bold text-white whitespace-nowrap">
                  {deliveryLocation.label.split(",")[0]} {deliveryLocation.zip}
                </span>
              </div>
            </button>

            {/* Mobile quick actions */}
            <div className="flex sm:hidden items-center gap-2 ml-auto">
              <button
                onClick={() => dispatch(toggleDarkMode())}
                className="p-2 rounded-full hover:bg-white/10"
                aria-label="Toggle theme"
              >
                {darkMode ? <FaSun className="text-amber-300" /> : <FaMoon />}
              </button>
              <Link to="/wishlist" className="relative p-1.5">
                <FaHeart className="text-lg" />
                {wishlistItems.length > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-rose-500 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                    {wishlistItems.length}
                  </span>
                )}
              </Link>
              <button
                onClick={() => dispatch(setCartDrawerOpen(true))}
                className="relative flex items-end p-1.5"
                aria-label="Open cart"
              >
                <BsCart3 className="text-2xl" />
                <span
                  className={`absolute top-0 right-0 bg-amazonOrange text-slate-900 font-extrabold rounded-full w-4 h-4 text-[10px] flex items-center justify-center ${
                    cartBump ? "animate-pop" : ""
                  }`}
                >
                  {itemCount}
                </span>
              </button>
            </div>

            {/* Search bar */}
            <div
              ref={searchWrapRef}
              className="relative w-full sm:flex-1 order-last sm:order-none"
            >
              <form
                onSubmit={handleSearchSubmit}
                className="flex h-10 rounded-md overflow-hidden ring-2 ring-transparent focus-within:ring-amazonOrange transition shadow-sm"
              >
                <select
                  value={searchCat}
                  onChange={(e) => setSearchCat(e.target.value)}
                  className="hidden md:block bg-slate-100 text-slate-700 text-xs font-medium px-2.5 border-r border-slate-300 focus:outline-none cursor-pointer max-w-[140px]"
                  aria-label="Search category"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat === "all" ? "All" : formatCategory(cat)}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={query}
                  onFocus={() => setShowSuggestions(true)}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setShowSuggestions(true);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") setShowSuggestions(false);
                  }}
                  placeholder="Search products, brands, and categories..."
                  className="flex-1 px-3.5 text-sm text-slate-900 bg-white placeholder:text-slate-400 focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="bg-white text-slate-400 hover:text-slate-700 px-2"
                    aria-label="Clear search"
                  >
                    <FaTimes />
                  </button>
                )}
                <button
                  type="submit"
                  className="bg-amazonOrange hover:bg-amber-400 text-slate-900 px-4 flex items-center justify-center transition"
                  aria-label="Search"
                >
                  <FaSearch className="text-base" />
                </button>
              </form>

              {/* Live suggestions dropdown */}
              {showSuggestions && query.trim().length > 0 && (
                <div className="absolute left-0 right-0 top-11 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden z-[70]">
                  {suggestions.length === 0 ? (
                    <div className="p-4 text-sm text-slate-500 text-center">
                      No instant matches for &ldquo;{query}&rdquo;. Press Enter to
                      browse all results.
                    </div>
                  ) : (
                    <>
                      <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {suggestions.map((product) => (
                          <Link
                            key={product.id}
                            to={`/products/${product.id}`}
                            onClick={() => setShowSuggestions(false)}
                            className="flex items-center gap-3 p-3 hover:bg-amber-50 dark:hover:bg-slate-800 transition"
                          >
                            <img
                              src={product.image}
                              alt={product.title}
                              className="w-11 h-11 object-contain bg-white rounded p-1 border border-slate-200 shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium line-clamp-1">
                                {product.title}
                              </p>
                              <div className="flex items-center gap-2 mt-0.5">
                                <StarRating rate={product.rating?.rate} size="sm" />
                                <span className="text-[11px] text-slate-500 capitalize">
                                  {product.category}
                                </span>
                              </div>
                            </div>
                            <span className="text-sm font-bold text-slate-900 dark:text-white shrink-0">
                              {formatCurrency(product.price)}
                            </span>
                          </Link>
                        ))}
                      </div>
                      <button
                        onClick={handleSearchSubmit}
                        className="w-full py-2.5 text-xs font-semibold text-amazonTeal dark:text-sky-400 bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 border-t border-slate-200 dark:border-slate-700"
                      >
                        See all results for &ldquo;{query}&rdquo; →
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Desktop right actions */}
            <div className="hidden sm:flex items-center gap-1 lg:gap-2 shrink-0">
              {/* Theme toggle */}
              <button
                onClick={() => dispatch(toggleDarkMode())}
                className="hoverOutline p-2 text-white"
                title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
                aria-label="Toggle dark mode"
              >
                {darkMode ? (
                  <FaSun className="text-amber-300 text-lg" />
                ) : (
                  <FaMoon className="text-slate-200 text-lg" />
                )}
              </button>

              {/* Account dropdown */}
              <div ref={accountRef} className="relative">
                <button
                  onClick={() => setAccountMenuOpen((o) => !o)}
                  className="hoverOutline text-left leading-tight flex items-center gap-1"
                >
                  <div>
                    <span className="block text-[11px] text-slate-300 truncate max-w-[110px]">
                      Hello, {user ? user.displayName.split(" ")[0] : "Sign in"}
                    </span>
                    <span className="block text-xs font-bold whitespace-nowrap">
                      Account &amp; Lists
                    </span>
                  </div>
                  <FaChevronDown className="text-[10px] text-slate-300 mt-3" />
                </button>

                {accountMenuOpen && (
                  <div className="absolute right-0 top-12 w-64 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700 p-3 z-[70] animate-fade-in">
                    {user ? (
                      <div className="pb-3 mb-2 border-b border-slate-200 dark:border-slate-700">
                        <p className="font-bold text-sm truncate">
                          {user.displayName}
                        </p>
                        <p className="text-xs text-slate-500 truncate">
                          {user.email}
                        </p>
                      </div>
                    ) : (
                      <div className="pb-3 mb-2 border-b border-slate-200 dark:border-slate-700 space-y-2">
                        <button onClick={handleSignIn} className="btn w-full text-xs">
                          <FaSignInAlt /> Sign in with Google
                        </button>
                        <button
                          onClick={handleDemoSignIn}
                          className="btn-secondary w-full text-xs"
                        >
                          Continue as Demo Guest
                        </button>
                      </div>
                    )}
                    <div className="space-y-1 text-sm">
                      <Link
                        to="/account"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <FaUserCircle className="text-amazonTeal" /> Your Account
                      </Link>
                      <Link
                        to="/orders"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <FaBoxOpen className="text-amber-500" /> Your Orders
                      </Link>
                      <Link
                        to="/wishlist"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center justify-between px-2.5 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <span className="flex items-center gap-2.5">
                          <FaHeart className="text-rose-500" /> Wishlist
                        </span>
                        <span className="text-xs font-semibold text-slate-500">
                          {wishlistItems.length}
                        </span>
                      </Link>
                      <Link
                        to="/compare"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center justify-between px-2.5 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <span className="flex items-center gap-2.5">
                          <FaBalanceScale className="text-indigo-500" /> Compare
                        </span>
                        <span className="text-xs font-semibold text-slate-500">
                          {compareList.length}
                        </span>
                      </Link>
                      {user && (
                        <button
                          onClick={handleSignOut}
                          className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-900/40 text-rose-600 dark:text-rose-400"
                        >
                          <FaSignOutAlt /> Sign Out
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Orders */}
              <Link to="/orders" className="hoverOutline leading-tight hidden md:block">
                <span className="block text-[11px] text-slate-300">Returns</span>
                <span className="block text-xs font-bold whitespace-nowrap">
                  &amp; Orders
                </span>
              </Link>

              {/* Wishlist */}
              <Link
                to="/wishlist"
                className="hoverOutline relative flex items-center gap-1"
                title="Saved Wishlist"
              >
                <FaHeart className="text-lg text-rose-400" />
                {wishlistItems.length > 0 && (
                  <span className="absolute -top-0.5 left-4 bg-rose-500 text-white rounded-full w-4 h-4 text-[10px] font-bold flex items-center justify-center">
                    {wishlistItems.length}
                  </span>
                )}
              </Link>

              {/* Cart trigger */}
              <button
                onClick={() => dispatch(setCartDrawerOpen(true))}
                className="hoverOutline relative flex items-end gap-1"
                aria-label="Open cart drawer"
              >
                <span
                  className={`absolute -top-0.5 left-3.5 bg-amazonOrange text-slate-900 font-extrabold rounded-full min-w-[20px] h-5 px-1 text-xs flex items-center justify-center shadow ${
                    cartBump ? "animate-pop" : ""
                  }`}
                >
                  {itemCount}
                </span>
                <BsCart3 className="text-3xl" />
                <span className="text-xs font-bold pb-0.5 hidden lg:inline">
                  Cart
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Sub-navigation bar */}
        <nav className="bg-amazonLightBlue text-white text-xs sm:text-sm px-3 sm:px-4 py-1.5">
          <div className="2xl:max-w-screen-2xl mx-auto flex items-center gap-1 sm:gap-2 overflow-x-auto no-scrollbar">
            <button
              onClick={() => setDrawerOpen(true)}
              className="hoverOutline flex items-center gap-1.5 font-bold whitespace-nowrap"
            >
              <FaBars /> All
            </button>
            <Link
              to="/deals"
              className="hoverOutline whitespace-nowrap flex items-center gap-1 text-amazonOrange font-semibold"
            >
              <FaTag className="text-xs" /> Today&apos;s Deals
            </Link>
            {categories
              .filter((c) => c !== "all")
              .map((cat) => (
                <button
                  key={cat}
                  onClick={() => goToCategory(cat)}
                  className="hoverOutline whitespace-nowrap"
                >
                  {formatCategory(cat)}
                </button>
              ))}
            <Link to="/wishlist" className="hoverOutline whitespace-nowrap">
              Wishlist
            </Link>
            <Link to="/compare" className="hoverOutline whitespace-nowrap flex items-center gap-1">
              Compare
              {compareList.length > 0 && (
                <span className="bg-indigo-500 text-white text-[10px] font-bold px-1.5 rounded-full">
                  {compareList.length}
                </span>
              )}
            </Link>
            <Link to="/orders" className="hoverOutline whitespace-nowrap">
              Track Orders
            </Link>
            <span className="ml-auto hidden xl:inline-flex items-center gap-1.5 text-xs text-amber-200 whitespace-nowrap">
              Free Express Shipping on orders $35+ &bull; Code{" "}
              <strong className="text-white">PRIME20</strong>
            </span>
          </div>
        </nav>
      </header>

      {/* Slide-in Categories Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-[95] flex">
          <div
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Browse departments menu"
            className="relative w-80 max-w-[85vw] bg-white dark:bg-slate-900 h-full shadow-2xl flex flex-col animate-slide-in-left"
          >
            <div className="bg-amazonLightBlue text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <FaUserCircle className="text-2xl text-amazonOrange" />
                <div>
                  <p className="font-bold text-base">
                    Hello, {user ? user.displayName.split(" ")[0] : "Guest"}
                  </p>
                  <p className="text-xs text-slate-300">
                    Browse departments &amp; account
                  </p>
                </div>
              </div>
              <button
                onClick={() => setDrawerOpen(false)}
                className="p-1.5 rounded-full hover:bg-white/10"
                aria-label="Close navigation menu"
              >
                <FaTimes />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto py-4 px-3 space-y-5 text-sm">
              <div>
                <h3 className="px-3 text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Shop By Department
                </h3>
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => goToCategory(cat)}
                    className="w-full text-left px-3 py-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 font-medium flex items-center justify-between"
                  >
                    <span>
                      {cat === "all" ? "All Products" : formatCategory(cat)}
                    </span>
                    <span className="text-slate-400">›</span>
                  </button>
                ))}
              </div>
              <hr className="border-slate-200 dark:border-slate-800" />
              <div>
                <h3 className="px-3 text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Programs &amp; Shortcuts
                </h3>
                <Link
                  to="/deals"
                  onClick={() => setDrawerOpen(false)}
                  className="block px-3 py-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold text-amber-600 dark:text-amber-400"
                >
                  Today&apos;s Lightning Deals
                </Link>
                <Link
                  to="/wishlist"
                  onClick={() => setDrawerOpen(false)}
                  className="block px-3 py-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Your Wishlist ({wishlistItems.length})
                </Link>
                <Link
                  to="/compare"
                  onClick={() => setDrawerOpen(false)}
                  className="block px-3 py-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Compare Products ({compareList.length})
                </Link>
                <Link
                  to="/orders"
                  onClick={() => setDrawerOpen(false)}
                  className="block px-3 py-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Returns &amp; Orders
                </Link>
                <Link
                  to="/account"
                  onClick={() => setDrawerOpen(false)}
                  className="block px-3 py-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Your Account
                </Link>
              </div>
              <hr className="border-slate-200 dark:border-slate-800" />
              <div className="px-3 space-y-2">
                <button
                  onClick={() => dispatch(toggleDarkMode())}
                  className="btn-secondary w-full"
                >
                  {darkMode ? <FaSun className="text-amber-500" /> : <FaMoon />}
                  {darkMode ? "Light Mode" : "Dark Mode"}
                </button>
                {user ? (
                  <button
                    onClick={() => {
                      setDrawerOpen(false);
                      handleSignOut();
                    }}
                    className="btn-secondary w-full text-rose-600"
                  >
                    <FaSignOutAlt /> Sign Out
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      setDrawerOpen(false);
                      handleDemoSignIn();
                    }}
                    className="btn w-full"
                  >
                    <FaSignInAlt /> Sign In (Demo Guest)
                  </button>
                )}
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Delivery Location Modal */}
      {locationModalOpen && (
        <div className="fixed inset-0 z-[95] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={() => setLocationModalOpen(false)}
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
                onClick={() => setLocationModalOpen(false)}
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
                  const selected = loc.zip === deliveryLocation.zip;
                  return (
                    <button
                      key={loc.zip}
                      onClick={() => {
                        dispatch(setDeliveryLocation(loc));
                        setLocationModalOpen(false);
                        toast.success(`Delivery location set to ${loc.label}`, {
                          position: "bottom-right",
                        });
                      }}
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
      )}
    </>
  );
}
