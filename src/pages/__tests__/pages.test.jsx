import { render, screen, fireEvent } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { configureStore } from "@reduxjs/toolkit";

import SearchResults from "../SearchResults";
import Wishlist from "../Wishlist";
import Compare from "../Compare";
import Orders from "../Orders";
import basketReducer from "../../features/basket/basketSlice";
import wishlistReducer, {
  toggleWishlist,
} from "../../features/wishlist/wishlistSlice";
import ordersReducer, { placeOrder } from "../../features/orders/ordersSlice";
import catalogReducer, {
  setProducts,
  toggleCompare,
} from "../../features/catalog/catalogSlice";

const items = [
  {
    id: 1,
    title: "Gaming Monitor 49",
    brand: "ApexTech",
    category: "electronics",
    description: "Ultrawide curved display",
    image: "https://example.com/monitor.png",
    price: 499,
    discountPercent: 20,
    originalPrice: 623.75,
    hasPrime: true,
    stock: 6,
    rating: { rate: 4.8, count: 310 },
  },
  {
    id: 2,
    title: "Cotton Jacket",
    brand: "NorthThread",
    category: "men's clothing",
    description: "Warm daily outerwear",
    image: "https://example.com/jacket.png",
    price: 55,
    discountPercent: 10,
    originalPrice: 61.11,
    hasPrime: false,
    stock: 15,
    rating: { rate: 4.1, count: 140 },
  },
];

function makeStore() {
  const store = configureStore({
    reducer: {
      basket: basketReducer,
      wishlist: wishlistReducer,
      orders: ordersReducer,
      catalog: catalogReducer,
    },
  });
  store.dispatch(setProducts(items));
  return store;
}

describe("Page integration tests", () => {
  it("filters SearchResults by URL query parameter", () => {
    const store = makeStore();
    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={["/search?q=monitor"]}>
          <SearchResults />
        </MemoryRouter>
      </Provider>
    );

    expect(screen.getByText("Gaming Monitor 49")).toBeInTheDocument();
    expect(screen.queryByText("Cotton Jacket")).not.toBeInTheDocument();
  });

  it("moves an item from Wishlist to Cart", () => {
    const store = makeStore();
    store.dispatch(toggleWishlist(items[0]));

    render(
      <Provider store={store}>
        <MemoryRouter>
          <Wishlist />
        </MemoryRouter>
      </Provider>
    );

    fireEvent.click(screen.getByRole("button", { name: /^move to cart$/i }));
    expect(store.getState().wishlist.items).toHaveLength(0);
    expect(store.getState().basket.items).toHaveLength(1);
  });

  it("highlights Best Price and Top Rated in Compare table", () => {
    const store = makeStore();
    store.dispatch(toggleCompare(items[0]));
    store.dispatch(toggleCompare(items[1]));

    render(
      <Provider store={store}>
        <MemoryRouter>
          <Compare />
        </MemoryRouter>
      </Provider>
    );

    expect(screen.getByText("Best Price")).toBeInTheDocument();
    expect(screen.getByText("Top Rated")).toBeInTheDocument();
  });

  it("advances tracking status in Orders page", () => {
    const store = makeStore();
    store.dispatch(
      placeOrder({
        id: "AMZ-TEST-001",
        items: [{ ...items[0], quantity: 1 }],
        total: 538.92,
        estimatedDelivery: "Tomorrow",
        address: { fullName: "Rounak", city: "NYC" },
      })
    );

    render(
      <Provider store={store}>
        <MemoryRouter>
          <Orders />
        </MemoryRouter>
      </Provider>
    );

    expect(screen.getByText(/Status: Confirmed/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /simulate next delivery step/i }));
    expect(screen.getByText(/Status: Shipped/i)).toBeInTheDocument();
  });
});
