import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import path from "path";

let privateMaps = false;
const configuredApis = new Set();

export default defineConfig({
  plugins: [
    vue(),
    {
      name: "private-map-policy",
      configResolved(config) {
        privateMaps = config.env.VITE_PRIVATE_MAP_SERVICES === "true";
        configuredApis.clear();
        for (const base of [config.env.VITE_API_URL, config.env.VITE_FASTAPI_URL]) {
          if (!base || /^\/(?!\/)/.test(base)) continue;
          const url = new URL(base);
          if ((url.protocol !== "https:" && !(url.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname))) ||
              url.username || url.password || url.search || url.hash) {
            throw new Error("Invalid RouteSurvey API origin");
          }
          configuredApis.add(url.origin);
        }
      },
      transformIndexHtml(html) {
        if (configuredApis.size) {
          html = html.replace("connect-src 'self'", "connect-src 'self' " + [...configuredApis].join(" "));
        }
        return privateMaps ? html.replace("https://router.project-osrm.org https://nominatim.openstreetmap.org https://overpass-api.de ", "") : html;
      },
    },
    {
      name: "legacy-editor-css",
      enforce: "pre",
      transform(css, id) {
        // Correct the packaged styles without changing the installed dependencies.
        if (id.endsWith("/tui-color-picker/dist/tui-color-picker.css")) {
          return css.replaceAll("*display: inline;", "");
        }
        if (id.endsWith("/tui-image-editor/dist/tui-image-editor.css")) {
          return css.replaceAll("backbround-color:", "background-color:");
        }
      },
    },
  ],
  build: {
    rollupOptions: {
      output: {
        onlyExplicitManualChunks: true,
        manualChunks(id) {
          if (!id.includes("/node_modules/")) return;
          if (id.includes("/leaflet/")) return "leaflet";
          if (/\/node_modules\/(?:@vue|vue|vue-router|pinia|vue-i18n|@intlify)\//.test(id)) return "vue-runtime";
          if (/\/(?:@primeuix|@primevue|primevue)\//.test(id)) return "prime";
          if (/\/(?:axios|bootstrap|@popperjs|viewerjs)\//.test(id)) return "browser-libs";
        },
      },
    },
  },
  preview: {
    proxy: process.env.RS_TEST_PERMIT_PORT && /^\d{1,5}$/.test(process.env.RS_TEST_PERMIT_PORT)
      ? { "/api/v1/": "http://127.0.0.1:" + process.env.RS_TEST_PERMIT_PORT }
      : {},
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  optimizeDeps: {
    include: ['fabric'],
  },
  server: {
    proxy: {
      "/Uploads": {
        target: "http://localhost:5126",
        changeOrigin: true,
        secure: false,
      },
      "/api": {
        target: "http://localhost:3001",
        changeOrigin: true,
        secure: false,
      },
      "/Users": {
        target: "http://localhost:3001",
        changeOrigin: true,
        secure: false,
      },
      "/Token": {
        target: "http://localhost:3001",
        changeOrigin: true,
        secure: false,
      },
      "/Templates": {
        target: "http://localhost:3001",
        changeOrigin: true,
        secure: false,
      },
      "/ReportGenerations": {
        target: "http://localhost:3001",
        changeOrigin: true,
        secure: false,
      },
      "/Reporting": {
        target: "http://localhost:3001",
        changeOrigin: true,
        secure: false,
      },
      "/Stats": {
        target: "http://localhost:3001",
        changeOrigin: true,
        secure: false,
      },
      "/Routes": {
        target: "http://localhost:3001",
        changeOrigin: true,
        secure: false,
      },
      "/PlannedRoutes": {
        target: "http://localhost:3001",
        changeOrigin: true,
        secure: false,
      },
    },
  },
});
