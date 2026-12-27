export const PROMO_CODES = {
  SAVE10: {
    code: "SAVE10",
    type: "percent",
    value: 10,
    minSubtotal: 0,
    label: "10% off your entire order",
  },
  WELCOME15: {
    code: "WELCOME15",
    type: "percent",
    value: 15,
    minSubtotal: 50,
    label: "15% off orders $50+",
  },
  PRIME20: {
    code: "PRIME20",
    type: "percent",
    value: 20,
    minSubtotal: 100,
    label: "20% off orders $100+",
  },
  FREESHIP: {
    code: "FREESHIP",
    type: "shipping",
    value: 0,
    minSubtotal: 0,
    label: "Free Express Shipping",
  },
};

export const FREE_SHIPPING_THRESHOLD = 35;

export const DELIVERY_LOCATIONS = [
  { label: "New York, NY", zip: "10001", country: "United States", daysOffset: 0 },
  { label: "San Francisco, CA", zip: "94105", country: "United States", daysOffset: 0 },
  { label: "Austin, TX", zip: "73301", country: "United States", daysOffset: 1 },
  { label: "Chicago, IL", zip: "60601", country: "United States", daysOffset: 1 },
  { label: "Seattle, WA", zip: "98101", country: "United States", daysOffset: 0 },
  { label: "Miami, FL", zip: "33101", country: "United States", daysOffset: 2 },
];

export function formatCurrency(amount) {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
}

export function formatCategory(category) {
  if (!category) return "General";
  return category
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function getDeliveryEstimate(hasPrime, daysOffset = 0, speed = "standard") {
  const baseDays = speed === "same-day" ? 0 : speed === "express" ? 1 : hasPrime ? 1 : 4;
  const totalDays = baseDays + (speed === "same-day" ? 0 : daysOffset);
  const date = new Date();
  date.setDate(date.getDate() + totalDays);

  if (totalDays === 0) return "Today by 9 PM";
  if (totalDays === 1) return "Tomorrow";

  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

// Deterministic hash so product metadata stays stable across re-renders
function hashId(id) {
  const n = Number(id) || String(id).split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  return Math.abs(Math.sin(n * 12.9898) * 43758.5453) % 1;
}

const BRAND_BY_CATEGORY = {
  electronics: ["ApexTech", "VoltEdge", "SonicCore", "LumenGear"],
  jewelery: ["Aurelia", "Lumière", "Solstice", "Velour Studio"],
  "men's clothing": ["NorthThread", "Ironwood", "Canvas & Co.", "Meridian"],
  "women's clothing": ["Vela Wear", "Soraia", "Atelier Mae", "Drift"],
};

export function enrichProduct(raw) {
  if (!raw || raw.enriched) return raw;
  const h = hashId(raw.id);
  const numericId = Number(raw.id) || 1;
  const price = Number(raw.price) || 19.99;

  const isDeal = h > 0.35;
  const discountPercent = isDeal ? Math.round(12 + (h * 34)) : 0;
  const originalPrice = isDeal
    ? Number((price / (1 - discountPercent / 100)).toFixed(2))
    : price;

  const brands = BRAND_BY_CATEGORY[raw.category] || ["PrimePick", "Nova"];
  const brand = raw.brand || brands[numericId % brands.length];

  const stock = raw.stock ?? Math.max(2, Math.floor(4 + h * 42));
  const claimedPercent = isDeal ? Math.min(94, Math.max(28, Math.round(30 + h * 65))) : 0;
  const hasPrime = raw.hasPrime ?? h > 0.22;

  const badges = [];
  if (raw.rating?.rate >= 4.5) badges.push("Best Seller");
  else if (isDeal && discountPercent >= 28) badges.push("Limited Deal");
  else if (h > 0.65) badges.push("Amazon's Choice");

  const highlights = raw.highlights || [
    `Crafted by ${brand} with quality-tested materials built for daily reliability`,
    hasPrime
      ? "Eligible for FREE Next-Day Prime delivery & 30-day hassle-free returns"
      : "Backed by our 30-day satisfaction guarantee and secure packaging",
    `Category leader in ${formatCategory(raw.category)} with ${
      raw.rating?.count || 120
    }+ verified ratings`,
    "Ships directly from Amazon fulfillment centers with real-time tracking",
  ];

  return {
    ...raw,
    id: raw.id,
    price,
    originalPrice,
    discountPercent,
    isDeal,
    hasPrime,
    brand,
    stock,
    claimedPercent,
    badges,
    highlights,
    rating: {
      rate: Number(raw.rating?.rate ?? (3.8 + h * 1.1).toFixed(1)),
      count: Number(raw.rating?.count ?? Math.floor(80 + h * 450)),
    },
    enriched: true,
  };
}

export function getSeedReviews(product) {
  const names = [
    "Aarav Sharma",
    "Maya Lin",
    "Daniel Brooks",
    "Priya Nair",
    "Lucas Meyer",
  ];
  const titles = [
    "Exceeded every expectation!",
    "Great value for the price",
    "Solid build quality and super fast shipping",
    "Exactly as described — would buy again",
  ];
  const comments = [
    `I picked up the ${product?.title?.slice(0, 32) || "item"} last week and the quality immediately stood out. Packaging was spotless and delivery arrived earlier than estimated.`,
    "Been using this daily for about two weeks now. Zero complaints so far, performs just as well as brands costing twice as much.",
    "Super happy with this purchase! Easy to get started, looks great in person, and customer support was quick when I had a sizing question.",
    "Honestly impressed. It arrived in one day with Prime and feels noticeably sturdier than alternatives I checked.",
  ];

  const seed = Number(product?.id) || 1;
  return [0, 1, 2].map((idx) => ({
    id: `seed-${seed}-${idx}`,
    author: names[(seed + idx) % names.length],
    rating: idx === 2 ? 4 : 5,
    title: titles[(seed + idx) % titles.length],
    comment: comments[(seed + idx) % comments.length],
    date: new Date(Date.now() - (idx * 6 + 3) * 86400000).toLocaleDateString(
      "en-US",
      { month: "long", day: "numeric", year: "numeric" }
    ),
    verified: true,
    helpful: 4 + ((seed * 3 + idx * 7) % 28),
  }));
}
