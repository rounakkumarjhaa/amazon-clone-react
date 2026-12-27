import { createSlice } from "@reduxjs/toolkit";
import { DELIVERY_LOCATIONS } from "../../utils/formatters";

const initialState = {
  searchQuery: "",
  selectedCategory: "all",
  sortBy: "featured",
  primeOnly: false,
  minRating: 0,
  maxPrice: 1000,
  darkMode: false,
  deliveryLocation: DELIVERY_LOCATIONS[0],
  recentlyViewed: [],
  compareList: [],
  quickViewProduct: null,
  cartDrawerOpen: false,
  products: [],
};

export const catalogSlice = createSlice({
  name: "catalog",
  initialState,
  reducers: {
    setProducts: (state, action) => {
      state.products = action.payload;
    },
    setSearchQuery: (state, action) => {
      state.searchQuery = action.payload;
    },
    setSelectedCategory: (state, action) => {
      state.selectedCategory = action.payload;
    },
    setSortBy: (state, action) => {
      state.sortBy = action.payload;
    },
    setPrimeOnly: (state, action) => {
      state.primeOnly = action.payload;
    },
    setMinRating: (state, action) => {
      state.minRating = action.payload;
    },
    setMaxPrice: (state, action) => {
      state.maxPrice = action.payload;
    },
    resetFilters: (state) => {
      state.selectedCategory = "all";
      state.sortBy = "featured";
      state.primeOnly = false;
      state.minRating = 0;
      state.maxPrice = 1000;
    },
    toggleDarkMode: (state) => {
      state.darkMode = !state.darkMode;
    },
    setDeliveryLocation: (state, action) => {
      state.deliveryLocation = action.payload;
    },
    addRecentlyViewed: (state, action) => {
      const product = action.payload;
      if (!product?.id) return;
      state.recentlyViewed = [
        product,
        ...state.recentlyViewed.filter((p) => String(p.id) !== String(product.id)),
      ].slice(0, 8);
    },
    toggleCompare: (state, action) => {
      const product = action.payload;
      const exists = state.compareList.some(
        (p) => String(p.id) === String(product.id)
      );
      if (exists) {
        state.compareList = state.compareList.filter(
          (p) => String(p.id) !== String(product.id)
        );
      } else if (state.compareList.length < 4) {
        state.compareList.push(product);
      }
    },
    removeFromCompare: (state, action) => {
      state.compareList = state.compareList.filter(
        (p) => String(p.id) !== String(action.payload.id)
      );
    },
    clearCompare: (state) => {
      state.compareList = [];
    },
    setQuickViewProduct: (state, action) => {
      state.quickViewProduct = action.payload;
    },
    setCartDrawerOpen: (state, action) => {
      state.cartDrawerOpen = action.payload;
    },
  },
});

export const {
  setProducts,
  setSearchQuery,
  setSelectedCategory,
  setSortBy,
  setPrimeOnly,
  setMinRating,
  setMaxPrice,
  resetFilters,
  toggleDarkMode,
  setDeliveryLocation,
  addRecentlyViewed,
  toggleCompare,
  removeFromCompare,
  clearCompare,
  setQuickViewProduct,
  setCartDrawerOpen,
} = catalogSlice.actions;

export const selectCatalog = (state) => state.catalog;
export const selectDarkMode = (state) => Boolean(state.catalog?.darkMode);
export const selectDeliveryLocation = (state) =>
  state.catalog?.deliveryLocation || DELIVERY_LOCATIONS[0];
export const selectRecentlyViewed = (state) =>
  state.catalog?.recentlyViewed || [];
export const selectCompareList = (state) => state.catalog?.compareList || [];
export const selectQuickViewProduct = (state) =>
  state.catalog?.quickViewProduct || null;
export const selectCartDrawerOpen = (state) =>
  Boolean(state.catalog?.cartDrawerOpen);
export const selectProducts = (state) => state.catalog?.products || [];

export default catalogSlice.reducer;
