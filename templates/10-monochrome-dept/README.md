# MONOCHROME DEPT. — Theme 10

A brutalist editorial resale storefront built around restraint: warm gallery paper, hard black typography, grid-led product presentation, and a sharp acid-yellow signal.

## Included
- Responsive storefront for desktop, tablet, and mobile
- Product search, category filters, and price sorting
- Stock-aware add-to-bag behavior using size-level quantities
- Persistent shopping bag with localStorage
- Shipping estimate (free at $150; otherwise $8)
- Product feed fallback so the design previews without a backend
- Checkout handoff with HTTPS + Stripe Checkout host validation
- Reduced-motion support and accessible bag dialog controls

## DripVault-style product feed

The page requests `GET /api/products` and expects:

```json
{
  "products": [
    {
      "id": "item-123",
      "n": "Product name",
      "b": "Brand",
      "c": "Clothing",
      "p": 88,
      "cond": "Excellent",
      "img": "https://example.com/product.jpg",
      "sizes": [{ "s": "M", "q": 2 }]
    }
  ],
  "shipping": { "shipFlat": 8, "freeOver": 150 }
}
```

It also accepts common long-form aliases such as `name`, `brand`, `category`, `price`, `image`, and `condition`.

## Checkout contract

The bag posts `{ "items": ["productId|size", ...] }` to `POST /api/checkout`. The server should validate product IDs, selected sizes, quantities, current stock, and current prices against its database, then create a Stripe Checkout Session and return `{ "url": "https://checkout.stripe.com/..." }`.

Never trust client-submitted prices or inventory. The demo catalog is only a visual/interaction fallback; live stock, orders, and checkout require the real DripVault backend to be connected.


## Shared Vault City Store Engine

This theme imports `../../engine/storefront.js` for product normalization, API loading with demo fallback, search, category filtering, sorting, size-level inventory, persistent bag storage, shipping totals, and validated Stripe Checkout handoff. Live inventory and payments require compatible server-side `/api/products` and `/api/checkout` endpoints; the server must validate current IDs, sizes, stock, quantities, and prices.
