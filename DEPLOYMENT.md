# Mr. Martin — Vercel deployment

This is the clean source project, not a compiled build. All 12 original GLB models, product imagery, reel assets, articles, and the storefront design are retained.

## Deploy
1. Extract the ZIP and push its contents (package.json at repository root) to a GitHub repository. In Vercel, import the repository as a new project, or update the existing project with this source. Do not upload the old .vercel directory.
2. Use Node.js 22.x. Install: `npm ci --include=dev --no-audit --no-fund`. Build: `npm run build`. Leave Output Directory unset; the TanStack Start/Nitro Vercel preset creates the deployment output. No database is required for this storefront.
3. Add the three Shopify environment variables below to the Vercel Production and Preview environments before building. Redeploy after editing VITE_ variables, which are bundled at build time.

## Shopify headless
- `VITE_SHOPIFY_DOMAIN`: actual Shopify `*.myshopify.com` domain (no protocol or path).
- `VITE_SHOPIFY_PUBLIC_TOKEN`: PUBLIC Storefront API access token from the Headless channel. Do not use an Admin API or private Storefront token.
- `VITE_SHOPIFY_VARIANTS`: JSON object using the exact keys in `shopify-variants.example.json` and actual `gid://shopify/ProductVariant/...` IDs. Replace every null; do not paste the example unchanged. Products/variants must be published to the Headless channel. Coming-soon products are excluded from the template. Original salted and unsalted stay at 5.25 oz. The blue SALTED and green UNSALTED jumbo bags keep the existing `*-bag-*` keys for 15.9 oz and add `*-5.25 oz-*` keys. Those new keys stay unavailable until their Shopify variant IDs are filled in.

The storefront gets prices and availability from Shopify and creates a Shopify-hosted checkout. Missing/unavailable mappings or stale prices block checkout rather than fabricating a sale. Confirm the entire purchase flow with your actual Shopify store before switching DNS. The ZIP contains no store credentials.

Contact, wholesale, newsletter and notify forms need the matching server-only `MM_*_WEBHOOK` and `MM_*_WEBHOOK_TOKEN` settings listed in `.env.example`. These are independent of Shopify checkout. A form must receive an explicit `{ "ok": true }` acknowledgment from the provider to show success.

## Validation
- `npm test`: local storefront, asset, integration and render-resolution tests.
- `npm run typecheck` and `npm run build`: run after dependencies install.
- For browser smoke tests: `npx playwright install`, start `npm run dev`, then `node tests/browser-smoke.mjs`. Test desktop and mobile, product rotation, flavor swiping, scroll transitions, pack changes, and checkout with live mappings.
- Build/browser validation was blocked in the preparation environment by unavailable npm registry access. No live Shopify checkout or GPU frame-rate benchmark was performed.

## 3D changes
Stable DPR-aware render buffers, no two-bag per-frame cap, reuse of a single growing WebGL backing buffer, viewport culling, mipmaps/anisotropic filtering, original GLB materials, immediate neighbor model loading, and time-based product rotation. Static product imagery is shown only while the model loads or WebGL is unavailable. The original embedded texture sizes are unchanged (typically 1024x1536; two models 1200x1800). High quality is targeted but cannot be guaranteed on every GPU or browser.

Latest corrections: check Grab a Bag horizontal scrolling at several vertical positions, then open Shop, Articles, About, Contact and a product page from Home with a cold browser cache. Verify that no temporary oversized image appears. Ordinary product loading now waits for the first 3D frame, with a contained still fallback on failure or after 3.5 seconds. These navigation/3D changes passed source regression tests but still require a live preview check.
