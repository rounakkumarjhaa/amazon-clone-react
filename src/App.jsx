import { useEffect } from "react";
import { useSelector } from "react-redux";
import { Route, Routes } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.min.css";

import Home from "./pages/Home";
import SearchResults from "./pages/SearchResults";
import Deals from "./pages/Deals";
import Checkout from "./pages/Checkout";
import ProductDetails from "./pages/ProductDetails";
import Wishlist from "./pages/Wishlist";
import Compare from "./pages/Compare";
import Orders from "./pages/Orders";
import Account from "./pages/Account";
import NotFound from "./pages/NotFound";
import Header from "./components/Header";
import Footer from "./components/Footer";
import CartDrawer from "./components/CartDrawer";
import QuickViewModal from "./components/QuickViewModal";
import ScrollUp from "./utils/ScrollUp";
import { selectDarkMode } from "./features/catalog/catalogSlice";

export default function App() {
  const darkMode = useSelector(selectDarkMode);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add("dark");
    else root.classList.remove("dark");
  }, [darkMode]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-100 dark:bg-slate-900 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <Header />
      <main className="flex-1 w-full 2xl:max-w-screen-2xl mx-auto">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/search" element={<SearchResults />} />
          <Route path="/deals" element={<Deals />} />
          <Route path="/products/:id" element={<ProductDetails />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/compare" element={<Compare />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/account" element={<Account />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      <CartDrawer />
      <QuickViewModal />
      <ScrollUp />
      <ToastContainer
        autoClose={2500}
        newestOnTop
        pauseOnHover
        theme={darkMode ? "dark" : "light"}
      />
    </div>
  );
}
