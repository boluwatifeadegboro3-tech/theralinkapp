import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import { VitePWA } from "vite-plugin-pwa";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [
    react(),
    mode === "development" && componentTagger(),
    VitePWA({
      registerType: "autoUpdate",
      injectRegister: null,
      devOptions: { enabled: false },
      includeAssets: ["favicon.ico", "placeholder.svg", "apple-touch-icon.png"],
      manifest: {
        name: "Theralink",
        short_name: "Theralink",
        description: "A quieter place for the work between therapy sessions.",
        theme_color: "#1e3a2f",
        background_color: "#f7f4ef",
        display: "standalone",
        display_override: ["standalone", "minimal-ui"],
        orientation: "portrait",
        scope: "/",
        start_url: "/?source=pwa",
        icons: [
          { src: "/apple-touch-icon.png", sizes: "180x180", type: "image/png", purpose: "any" },
          { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any maskable" }
        ]
      },
      workbox: {
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        globPatterns: ["**/*.{js,css,html,ico,png,svg,woff,woff2}"],
        // og-image.png is only ever fetched by external link-preview
        // crawlers (og:image/twitter:image), never by the running app —
        // and theralink-logo-plain.png is only fetched by email clients
        // rendering send-daily-reminder's HTML (absolute URL, outside the
        // app entirely). Precaching either just makes every visitor's
        // service worker install ~2.6MB of images they will never load.
        globIgnores: ["og-image.png", "theralink-logo-plain.png"],
        importScripts: ["/sw-push.js"],
        // Let open sessions keep the worker and assets they started with.
        // The waiting update becomes active after the last old tab closes.
        skipWaiting: false,
        clientsClaim: false,
        navigateFallback: "/index.html",
        navigateFallbackAllowlist: [/^\/(?!api\/).*/],
        navigateFallbackDenylist: [/^\/~oauth/, /^\/\.well-known\//, /\.txt$/, /\.xml$/],
        runtimeCaching: [
          {
            urlPattern: ({ request }) => request.mode === 'navigate',
            handler: 'NetworkFirst',
            options: {
              cacheName: 'pages-cache',
              networkTimeoutSeconds: 3,
              expiration: {
                maxEntries: 20,
                maxAgeSeconds: 60 * 60 * 24, // 1 day
              },
            },
          },
          {
            // Long-cache hashed assets (Vite emits content-hashed filenames)
            urlPattern: /\/assets\/.*\.(?:js|css|woff2?|png|jpe?g|webp|svg|gif|ico)$/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'static-assets-cache',
              expiration: {
                maxEntries: 200,
                maxAgeSeconds: 60 * 60 * 24 * 365, // 1 year
              },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: "CacheFirst",
            options: {
              cacheName: "google-fonts-cache",
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365 // 1 year
              },
              cacheableResponse: {
                statuses: [0, 200]
              }
            }
          },
          {
            urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
            handler: "CacheFirst",
            options: {
              cacheName: "gstatic-fonts-cache",
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365 // 1 year
              },
              cacheableResponse: {
                statuses: [0, 200]
              }
            }
          }
        ]
      }
    })
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    cssCodeSplit: true,
    modulePreload: {
      // Vite's default modulePreload injects a <link rel="modulepreload">
      // for every vendor chunk it can reach from the entry, regardless of
      // whether the code path that actually needs it is behind a
      // React.lazy() boundary — so despite AppShell (and everything it
      // pulls in: Supabase, Framer Motion, Radix Tooltip/Dialog, all of
      // lucide-react) being genuinely lazy-loaded, every one of those
      // chunks was still being force-fetched on first paint of every page,
      // including the logged-out landing page. Only vendor-react and
      // vendor-router are needed to get the route tree rendering at all;
      // everything else loads on demand, the moment the lazy chunk that
      // actually uses it is requested — same behavior, just no longer
      // speculative on pages that don't need it yet.
      resolveDependencies: (_filename, deps) =>
        deps.filter((dep) => dep.includes('vendor-react') || dep.includes('vendor-router')),
    },
    rollupOptions: {
      output: {
        // Manual chunking for better code splitting - reduces initial bundle size
        manualChunks: {
          // Core React only — keep this chunk minimal for landing
          'vendor-react': ['react', 'react-dom'],
          // Router isolated so it can be cached separately
          'vendor-router': ['react-router-dom'],
          // Heavy app-shell-only deps (NOT loaded on landing)
          'vendor-app-shell': ['next-themes', 'sonner', '@tanstack/react-query'],
          // App-shell-only Radix primitives (Tooltip + Dialog used by Sonner/Toast/AppShell)
          'vendor-radix-shell': [
            '@radix-ui/react-tooltip',
            '@radix-ui/react-dialog',
          ],
          // Heavier Radix primitives used in deep app pages only
          'vendor-radix': [
            '@radix-ui/react-accordion',
            '@radix-ui/react-dropdown-menu',
            '@radix-ui/react-popover',
            '@radix-ui/react-select',
            '@radix-ui/react-tabs',
          ],
          // Lucide icons isolated so they cache independently of feature code
          'vendor-icons': ['lucide-react'],
          'vendor-motion': ['framer-motion'],
          // Supabase
          'vendor-supabase': ['@supabase/supabase-js'],
          // i18n bundle
          'vendor-i18n': ['i18next', 'react-i18next', 'i18next-browser-languagedetector'],
          // Date utilities
          'vendor-date': ['date-fns'],
          // Form handling
          'vendor-forms': ['react-hook-form', '@hookform/resolvers', 'zod'],
          // recharts and jspdf/html2canvas are deliberately NOT manually
          // chunked. Verified (via a diagnostic build with manualChunks
          // disabled entirely) that Rollup's automatic chunking already
          // splits each into its own chunk, reachable only from the pages
          // that actually import it. Putting them in manualChunks instead
          // made Vite's modulePreload polyfill treat them as always-needed
          // vendor dependencies: every route ended up with a forced static
          // import of the whole chunk, and index.html modulepreloaded it
          // unconditionally — the exact "everyone downloads 618KB of PDF
          // code on every page load" problem manual chunking was meant to
          // avoid, just for a different reason.
        },
      },
    },
    // Reduce chunk size warnings threshold
    chunkSizeWarningLimit: 700,
  },
}));
