# Amazon Clone — React

A modern, full-featured e-commerce storefront built with **React 18**, **Redux Toolkit**, **Tailwind CSS**, and **Firebase Authentication**. Powered by the [Fake Store API](https://fakestoreapi.com/products) with a resilient curated fallback catalog so the site stays fast and complete even offline.

## Key Features

- **Smart Header & Live Search**: Sticky navigation bar with department dropdown, live search autocomplete with thumbnails and ratings, interactive **Deliver to** city/ZIP selector, **Account & Lists** dropdown, animated cart badge, and slide-in category drawer.
- **Home Showcase**: Hero carousel with overlay CTAs, Amazon-style 4-up **Category Bento Cards**, **Lightning Flash Deals** with live countdown timer and stock claimed bars, trust/perks ribbon, filterable catalog tabs, and **Recently Viewed** strip.
- **Faceted Search & Deals Hub**: Dedicated `/search` page with category, Prime, max price, rating filters, sorting, and grid/list view toggle; dedicated `/deals` page with discount filters.
- **Product Details**: Breadcrumbs, interactive hover-zoom gallery, specs and highlights, dynamic delivery ETA, quantity selector, **Buy Now**, wishlist & compare toggles, **Verified Customer Reviews** with rating histogram and working review submission (persisted in `localStorage`), and related items.
- **Slide-Over Cart Drawer & Multi-Step Checkout**: Live free-shipping progress bar ($35 threshold), quantity steppers, **Save for Later**, promo codes, shipping address form, delivery speed options, payment selector (demo), and order confirmation receipt.
- **Wishlist, Compare & Order Tracking**: Save items to `/wishlist` (with Move All to Cart), compare up to 4 items side-by-side in `/compare` with Best Price & Top Rated badges, track orders in `/orders` with interactive status timeline simulation & invoice printing, and view account stats in `/account`.
- **Dark Mode**: Persistent Light / Dark theme toggle synced across the entire storefront.
- **Authentication**: Google Sign-In via Firebase plus a one-click **Demo Guest Account** for instant testing of checkout flows.

## Demo Promo Codes

| Code | Discount | Minimum Subtotal |
| --- | --- | --- |
| `SAVE10` | 10% off entire order | None |
| `WELCOME15` | 15% off | $50 |
| `PRIME20` | 20% off | $100 |
| `FREESHIP` | Free Express Shipping | None |

## Tech Stack

- **UI**: React 18, Tailwind CSS 3 (`darkMode: 'class'`), React Icons, React Toastify
- **State**: Redux Toolkit + `redux-persist` (`basket`, `wishlist`, `orders`, `user`, `catalog`)
- **Routing**: React Router v6
- **Auth & Data**: Firebase Auth, Axios, Fake Store API + local fallback catalog

## Project Architecture

```text
src/
├── app/                # Redux store + redux-persist setup
├── components/
│   ├── checkout/       # ShippingForm, OrderSummary, OrderConfirmation
│   ├── header/         # SearchBar, AccountMenu, CategoryDrawer, LocationModal
│   ├── product/        # ProductGallery, ReviewSection
│   └── __tests__/      # React Testing Library component specs
├── data/               # Curated offline fallback catalog
├── features/           # basket, wishlist, orders, catalog, user slices + tests
├── hooks/              # useCountdown, useDebounce, useModalBehavior
├── pages/              # Route views including Search, Deals, Checkout, Orders, 404
└── utils/              # API client, formatters, Firebase guard + unit tests
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines on local setup, Tailwind v3.0 compatibility, and submitting PRs.

## Continuous Integration

GitHub Actions (`.github/workflows/ci.yml`) runs `npm ci`, `npm test -- --watchAll=false`, and `CI=true npm run build` on every push and pull request to `main`.

## Getting Started

Copy `.env.example` to `.env` (optional — defaults work out of the box), then:

```bash
npm install
npm start
```

Optional environment variables in `.env`:
- `REACT_APP_API_URL` (defaults to `https://fakestoreapi.com/products`)
- `REACT_APP_FIREBASE_API_KEY`

### Scripts

- `npm start` — Run the dev server at `http://localhost:3000`
- `npm test` — Run Redux slice unit tests
- `npm run build` — Build an optimized production bundle
