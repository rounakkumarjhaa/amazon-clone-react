import { render, screen, fireEvent } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { configureStore } from "@reduxjs/toolkit";

import StarRating from "../StarRating";
import Product from "../Product";
import CartDrawer from "../CartDrawer";
import ErrorBoundary from "../ErrorBoundary";
import basketReducer, { addToBasket } from "../../features/basket/basketSlice";
import wishlistReducer from "../../features/wishlist/wishlistSlice";
import catalogReducer, {
  setCartDrawerOpen,
} from "../../features/catalog/catalogSlice";

function createTestStore(preloadedState) {
  return configureStore({
    reducer: {
      basket: basketReducer,
      wishlist: wishlistReducer,
      catalog: catalogReducer,
    },
    preloadedState,
  });
}

const sampleProduct = {
  id: 10,
  title: "Ultra SSD 1TB",
  brand: "VoltEdge",
  category: "electronics",
  description: "Fast solid state drive",
  image: "https://example.com/ssd.png",
  price: 99.99,
  originalPrice: 129.99,
  discountPercent: 23,
  hasPrime: true,
  stock: 8,
  badges: ["Best Seller"],
  rating: { rate: 4.6, count: 420 },
};

describe("StarRating", () => {
  it("renders accessible star label and rating count", () => {
    render(<StarRating rate={4.5} count={1200} showNumber />);
    expect(screen.getByLabelText("Rated 4.5 out of 5 stars")).toBeInTheDocument();
    expect(screen.getByText("4.5")).toBeInTheDocument();
    expect(screen.getByText("(1,200)")).toBeInTheDocument();
  });
});

describe("Product card", () => {
  it("adds product to basket and toggles wishlist state", () => {
    const store = createTestStore();
    render(
      <Provider store={store}>
        <MemoryRouter>
          <Product data={sampleProduct} />
        </MemoryRouter>
      </Provider>
    );

    expect(screen.getByText("Ultra SSD 1TB")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /add to cart/i }));
    expect(store.getState().basket.items).toHaveLength(1);

    const wishlistBtn = screen.getByRole("button", { name: /toggle wishlist/i });
    expect(wishlistBtn).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(wishlistBtn);
    expect(wishlistBtn).toHaveAttribute("aria-pressed", "true");
  });
});

describe("CartDrawer", () => {
  it("renders cart items and closes on Escape key", () => {
    const store = createTestStore();
    store.dispatch(addToBasket({ ...sampleProduct, quantity: 1 }));
    store.dispatch(setCartDrawerOpen(true));

    render(
      <Provider store={store}>
        <MemoryRouter>
          <CartDrawer />
        </MemoryRouter>
      </Provider>
    );

    expect(screen.getByRole("dialog", { name: /shopping cart drawer/i })).toBeInTheDocument();
    expect(screen.getByText("Ultra SSD 1TB")).toBeInTheDocument();
    expect(screen.getByText(/unlocked FREE Express Shipping/i)).toBeInTheDocument();

    fireEvent.keyDown(document, { key: "Escape" });
    expect(store.getState().catalog.cartDrawerOpen).toBe(false);
  });
});

describe("ErrorBoundary", () => {
  it("catches render errors and displays fallback UI", () => {
    const spy = jest.spyOn(console, "error").mockImplementation(() => {});
    const Boom = () => {
      throw new Error("Simulated crash");
    };

    render(
      <ErrorBoundary>
        <Boom />
      </ErrorBoundary>
    );

    expect(screen.getByText("Something went wrong")).toBeInTheDocument();
    expect(screen.getByText("Simulated crash")).toBeInTheDocument();
    spy.mockRestore();
  });
});
