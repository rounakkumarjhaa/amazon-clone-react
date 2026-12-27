import axios from "axios";
import { FALLBACK_PRODUCTS } from "../data/fallbackProducts";
import { enrichProduct } from "./formatters";

let cachedProducts = null;
let cachedSource = "api"; // "api" | "fallback"
const DEFAULT_API = "https://fakestoreapi.com/products";

export function getCatalogSource() {
  return cachedSource;
}

export function clearProductCache() {
  cachedProducts = null;
  cachedSource = "api";
}

export async function getProducts(id) {
  const baseUrl = (process.env.REACT_APP_API_URL || DEFAULT_API).replace(/\/+$/, "");

  if (id) {
    if (cachedProducts) {
      const match = cachedProducts.find((p) => String(p.id) === String(id));
      if (match) return match;
    }

    try {
      const response = await axios.get(`${baseUrl}/${id}`, { timeout: 5000 });
      if (response.data && response.data.id) {
        return enrichProduct(response.data);
      }
    } catch {
      // Fallback to local catalog if remote API is unreachable
    }

    const fallback = FALLBACK_PRODUCTS.find((p) => String(p.id) === String(id));
    return fallback ? enrichProduct(fallback) : null;
  }

  if (cachedProducts && cachedProducts.length > 0) {
    return cachedProducts;
  }

  try {
    const response = await axios.get(baseUrl, { timeout: 5000 });
    if (Array.isArray(response.data) && response.data.length > 0) {
      cachedProducts = response.data.map(enrichProduct);
      cachedSource = "api";
      return cachedProducts;
    }
  } catch {
    // Fallback to local catalog so the storefront always renders richly
  }

  cachedProducts = FALLBACK_PRODUCTS.map(enrichProduct);
  cachedSource = "fallback";
  return cachedProducts;
}

export function getCategories(products) {
  const set = new Set(products.map((p) => p.category).filter(Boolean));
  return ["all", ...Array.from(set)];
}
