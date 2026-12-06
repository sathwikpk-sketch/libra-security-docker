import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const securityHeaders = {
  "Content-Security-Policy": [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    "script-src 'self'",
    "script-src-attr 'none'",
    "style-src 'self'",
    "style-src-attr 'none'",
    "font-src 'self' data:",
    "img-src 'self' data: blob:",
    "connect-src 'self' http://localhost:5001",
  ].join("; "),
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  "Cache-Control": "no-cache, no-store, must-revalidate, private",
  "Pragma": "no-cache",
  "Expires": "0",
  // Browsers ignore HSTS received over plain HTTP. Verify enforcement on HTTPS deployment.
  "Strict-Transport-Security": "max-age=15552000; includeSubDomains",
};

function removeServerBanner() {
  const middleware = (_req, res, next) => {
    const originalWriteHead = res.writeHead;
    res.writeHead = function (...args) {
      this.removeHeader("Server");
      this.removeHeader("X-Powered-By");
      return originalWriteHead.apply(this, args);
    };
    next();
  };

  return {
    name: "libra-remove-server-banner",
    configureServer(server) {
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware);
    },
  };
}

export default defineConfig({
  plugins: [react(), removeServerBanner()],
  css: {
    // LIBRA uses regular CSS, not Tailwind or PostCSS plugins.
    postcss: { plugins: [] },
  },
  server: {
    port: 5174,
    strictPort: true,
  },
  preview: {
    port: 5174,
    strictPort: true,
    headers: securityHeaders,
  },
  build: {
    sourcemap: false,
    minify: "esbuild",
    esbuild: {
      legalComments: "none",
    },
  },
});
