import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import { useEffect } from "react";
import { PageWipe } from "@/components/page-wipe";
import { ConsentBanner } from "@/site/consent";
import { NotFoundPage } from "@/site/not-found";
import { CartProvider } from "@/martin/cart-ui";
import { CatalogProvider } from "@/martin/catalog";
import { TrackProvider } from "@/martin/track-ui";
import appCss from "../styles.css?url";
import martinCss from "../martin/page.css?url";
import siteCss from "../site/site.css?url";
import aboutCss from "../about/page.css?url";
import wipeCss from "../components/page-wipe.css?url";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { name: "theme-color", content: "#1A2147" },
      { name: "google-site-verification", content: "Gd9DuI_SUi2bBkjdKQpSb4TR6ctwX_T2rli2aA-qWh8" },
    ],
    links: [
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "stylesheet", href: appCss },
      { rel: "stylesheet", href: martinCss },
      { rel: "stylesheet", href: siteCss },
      { rel: "stylesheet", href: aboutCss },
      { rel: "stylesheet", href: wipeCss },
    ],
  }),
  notFoundComponent: NotFoundPage,
  component: function Root() {
    useEffect(() => {
      if ("serviceWorker" in navigator) {
        // Retire only the legacy model worker, not unrelated site workers.
        navigator.serviceWorker.getRegistrations().then(registrations => {
          for (const registration of registrations) {
            if ([registration.active, registration.waiting, registration.installing].some(worker => worker && new URL(worker.scriptURL).pathname === "/models/cache-sw.js")) void registration.unregister();
          }
        }).catch(() => {});
        if ("caches" in window) void caches.delete("mm-bags-v1").catch(() => {});
      }
    }, []);
    return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              'try{var seen=localStorage.getItem("mm-entered")==="1"||sessionStorage.getItem("mm-entered")==="1";if(seen){localStorage.setItem("mm-entered","1");document.documentElement.classList.add("mm-seen")}}catch(e){}',
          }}
        />
        <HeadContent />
      </head>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
          <CatalogProvider>
            <CartProvider>
              <TrackProvider>
                <PageWipe />
                <div id="app-shell">
                  <Outlet />
                </div>
                <ConsentBanner />
              </TrackProvider>
            </CartProvider>
          </CatalogProvider>
        <Scripts />
      </body>
    </html>
    );
  },
});
