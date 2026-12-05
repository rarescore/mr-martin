# Cleanup report

## Changes

Removed 463 files from the working copy: historical attachments, screenshots, compiled Vercel output, nested build archive, Grok instructions/skills, unused auth/database/game/preview/PWA scaffolding, and legacy pouch models. The original upload remains unchanged.

Retained all active site routes and design-specific source files, current and alternate bag models, product and article imagery, video assets, and brand assets. The 218 retained design/asset files were compared byte-for-byte with the original. Distributor component, CSS, homepage navigation logic, video and poster are unchanged.

Replaced platform-specific root/router/build wiring with standard TanStack Start/Vite setup; replaced AGENTS.md with brand-specific project rules. Original package dependency versions and lock resolution retained intentionally: pruning requires a working npm registry and build verification. Removed database migration from the build command.

## Static validation

- Checked 79 local import references; no unresolved local imports found.
- Checked 81 literal public asset references; no newly missing assets.
- Pre-existing missing literal asset paths: none detected. Dynamic references were not exhaustively validated.
- Original product/section design files and retained media are unchanged.
- Package manifest and lockfile root dependency lists match.
- Browser/build/typecheck NOT run: npm registry DNS lookup failed (EAI_AGAIN), and offline lockfile pruning failed (ENOTCACHED). Install and test in an online development environment before further changes.

## Modified original files

- `.gitignore`
- `AGENTS.md`
- `package-lock.json`
- `package.json`
- `src/router.tsx`
- `src/routes/__root.tsx`
- `tsconfig.json`
- `vercel.json`
- `vite.config.ts`

## Not fixed

Homepage architecture and visual design are unchanged. Local cart and external store link are not a Shopify cart integration. Distributor form does not send data. Verify product facts, testimonials, legal copy and article claims before launch.
