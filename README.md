# Mr. Martin — Clean Foundation

This is the original development site's design and content, cleaned of historical workspace clutter. It is not the live storefront and is not a completed redesign.

## Local development

Use Node.js 22 LTS (22.12 or later) and npm. From this directory:

```sh
npm ci
npm run dev
```

Open http://localhost:8080/. The root route is the actual website. `npm run typecheck` checks TypeScript; `npm run build` builds the existing TanStack Start/Nitro Vercel target. `npm run lint` runs ESLint. Install dev dependencies for build and checks.

## Source map

- `src/martin/page.tsx`, `page.css`: homepage, transitions, product displays, video/reviews and shared styling.
- `src/martin/bags3d.ts`: product rendering.
- `src/martin/data.ts`: existing product and flavor data.
- `src/martin/product-page.tsx`, `shop-page.tsx`, `bundle-page.tsx`, `cart.ts`: existing shopping UI and browser cart.
- `src/site/trade.tsx`: protected Distributor section; its CSS is in `src/martin/page.css` and supporting navigation logic in `src/martin/page.tsx`.
- `src/site/`: articles, policies, supporting pages, footer.
- `src/routes/`: TanStack routes.
- `public/`: active bag models (including two alternate bag variants), photos, seed assets, article images, videos and brand artwork.

## Known limitations from the original

- Cart is browser-local and the external store link does not transfer cart contents. Shopify integration and current catalogue prices must be verified before launch.
- Distributor form validates input and displays a success message but does not send a network request. Preserve its appearance; wire real delivery before launch. Audit other forms too.
- Existing product copy, reviews, legal content and article claims are retained, not independently verified.
- This cleanup does not restructure the large homepage or redesign anything. Future refactoring should be isolated and visually regression-tested.
- Grok-specific embedded preview messaging, auth/database/PWA scaffolding and historical attachments were removed. Use a standard dev server. A host requiring proprietary preview adapters may need its own integration.
- Dependency installation and browser/build tests were not possible in the cleanup environment because npm registry DNS was unavailable. Run the commands above and test routes, WebGL, forms and mobile behavior before redesign or deployment.

The original dependency manifest and lock resolution remain in place for reproducibility; unused dependencies can be pruned after a verified clean install.

See `CLEANUP_REPORT.md` for the cleanup and static validation results.
