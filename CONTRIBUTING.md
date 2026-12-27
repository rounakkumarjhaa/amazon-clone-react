# Contributing to Amazon Clone — React

Thanks for contributing! Keep changes focused, readable, and verified with tests and a clean production build.

## Setup

1. Clone the repository and install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` if you want to customize the API endpoint or enable Firebase Google Sign-In.
3. Start the dev server:
   ```bash
   npm start
   ```

## Folder Overview

- `src/app/` — Redux Toolkit store configuration with `redux-persist`
- `src/features/` — Redux slices (`basket`, `wishlist`, `orders`, `catalog`, `user`)
- `src/components/` — Reusable UI components (`header/`, `checkout/`, `product/` submodules)
- `src/hooks/` — Shared React hooks (`useCountdown`, `useDebounce`, `useModalBehavior`)
- `src/pages/` — Route-level views (`Home`, `SearchResults`, `Deals`, `ProductDetails`, `Checkout`, `Wishlist`, `Compare`, `Orders`, `Account`, `NotFound`)
- `src/utils/` — API client, formatters, Firebase config, and scroll restoration
- `src/data/` — Offline fallback catalog

## Before Opening a Pull Request

- Keep commits small, cohesive, and prefixed (`feat:`, `fix:`, `refactor:`, `test:`, `docs:`, `ci:`, `chore:`).
- Ensure Tailwind classes remain compatible with **Tailwind CSS v3.0** (avoid v3.3+/v4 utilities such as `-950` or `backdrop-blur-xs`).
- Run tests and verify the production build:
  ```bash
  npm test -- --watchAll=false
  npm run build
  ```
