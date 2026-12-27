import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  items: [],
};

export const wishlistSlice = createSlice({
  name: "wishlist",
  initialState,
  reducers: {
    toggleWishlist: (state, action) => {
      const id = String(action.payload.id);
      const exists = state.items.some((item) => String(item.id) === id);
      if (exists) {
        state.items = state.items.filter((item) => String(item.id) !== id);
      } else {
        state.items.unshift(action.payload);
      }
    },
    removeFromWishlist: (state, action) => {
      const id = String(action.payload.id);
      state.items = state.items.filter((item) => String(item.id) !== id);
    },
    clearWishlist: (state) => {
      state.items = [];
    },
  },
});

export const { toggleWishlist, removeFromWishlist, clearWishlist } =
  wishlistSlice.actions;

export const selectWishlistItems = (state) => state.wishlist?.items || [];
export const selectIsWishlisted = (id) => (state) =>
  (state.wishlist?.items || []).some((item) => String(item.id) === String(id));

export default wishlistSlice.reducer;
