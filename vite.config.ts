import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { differences } from "./src/i18n/applyOver";
import { componentTagger } from "lovable-tagger";
import { VitePWA } from "vite-plugin-pwa";
import { mcpPlugin } from "@lovable.dev/mcp-js/stacks/supabase/vite";
import fs from "fs";
import type { Plugin } from "vite";
import { PUBLIC_SHARE_META, SITEMAP_ROUTES, renderRouteHtml, renderSitemap } from "./src/lib/shareMeta";
import { MERGED_READS } from "./src/lib/retired";
import { PUBLIC_GUIDES, PUBLIC_GUIDE_ROUTES, guideTextJson, renderGuideHtml } from "./src/lib/publicGuides";
import * as guideTitles from "./src/config/guideTitles";
import * as libraryLists from "./src/config/libraryLists";
import { LIBRARY_LAST_REVIEWED } from "./src/lib/guideSeo";
import { renderLandingHtml, LANDING_ROUTES } from "./src/lib/publicLandings";
import { PUBLIC_PAGE_ROUTES, renderPublicPageHtml } from "./src/lib/publicPages";

// Link-preview crawlers never run JavaScript, so give every public page its
// own HTML copy with that page's title, description and URL already in it.
function publicPageSharePreviews(): Plugin {
  let outDir = "dist";
  return {
    name: "theralink-public-share-previews",
    apply: "build",
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    writeBundle() {
      const html = fs.readFileSync(path.join(outDir, "index.html"), "utf8");
      for (const [route, meta] of Object.entries(PUBLIC_SHARE_META)) {
        const page = renderRouteHtml(html, route, meta);
        const slug = route.replace(/^\//, "");
        fs.mkdirSync(path.join(outDir, slug), { recursive: true });
        fs.writeFileSync(path.join(outDir, slug, "index.html"), page);
        fs.writeFileSync(path.join(outDir, `${slug}.html`), page);
      }
      // Landing pages with readable content and structured data.
      for (const route of LANDING_ROUTES) {
        const page = renderLandingHtml(html, route);
        const slug = route.replace(/^\//, "");
        fs.writeFileSync(path.join(outDir, slug, "index.html"), page);
        fs.writeFileSync(path.join(outDir, `${slug}.html`), page);
      }
      // The other public pages carry their own words too, so a crawler that
      // does not run the app reads the page instead of the loading screen.
      for (const route of PUBLIC_PAGE_ROUTES) {
        if (route === "/") continue;
        const page = renderPublicPageHtml(html, route);
        const slug = route.replace(/^\//, "");
        fs.mkdirSync(path.join(outDir, slug), { recursive: true });
        fs.writeFileSync(path.join(outDir, slug, "index.html"), page);
        fs.writeFileSync(path.join(outDir, `${slug}.html`), page);
      }
      // Public Library reads: full text baked in so search engines can read them.
      fs.mkdirSync(path.join(outDir, "library-text"), { recursive: true });
      for (const guide of PUBLIC_GUIDES) {
        fs.writeFileSync(path.join(outDir, "library-text", `${guide.id}.json`), guideTextJson(guide));
        const dir = path.join(outDir, "library", guide.id);
        const page = renderGuideHtml(html, guide);
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(path.join(dir, "index.html"), page);
        fs.writeFileSync(path.join(outDir, "library", `${guide.id}.html`), page);
      }
      // A read that was merged keeps its old address, showing the read it joined (and naming that one as the original).
      for (const [old, id] of Object.entries(MERGED_READS)) {
        const guide = PUBLIC_GUIDES.find((g) => g.id === id);
        if (!guide) throw new Error(`Merged read ${old} points at a read that does not exist: ${id}`);
        const page = renderGuideHtml(html, guide);
        fs.mkdirSync(path.join(outDir, "library", old), { recursive: true });
        fs.writeFileSync(path.join(outDir, "library", old, "index.html"), page);
        fs.writeFileSync(path.join(outDir, "library", `${old}.html`), page);
      }
      // Last, because every page above starts from the plain index.html.
      fs.writeFileSync(path.join(outDir, "index.html"), renderPublicPageHtml(html, "/"));
      fs.writeFileSync(path.join(outDir, "sitemap.xml"), renderSitemap([...SITEMAP_ROUTES, ...PUBLIC_GUIDE_ROUTES], Object.fromEntries(PUBLIC_GUIDES.map((g) => [`/library/${g.id}`, g.updated ?? LIBRARY_LAST_REVIEWED]))));
    },
  };
}

// Whatever the opened address needs is requested beside the app code instead of
// after it. The same HTML answers every address, so the choice is made in the
// page: other screens never download files they do not show.
const FIRST_FILES: Record<string, { page: string; photo?: string; phonePhoto?: string }> = {
  "/": { page: "Landing", photo: "landing-hero-forest.webp", phonePhoto: "landing-hero-forest-phone.webp" },
  "/auth": { page: "Auth", photo: "auth-misty-river.webp" },
  "/get-help": { page: "GetHelp" },
  "/emergency-calm": { page: "EmergencyCalm" },
  "/mental-health": { page: "MentalHealthHub", photo: "auth-misty-river.webp" },
  "/mental-health-app": { page: "MentalHealthApp", photo: "landing-hero-forest.webp", phonePhoto: "landing-hero-forest-phone.webp" },
  "/library": { page: "Library" },
};

function firstFilesPreload(): Plugin {
  return {
    name: "theralink-first-files-preload",
    apply: "build",
    transformIndexHtml: {
      order: "post",
      handler(html, ctx) {
        const files = Object.values(ctx.bundle ?? {});
        const photo = (name?: string) => {
          if (!name) return "";
          const file = files.find((f) => f.type === "asset" && f.names.includes(name));
          if (!file) throw new Error(`first photo not found in the build: ${name}`);
          return `/${file.fileName}`;
        };
        const withImports = (start: string, seen = new Set<string>()) => {
          const chunk = ctx.bundle?.[start];
          if (seen.has(start) || chunk?.type !== "chunk") return seen;
          seen.add(start);
          chunk.imports.forEach((name) => withImports(name, seen));
          return seen;
        };
        const script = (source: string) => {
          const file = files.find((f) => f.type === "chunk" && f.moduleIds.some((id) => id.endsWith(source)));
          if (!file) throw new Error(`first screen not found in the build: ${source}`);
          return file.fileName;
        };
        const entry = files.find((f) => f.type === "chunk" && f.isEntry);
        const already = entry ? withImports(entry.fileName) : new Set<string>();
        const scripts = (source: string) => [...withImports(script(source))].filter((f) => !already.has(f)).map((f) => `/${f}`);
        const pages = Object.fromEntries(Object.entries(FIRST_FILES).map(([route, { page, photo: wide, phonePhoto }]) =>
          [route, { s: scripts(`/src/pages/${page}.tsx`), w: photo(wide), n: photo(phonePhoto ?? wide) }]));
        const others = { s: scripts("/src/i18n/english/otherScreens.ts"), w: "", n: "" };
        const code = `(function(){var a=${JSON.stringify(pages)},f=a[location.pathname.replace(/^\\/library\\/.+/,"/library").replace(/(.)\\/$/,"$1")]||${JSON.stringify(others)},add=function(r,h){var l=document.createElement("link");l.rel=r;l.href=h;if(r==="preload")l.as="image";else l.crossOrigin="";document.head.appendChild(l)};f.s.forEach(function(h){add("modulepreload",h)});var p=matchMedia("(max-aspect-ratio: 13/20)").matches?f.n:f.w;if(p)add("preload",p)})()`;
        // After the charset and viewport lines, never before them: browsers look
        // for the charset in the first 1,024 bytes, and simple site checkers that
        // read only the start of a page reported it as not made for phones.
        const viewport = /<meta name="viewport"[^>]*>/.exec(html);
        if (!viewport) throw new Error("index.html has no viewport line");
        const end = viewport.index + viewport[0].length;
        return `${html.slice(0, end)}\n    <script>${code}</script>${html.slice(end)}`;
      },
    },
  };
}

// Each build gets its own id, baked into the app and written to /version.json.
// Open tabs compare the two, so a new release is picked up without anyone
// clearing their browser history, even where no service worker runs.
const BUILD_ID = process.env.BUILD_ID || String(Date.now());
function buildVersionFile(): Plugin {
  return {
    name: "theralink-build-version",
    apply: "build",
    generateBundle() {
      this.emitFile({ type: "asset", fileName: "version.json", source: JSON.stringify({ id: BUILD_ID }) });
    },
  };
}

// US English repeats almost all of English, so the published file holds only the
// texts that differ. src/i18n/index.ts lays them over English.
function usEnglishDifferences(): Plugin {
  const folder = (code: string) => path.resolve(__dirname, "src/i18n/locales", code);
  const read = (file: string) => (fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : {});
  return {
    name: "theralink-us-english-differences",
    apply: "build",
    enforce: "pre",
    load(id) {
      if (!id.split("?")[0].endsWith("src/i18n/resources/en-US.ts")) return null;
      const out: Record<string, unknown> = {};
      for (const file of fs.readdirSync(folder("en-US"))) {
        this.addWatchFile(path.join(folder("en-US"), file));
        const changed = differences(read(path.join(folder("en"), file)), read(path.join(folder("en-US"), file)));
        if (changed !== undefined) out[file.replace(/\.json$/, "")] = changed;
      }
      return `export default ${JSON.stringify(out)};`;
    },
  };
}

// Lists worked out from the guides are published finished, so a page that only
// names guides does not download the full text of every one.
function finishedLists(): Plugin {
  const lists: [string, Record<string, unknown>][] = [
    ["src/config/guideTitles.ts", { ...guideTitles }],
    ["src/config/libraryLists.ts", { ...libraryLists }],
  ];
  return {
    name: "theralink-finished-lists",
    apply: "build",
    enforce: "pre",
    load(id) {
      const found = lists.find(([file]) => id.split("?")[0].endsWith(file));
      if (!found) return null;
      return Object.entries(found[1]).map(([name, value]) => `export const ${name} = ${JSON.stringify(value)};`).join("\n");
    },
  };
}

const ON_DEMAND_LOCALES = fs
  .readdirSync(path.resolve(__dirname, "src/i18n/resources"))
  .map((file) => file.replace(/\.ts$/, ""))
  .filter((code) => code !== "en");

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  define: { __BUILD_ID__: JSON.stringify(BUILD_ID) },
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [
    react(),
    mode === "development" && componentTagger(),
    mcpPlugin(),
    usEnglishDifferences(),
    finishedLists(),
    firstFilesPreload(),
    publicPageSharePreviews(),
    buildVersionFile(),
    VitePWA({
      // "autoUpdate" + injectRegister: null makes vite-plugin-pwa silently
      // force skipWaiting/clientsClaim to true internally (see its own
      // source), overriding the explicit false values below — the new
      // service worker then claims every open tab in the background with
      // no reload and usually no onNeedRefresh event, so an already-open
      // tab keeps running the old JS bundle indefinitely until the user
      // opens a fresh tab (e.g. incognito) with no prior controller. With
      // "prompt", the real false values below actually take effect: the
      // new worker waits, and main.tsx's existing onNeedRefresh toast
      // (with its "Refresh" action calling updateSW(true)) fires as
      // designed — the correct fix here is config, not code.
      registerType: "autoUpdate",
      injectRegister: null,
      devOptions: { enabled: false },
      includeAssets: ["favicon.ico", "placeholder.svg", "apple-touch-icon.png", "icon-192.png", "icon-maskable-512.png"],
      manifest: {
        name: "Theralink",
        short_name: "Theralink",
        description: "A quieter place for the work between therapy sessions. For therapists in private practice and the people they support.",
        theme_color: "#f7f4ef",
        background_color: "#f7f4ef",
        display: "standalone",
        display_override: ["standalone", "minimal-ui"],
        orientation: "portrait",
        scope: "/",
        start_url: "/?source=pwa",
        icons: [
          { src: "/apple-touch-icon.png", sizes: "180x180", type: "image/png", purpose: "any" },
          { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
          { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
          { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
          { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" }
        ]
      },
      workbox: {
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        globPatterns: ["**/*.{js,css,ico,png,svg,woff,woff2}", "index.html"],
        // index.html is stored only as the no-internet fallback below. This
        // stops it answering "/" itself, so online visits still ask the server first.
        directoryIndex: null,
        // The share images are only ever fetched by external link-preview
        // crawlers (og:image/twitter:image), never by the running app —
        // and theralink-logo-plain.png is only fetched by email clients
        // rendering send-daily-reminder's HTML (absolute URL, outside the
        // app entirely). Precaching either just makes every visitor's
        // service worker install ~2.6MB of images they will never load.
        //
        // Languages other than English load on demand (src/i18n/index.ts) and
        // are cached by "static-assets-cache" the first time they are used.
        // The list is read from the folder, so a newly added language can
        // never quietly join what every visitor downloads. Staff screens and
        // the PDF/spreadsheet helpers are left out for the same reason.
        globIgnores: [
          "og-image.png",
          "share-card.jpg",
          "theralink-logo-plain.png",
          ...ON_DEMAND_LOCALES.map((code) => `assets/${code}-*.js`),
          "assets/{Admin,Founder,Moderator,Enterprise,EnterpriseSetup}-*.js",
          "assets/{jspdf,html2canvas,index.es}*.js",
        ],
        importScripts: ["/sw-push.js"],
        // Let open sessions keep the worker and assets they started with.
        // The waiting update becomes active after the last old tab closes.
        skipWaiting: true,
        clientsClaim: true,
        // The page itself is never served from the install-time copy: every
        // visit asks the server first (NetworkFirst below), so a publish is
        // picked up on the next visit instead of days later.
        navigateFallback: null,
        runtimeCaching: [
          {
            // A stale-page recovery must never fall back to the same old
            // HTML after the normal three-second mobile network timeout.
            urlPattern: ({ request, url }) => request.mode === 'navigate' && url.searchParams.has('__tl_reload'),
            handler: 'NetworkOnly',
          },
          {
            urlPattern: ({ request }) => request.mode === 'navigate',
            handler: 'NetworkFirst',
            options: {
              cacheName: 'pages-cache',
              networkTimeoutSeconds: 3,
              // No internet and this page was never opened before: still open the
              // app, so the crisis plan and calming tools are there.
              precacheFallback: { fallbackURL: '/index.html' },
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
    // Android in-app browsers can still run Chrome 90. Vite's default
    // baseline (Chrome 111+) leaves newer syntax that they cannot parse.
    target: ["chrome90", "edge90", "firefox90", "safari14"],
    cssCodeSplit: true,
    // NOTE: manual chunking and the modulePreload dependency filter were
    // removed deliberately. Splitting react / react-dom / react-router-dom
    // into hand-written vendor chunks produced a circular chunk
    // (vendor-router -> vendor-app-shell -> vendor-router) and an empty
    // vendor-react chunk, so React's exports were still undefined when the
    // router and theme providers evaluated: "Cannot read properties of
    // undefined (reading 'createContext')" fired before React could mount,
    // leaving every visitor stuck on the boot loader forever. Rollup's own
    // chunking already splits the heavy route-level dependencies correctly
    // and, crucially, always orders shared runtime before its consumers.
    chunkSizeWarningLimit: 900,
  },
}));
