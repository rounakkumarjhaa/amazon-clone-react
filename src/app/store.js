import { combineReducers, configureStore } from "@reduxjs/toolkit";
import storage from "redux-persist/lib/storage";
import { persistReducer, persistStore } from "redux-persist";

import basketReducer from "../features/basket/basketSlice";
import userReducer from "../features/user/userSlice";
import wishlistReducer from "../features/wishlist/wishlistSlice";
import ordersReducer from "../features/orders/ordersSlice";
import catalogReducer from "../features/catalog/catalogSlice";

const catalogPersistConfig = {
  key: "catalog",
  storage,
  whitelist: ["darkMode", "deliveryLocation", "recentlyViewed", "compareList"],
};

const rootReducer = combineReducers({
  basket: basketReducer,
  wishlist: wishlistReducer,
  orders: ordersReducer,
  user: userReducer,
  catalog: persistReducer(catalogPersistConfig, catalogReducer),
});

const rootPersistConfig = {
  key: "amazon-clone-v2",
  storage,
  whitelist: ["basket", "wishlist", "orders", "user"],
};

const persistedReducer = persistReducer(rootPersistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export const persistor = persistStore(store);
