import {
  enrichProduct,
  formatCategory,
  formatCurrency,
  getDeliveryEstimate,
  getSeedReviews,
} from "../formatters";

describe("formatters", () => {
  it("formats currency values as USD", () => {
    expect(formatCurrency(19.5)).toBe("$19.50");
    expect(formatCurrency(1299.99)).toBe("$1,299.99");
    expect(formatCurrency("bad")).toBe("$0.00");
  });

  it("formats category labels to title case", () => {
    expect(formatCategory("men's clothing")).toBe("Men's Clothing");
    expect(formatCategory("electronics")).toBe("Electronics");
    expect(formatCategory("")).toBe("General");
  });

  it("computes delivery estimates for same-day, express, and standard", () => {
    expect(getDeliveryEstimate(true, 0, "same-day")).toBe("Today by 9 PM");
    expect(getDeliveryEstimate(true, 0, "express")).toBe("Tomorrow");
    expect(getDeliveryEstimate(false, 1, "standard")).toMatch(/[A-Z][a-z]{2}/);
  });

  it("enriches products deterministically without duplicating enrichment", () => {
    const raw = {
      id: 7,
      title: "Sample Ring",
      price: 50,
      category: "jewelery",
      rating: { rate: 4.6, count: 220 },
    };
    const once = enrichProduct(raw);
    const twice = enrichProduct(once);
    expect(once.enriched).toBe(true);
    expect(once.brand).toBeTruthy();
    expect(once.highlights.length).toBeGreaterThanOrEqual(3);
    expect(once.badges).toContain("Best Seller");
    expect(twice).toBe(once);
  });

  it("generates three deterministic seed reviews", () => {
    const reviews = getSeedReviews({ id: 3, title: "Jacket" });
    expect(reviews).toHaveLength(3);
    expect(reviews[0].verified).toBe(true);
  });
});
