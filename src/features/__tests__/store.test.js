import basketReducer, {
  addToBasket,
  applyPromo,
  clearBasket,
  decrementQty,
  incrementQty,
  moveSavedToBasket,
  moveToSaved,
  selectDiscount,
  selectItemCount,
  selectShipping,
  selectSubtotal,
  selectTax,
  selectTotal,
} from "../basket/basketSlice";
import wishlistReducer, {
  clearWishlist,
  toggleWishlist,
} from "../wishlist/wishlistSlice";
import ordersReducer, {
  advanceOrderStatus,
  placeOrder,
} from "../orders/ordersSlice";
import catalogReducer, {
  resetFilters,
  setMaxPrice,
  setMinRating,
  setPrimeOnly,
  setSelectedCategory,
  toggleCompare,
  toggleDarkMode,
} from "../catalog/catalogSlice";

const sampleProduct = {
  id: 1,
  title: "Test Backpack",
  price: 60,
  category: "men's clothing",
  image: "https://example.com/bag.png",
  rating: { rate: 4.5, count: 100 },
};

const sampleProduct2 = {
  id: 2,
  title: "Test SSD",
  price: 100,
  category: "electronics",
  image: "https://example.com/ssd.png",
  rating: { rate: 4.8, count: 200 },
};

describe("basketSlice", () => {
  it("adds items and merges duplicate quantities", () => {
    let state = basketReducer(undefined, addToBasket({ ...sampleProduct, quantity: 1 }));
    state = basketReducer(state, addToBasket({ ...sampleProduct, quantity: 2 }));
    expect(state.items).toHaveLength(1);
    expect(state.items[0].quantity).toBe(3);
  });

  it("increments, decrements, and removes when quantity reaches zero", () => {
    let state = basketReducer(undefined, addToBasket({ ...sampleProduct, quantity: 1 }));
    state = basketReducer(state, incrementQty({ id: 1 }));
    expect(state.items[0].quantity).toBe(2);
    state = basketReducer(state, decrementQty({ id: 1 }));
    state = basketReducer(state, decrementQty({ id: 1 }));
    expect(state.items).toHaveLength(0);
  });

  it("moves items to saved for later and back", () => {
    let state = basketReducer(undefined, addToBasket({ ...sampleProduct, quantity: 2 }));
    state = basketReducer(state, moveToSaved({ id: 1 }));
    expect(state.items).toHaveLength(0);
    expect(state.savedItems).toHaveLength(1);
    state = basketReducer(state, moveSavedToBasket({ id: 1 }));
    expect(state.items).toHaveLength(1);
    expect(state.savedItems).toHaveLength(0);
  });

  it("calculates subtotal, promo discount, shipping, tax, and total", () => {
    let state = basketReducer(undefined, addToBasket({ ...sampleProduct2, quantity: 1 }));
    state = basketReducer(state, applyPromo("PRIME20"));
    const root = { basket: state };
    expect(selectItemCount(root)).toBe(1);
    expect(selectSubtotal(root)).toBe(100);
    expect(selectDiscount(root)).toBe(20);
    expect(selectShipping(root)).toBe(0);
    expect(selectTax(root)).toBe(6.4);
    expect(selectTotal(root)).toBe(86.4);

    state = basketReducer(state, clearBasket());
    expect(state.items).toHaveLength(0);
    expect(state.promoCode).toBeNull();
  });
});

describe("wishlistSlice", () => {
  it("toggles and clears wishlist items", () => {
    let state = wishlistReducer(undefined, toggleWishlist(sampleProduct));
    expect(state.items).toHaveLength(1);
    state = wishlistReducer(state, toggleWishlist(sampleProduct));
    expect(state.items).toHaveLength(0);
    state = wishlistReducer(state, toggleWishlist(sampleProduct2));
    state = wishlistReducer(state, clearWishlist());
    expect(state.items).toHaveLength(0);
  });
});

describe("ordersSlice", () => {
  it("places an order and advances its tracking status", () => {
    let state = ordersReducer(
      undefined,
      placeOrder({
        items: [sampleProduct],
        total: 64.8,
        address: { fullName: "Rounak", street: "1 Main St", city: "NYC", zip: "10001" },
      })
    );
    expect(state.history).toHaveLength(1);
    const id = state.history[0].id;
    expect(state.history[0].status).toBe("Confirmed");
    state = ordersReducer(state, advanceOrderStatus({ id }));
    expect(state.history[0].status).toBe("Shipped");
    expect(state.history[0].statusStep).toBe(2);
  });
});

describe("catalogSlice", () => {
  it("manages filters, dark mode, and compare limit of 4", () => {
    let state = catalogReducer(undefined, toggleDarkMode());
    expect(state.darkMode).toBe(true);
    state = catalogReducer(state, setSelectedCategory("electronics"));
    state = catalogReducer(state, setPrimeOnly(true));
    state = catalogReducer(state, setMinRating(4));
    state = catalogReducer(state, setMaxPrice(200));
    state = catalogReducer(state, resetFilters());
    expect(state.selectedCategory).toBe("all");
    expect(state.primeOnly).toBe(false);
    expect(state.minRating).toBe(0);
    expect(state.maxPrice).toBe(1000);

    for (let i = 1; i <= 5; i++) {
      state = catalogReducer(state, toggleCompare({ id: i, title: `Item ${i}` }));
    }
    expect(state.compareList).toHaveLength(4);
  });
});
