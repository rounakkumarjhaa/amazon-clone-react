import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  history: [],
  savedAddress: {
    fullName: "",
    street: "",
    city: "New York",
    state: "NY",
    zip: "10001",
    phone: "",
  },
};

export const ordersSlice = createSlice({
  name: "orders",
  initialState,
  reducers: {
    placeOrder: (state, action) => {
      const orderId =
        action.payload.id ||
        `AMZ-${Date.now().toString().slice(-6)}-${Math.floor(
          100 + Math.random() * 900
        )}`;
      const newOrder = {
        id: orderId,
        createdAt: new Date().toISOString(),
        status: "Confirmed",
        statusStep: 1, // 1 Confirmed, 2 Shipped, 3 Out for Delivery, 4 Delivered
        ...action.payload,
      };
      state.history.unshift(newOrder);
      if (action.payload.address) {
        state.savedAddress = action.payload.address;
      }
    },
    advanceOrderStatus: (state, action) => {
      const order = state.history.find((o) => o.id === action.payload.id);
      if (!order) return;
      const steps = ["Confirmed", "Shipped", "Out for Delivery", "Delivered"];
      if (order.statusStep < 4) {
        order.statusStep += 1;
        order.status = steps[order.statusStep - 1];
      }
    },
    saveAddress: (state, action) => {
      state.savedAddress = action.payload;
    },
  },
});

export const { placeOrder, advanceOrderStatus, saveAddress } =
  ordersSlice.actions;

export const selectOrders = (state) => state.orders?.history || [];
export const selectSavedAddress = (state) => state.orders?.savedAddress;

export default ordersSlice.reducer;
