# Desktop redesign and rendering corrections

Based on Mr-Martin-Vercel-Clean-3D.zip. Product and contact redesigns use the existing type family, product palettes, routes and assets. Product desktop changes apply at 820 CSS pixels and above; contact desktop changes use the previous 801px breakpoint. The welcome banner is removed at every viewport, and the 3D and navigation fixes also apply on mobile.

- Shared 3D stage renders card-owned canvases once the homepage transition docks, eliminating competing floating overlays. Side-model brightness dimming removed. The card rail uses real client rectangles for centering, and hidden floating models cannot intercept clicks or tab focus.
- Desktop PDPs: unboxed product display, 2x2 pack buttons, live price, purchase button, product-details and ingredients accordions. Selecting a pack reuses the WebGL renderer and loads exactly 1, 3, 6 or 12 clones. Multi-pack previews use non-overlapping rows. Static fallback remains if WebGL is unavailable. Product pages distinguish known out-of-stock variants from connection errors and unmapped variants. Retry does not create a cart. No prices or availability were invented.
- Desktop wholesale section sizes to content with a normal-scroll fallback on short viewports or if content exceeds the viewport; heading and form no longer rely on centering an oversized flex column inside a clipped viewport.
- Desktop contact page: navy information panel, cream form panel, same font (no decorative arrow or mixed italic styling); existing form submission, validation, consent and mobile layout retained.
- Corrected swapped salted/unsalted labels for the green 450g and blue 106g Jumbo models using the Shopify screenshot and package reference; internal keys and variant IDs unchanged. Confirm exact packaging and ingredient statements with the manufacturer.

## Verification
23 Node tests passed (including four new pack arrangement tests); all TS/TSX source files passed a syntax-transpilation check, edited CSS parsed successfully. No full Vite build or integrated browser/GPU test was possible because npm registry DNS access is blocked in this environment. Live Shopify prices, checkout and form delivery remain unverified. Reuse the Vercel environment variables already configured, then deploy a preview and check both desktop and mobile at browser zoom 100%. The source does not contain Shopify tokens or production credentials.

## Grab a Bag carousel follow-up

- Replaced the fixed 98% vertical handoff with actual card-slot geometry.
- Removed visible-rail recentering, the narrow viewport ownership gate, and delayed forced rounding.
- The homepage rail scrolls freely in either direction without mandatory snapping. Card models render within their own scrolling slots and floating models cannot intercept shopping controls during the drop.
- No changes to models, product pages, contact design, Shopify mappings or configuration.
- Added regression tests for vertical handoff at multiple viewport heights and continuous horizontal selection.

## Page-navigation image flash follow-up

- Root head links all route layout styles before first paint; removed redundant route-local style imports.
- The shared page wipe is hidden natively until intentionally started, even with CSS unavailable, and its artwork retains its aspect ratio.
- Product viewers reserve the final stage during ordinary 3D loading, showing a contained 2D fallback only for a model/WebGL failure or after 3.5 seconds without a frame. The ready canvas replaces it immediately.
- Added source regression checks; no live browser reproduction of the reported flash was available.
