import { createSlice } from "@reduxjs/toolkit";
import { FREE_SHIPPING_THRESHOLD, PROMO_CODES } from "../../utils/formatters";

const initialState = {
  items: [], // Each item has quantity
  savedItems: [],
  promoCode: null,
};

const normalizeId = (id) => String(id);

export const basketSlice = createSlice({
  name: "basket",
  initialState,
  reducers: {
    addToBasket: (state, action) => {
      const incoming = action.payload;
      const qtyToAdd = Math.max(1, Number(incoming.quantity) || 1);
      const existing = state.items.find(
        (item) => normalizeId(item.id) === normalizeId(incoming.id)
      );

      if (existing) {
        existing.quantity = Math.min(20, (existing.quantity || 1) + qtyToAdd);
      } else {
        state.items.push({
          ...incoming,
          quantity: Math.min(20, qtyToAdd),
        });
      }
    },
    incrementQty: (state, action) => {
      const item = state.items.find(
        (i) => normalizeId(i.id) === normalizeId(action.payload.id)
      );
      if (item) {
        item.quantity = Math.min(20, (item.quantity || 1) + 1);
      }
    },
    decrementQty: (state, action) => {
      const idx = state.items.findIndex(
        (i) => normalizeId(i.id) === normalizeId(action.payload.id)
      );
      if (idx > -1) {
        const currentQty = state.items[idx].quantity || 1;
        if (currentQty <= 1) {
          state.items.splice(idx, 1);
        } else {
          state.items[idx].quantity = currentQty - 1;
        }
      }
    },
    updateQty: (state, action) => {
      const { id, quantity } = action.payload;
      const nextQty = Number(quantity);
      const idx = state.items.findIndex(
        (i) => normalizeId(i.id) === normalizeId(id)
      );
      if (idx === -1) return;
      if (nextQty <= 0) {
        state.items.splice(idx, 1);
      } else {
        state.items[idx].quantity = Math.min(20, nextQty);
      }
    },
    removeFromBasket: (state, action) => {
      state.items = state.items.filter(
        (item) => normalizeId(item.id) !== normalizeId(action.payload.id)
      );
    },
    clearBasket: (state) => {
      state.items = [];
      state.promoCode = null;
    },
    moveToSaved: (state, action) => {
      const id = normalizeId(action.payload.id);
      const item = state.items.find((i) => normalizeId(i.id) === id);
      if (!item) return;
      state.items = state.items.filter((i) => normalizeId(i.id) !== id);
      if (!state.savedItems.some((s) => normalizeId(s.id) === id)) {
        state.savedItems.unshift({ ...item, quantity: 1 });
      }
    },
    moveSavedToBasket: (state, action) => {
      const id = normalizeId(action.payload.id);
      const item = state.savedItems.find((s) => normalizeId(s.id) === id);
      if (!item) return;
      state.savedItems = state.savedItems.filter((s) => normalizeId(s.id) !== id);
      const existing = state.items.find((i) => normalizeId(i.id) === id);
      if (existing) {
        existing.quantity = Math.min(20, (existing.quantity || 1) + 1);
      } else {
        state.items.push({ ...item, quantity: 1 });
      }
    },
    removeSaved: (state, action) => {
      state.savedItems = state.savedItems.filter(
        (s) => normalizeId(s.id) !== normalizeId(action.payload.id)
      );
    },
    applyPromo: (state, action) => {
      const code = String(action.payload || "").trim().toUpperCase();
      if (PROMO_CODES[code]) {
        state.promoCode = code;
      }
    },
    removePromo: (state) => {
      state.promoCode = null;
    },
  },
});

export const {
  addToBasket,
  incrementQty,
  decrementQty,
  updateQty,
  removeFromBasket,
  clearBasket,
  moveToSaved,
  moveSavedToBasket,
  removeSaved,
  applyPromo,
  removePromo,
} = basketSlice.actions;

export const selectItems = (state) => state.basket.items;
export const selectSavedItems = (state) => state.basket.savedItems || [];
export const selectPromoCode = (state) => state.basket.promoCode;

export const selectItemCount = (state) =>
  state.basket.items.reduce((count, item) => count + (item.quantity || 1), 0);

export const selectSubtotal = (state) =>
  state.basket.items.reduce(
    (sum, item) => sum + (Number(item.price) || 0) * (item.quantity || 1),
    0
  );

export const selectDiscount = (state) => {
  const code = state.basket.promoCode;
  const promo = code ? PROMO_CODES[code] : null;
  if (!promo || promo.type !== "percent") return 0;
  const subtotal = selectSubtotal(state);
  if (subtotal < promo.minSubtotal) return 0;
  return Number(((subtotal * promo.value) / 100).toFixed(2));
};

export const selectShipping = (state) => {
  const subtotal = selectSubtotal(state);
  if (subtotal === 0) return 0;
  const code = state.basket.promoCode;
  if (code === "FREESHIP") return 0;
  return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : 6.99;
};

export const selectTax = (state) => {
  const taxable = Math.max(0, selectSubtotal(state) - selectDiscount(state));
  return Number((taxable * 0.08).toFixed(2));
};

export const selectTotal = (state) => {
  const subtotal = selectSubtotal(state);
  if (subtotal === 0) return 0;
  const discount = selectDiscount(state);
  const shipping = selectShipping(state);
  const tax = selectTax(state);
  return Number((subtotal - discount + shipping + tax).toFixed(2));
};

export default basketSlice.reducer;
