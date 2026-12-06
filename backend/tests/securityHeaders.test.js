const test = require("node:test");
const assert = require("node:assert/strict");
const app = require("../app");

let server;
let baseUrl;
const allowedOrigin = process.env.FRONTEND_ORIGIN || "http://localhost:5174";

test.before(async () => {
  server = app.listen(0);
  await new Promise((resolve, reject) => {
    server.once("listening", resolve);
    server.once("error", reject);
  });
  const address = server.address();
  baseUrl = `http://127.0.0.1:${address.port}`;
});

test.after(async () => {
  if (server) {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
});

test("health responses include security and no-cache headers without wildcard CORS", async () => {
  const response = await fetch(`${baseUrl}/api/health`);
  assert.equal(response.status, 200);
  assert.match(response.headers.get("strict-transport-security") || "", /max-age=/i);
  assert.match(response.headers.get("cache-control") || "", /no-store/i);
  assert.match(response.headers.get("cache-control") || "", /private/i);
  assert.equal(response.headers.get("access-control-allow-origin"), null);
  assert.equal(response.headers.get("x-powered-by"), null);
});

test("only the configured frontend origin receives explicit CORS permission", async () => {
  const allowed = await fetch(`${baseUrl}/api/health`, {
    headers: { Origin: allowedOrigin },
  });
  assert.equal(allowed.headers.get("access-control-allow-origin"), allowedOrigin);

  const denied = await fetch(`${baseUrl}/api/health`, {
    headers: { Origin: "https://attacker.example" },
  });
  assert.equal(denied.headers.get("access-control-allow-origin"), null);
});

test("allowed CORS preflight still receives security headers", async () => {
  const response = await fetch(`${baseUrl}/api/health`, {
    method: "OPTIONS",
    headers: {
      Origin: allowedOrigin,
      "Access-Control-Request-Method": "GET",
    },
  });
  assert.equal(response.status, 204);
  assert.equal(response.headers.get("access-control-allow-origin"), allowedOrigin);
  assert.match(response.headers.get("strict-transport-security") || "", /max-age=/i);
  assert.match(response.headers.get("cache-control") || "", /no-store/i);
});
