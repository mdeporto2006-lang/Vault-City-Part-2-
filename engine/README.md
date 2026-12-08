# Vault City Store Engine

The shared commerce/data layer for Vault City storefront themes. Themes own their visual identity; this module owns the common product and bag behavior.

## DripVault compatibility

This engine is built against the actual DripVault API in `mdeporto2006-lang/DripVault-Resale-Website`:

- `GET /api/products` returns `{ products, content, shipping }`.
- Product records use `id`, `n`, `b`, `t`, `c`, `cond`, `p`, `img`, `sizes: [{ s, q }]`, and optional `was`, `r`, `sale`, `color`, `d`.
- Shipping uses `{ shipFlat, freeOver }`.
- `POST /api/checkout` accepts `{ items: ["productId|size"] }` and returns a Stripe Checkout URL.

## Import

From a template at `templates/NN-theme/index.html`, add a module script and import:

```js
import * as Store from "../../engine/storefront.js";

const { products, shipping, content, source } = await Store.loadStore({
  fallback: demoProducts
});

let bag = Store.readBag("vc-bag");
bag = Store.addToBag(bag, products[0], "M");
bag = Store.writeBag(bag, "vc-bag");

const visible = Store.sortProducts(
  Store.searchProducts(products, "nike hoodie"),
  "price-low"
);

const totals = Store.bagTotals(bag, products, shipping);
const checkoutUrl = await Store.startCheckout(bag);
location.href = checkoutUrl;
```

## Functions

- `normalizeProduct`, `normalizeCatalog`, `normalizeSize`
- `loadStore`, `normalizeShipping`
- `availableSizes`, `quantityForSize`
- `searchProducts`, `filterProducts`, `sortProducts`
- `bagKey`, `parseBagKey`, `readBag`, `writeBag`, `addToBag`, `cleanBag`, `bagDetails`
- `shippingFor`, `bagTotals`, `startCheckout`

## Safety and production notes

The browser sends product IDs and selected sizes only. It never sends authoritative prices or stock counts. The server must validate current product, size, stock, quantity, and price before creating payment. DripVault currently has a real server-side checkout route, but its README describes checkout as not connected yet; do not assume payments are enabled until its Stripe environment configuration is verified.

The module is framework-free and has no dependency on a specific theme's CSS or markup. It does not change the original DripVault repo.
