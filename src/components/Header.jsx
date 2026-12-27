import { useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  FaBars,
  FaHeart,
  FaMapMarkerAlt,
  FaMoon,
  FaSun,
  FaTag,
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
import { formatCategory } from "../utils/formatters";
import SearchBar from "./header/SearchBar";
import AccountMenu from "./header/AccountMenu";
import CategoryDrawer from "./header/CategoryDrawer";
import LocationModal from "./header/LocationModal";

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
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [cartBump, setCartBump] = useState(false);
  const prevCountRef = useRef(itemCount);

  useEffect(() => {
    if (catalogProducts.length === 0) {
      getProducts().then((data) => dispatch(setProducts(data)));
    }
  }, [catalogProducts.length, dispatch]);

  useEffect(() => {
    if (itemCount > prevCountRef.current) {
      setCartBump(true);
      const timer = setTimeout(() => setCartBump(false), 320);
      return () => clearTimeout(timer);
    }
    prevCountRef.current = itemCount;
  }, [itemCount]);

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

  const categories = useMemo(
    () => getCategories(catalogProducts),
    [catalogProducts]
  );

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    dispatch(setSearchQuery(query.trim()));
    dispatch(setSelectedCategory(searchCat));
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (searchCat !== "all") params.set("category", searchCat);
    navigate(`/search?${params.toString()}`);
  };

  const handleSignIn = () => {
    signInWithGooglePopup()
      .then(() => toast.success("Signed in with Google"))
      .catch(() => {
        dispatch(signInDemoUser());
        toast.info("Signed in with Demo Account (Rounak Kumar)");
      });
  };

  const handleDemoSignIn = () => {
    dispatch(signInDemoUser());
    toast.success("Signed in as Demo Guest (Rounak Kumar)");
  };

  const handleSignOut = () => {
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
    navigate(
      cat === "all" ? "/search" : `/search?category=${encodeURIComponent(cat)}`
    );
  };

  return (
    <>
      <header className="sticky top-0 z-50 shadow-md">
        <div className="bg-amazonDarkBlue text-white px-3 sm:px-4 py-2">
          <div className="2xl:max-w-screen-2xl mx-auto flex flex-wrap sm:flex-nowrap items-center gap-2 sm:gap-3">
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

            <div className="flex sm:hidden items-center gap-2 ml-auto">
              <button
                onClick={() => dispatch(toggleDarkMode())}
                className="p-2 rounded-full hover:bg-white/10"
                aria-label="Toggle theme"
              >
                {darkMode ? <FaSun className="text-amber-300" /> : <FaMoon />}
              </button>
              <Link to="/wishlist" className="relative p-1.5" aria-label="Wishlist">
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
                aria-label={`Open cart, ${itemCount} items`}
              >
                <BsCart3 className="text-2xl" />
                <span
                  aria-live="polite"
                  className={`absolute top-0 right-0 bg-amazonOrange text-slate-900 font-extrabold rounded-full w-4 h-4 text-[10px] flex items-center justify-center ${
                    cartBump ? "animate-pop" : ""
                  }`}
                >
                  {itemCount}
                </span>
              </button>
            </div>

            <SearchBar
              query={query}
              setQuery={setQuery}
              searchCat={searchCat}
              setSearchCat={setSearchCat}
              categories={categories}
              catalogProducts={catalogProducts}
              onSubmit={handleSearchSubmit}
            />

            <div className="hidden sm:flex items-center gap-1 lg:gap-2 shrink-0">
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

              <AccountMenu
                user={user}
                wishlistCount={wishlistItems.length}
                compareCount={compareList.length}
                onSignIn={handleSignIn}
                onDemoSignIn={handleDemoSignIn}
                onSignOut={handleSignOut}
              />

              <Link to="/orders" className="hoverOutline leading-tight hidden md:block">
                <span className="block text-[11px] text-slate-300">Returns</span>
                <span className="block text-xs font-bold whitespace-nowrap">
                  &amp; Orders
                </span>
              </Link>

              <Link
                to="/wishlist"
                className="hoverOutline relative flex items-center gap-1"
                title="Saved Wishlist"
                aria-label={`Wishlist, ${wishlistItems.length} items`}
              >
                <FaHeart className="text-lg text-rose-400" />
                {wishlistItems.length > 0 && (
                  <span className="absolute -top-0.5 left-4 bg-rose-500 text-white rounded-full w-4 h-4 text-[10px] font-bold flex items-center justify-center">
                    {wishlistItems.length}
                  </span>
                )}
              </Link>

              <button
                onClick={() => dispatch(setCartDrawerOpen(true))}
                className="hoverOutline relative flex items-end gap-1"
                aria-label={`Open cart drawer, ${itemCount} items`}
              >
                <span
                  aria-live="polite"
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

      <CategoryDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        user={user}
        categories={categories}
        wishlistCount={wishlistItems.length}
        compareCount={compareList.length}
        darkMode={darkMode}
        onToggleDarkMode={() => dispatch(toggleDarkMode())}
        onSelectCategory={goToCategory}
        onDemoSignIn={handleDemoSignIn}
        onSignOut={handleSignOut}
      />

      <LocationModal
        open={locationModalOpen}
        onClose={() => setLocationModalOpen(false)}
        selectedLocation={deliveryLocation}
        onSelect={(loc) => {
          dispatch(setDeliveryLocation(loc));
          setLocationModalOpen(false);
          toast.success(`Delivery location set to ${loc.label}`, {
            position: "bottom-right",
          });
        }}
      />
    </>
  );
}
