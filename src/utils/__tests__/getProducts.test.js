import axios from "axios";
import {
  clearProductCache,
  getCatalogSource,
  getCategories,
  getProducts,
} from "../getProducts";

jest.mock("axios");

describe("getProducts", () => {
  beforeEach(() => {
    clearProductCache();
    jest.clearAllMocks();
  });

  it("falls back to local catalog when API fails and records fallback source", async () => {
    axios.get.mockRejectedValueOnce(new Error("Network error"));
    const items = await getProducts();
    expect(items.length).toBeGreaterThan(0);
    expect(items[0].enriched).toBe(true);
    expect(getCatalogSource()).toBe("fallback");
  });

  it("returns remote products and caches them when API succeeds", async () => {
    axios.get.mockResolvedValueOnce({
      data: [
        {
          id: 99,
          title: "Remote Item",
          price: 45,
          category: "electronics",
          rating: { rate: 4.2, count: 12 },
        },
      ],
    });
    const first = await getProducts();
    const second = await getProducts();
    expect(first).toHaveLength(1);
    expect(first[0].title).toBe("Remote Item");
    expect(second).toBe(first);
    expect(getCatalogSource()).toBe("api");
    expect(axios.get).toHaveBeenCalledTimes(1);
  });

  it("derives unique category list prefixed with all", () => {
    const cats = getCategories([
      { category: "electronics" },
      { category: "jewelery" },
      { category: "electronics" },
    ]);
    expect(cats).toEqual(["all", "electronics", "jewelery"]);
  });
});
