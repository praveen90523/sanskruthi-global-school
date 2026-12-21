import assert from "node:assert/strict";
import { once } from "node:events";
import { test } from "node:test";
import { app } from "../../dist/app.js";

test("the API serves health and returns JSON for unknown routes", async t => {
  const server = app.listen(0, "127.0.0.1");
  t.after(() => new Promise<void>((resolve, reject) => {
    server.close(error => error ? reject(error) : resolve());
  }));
  await once(server, "listening");
  const address = server.address();
  assert(address && typeof address !== "string");
  const base = `http://127.0.0.1:${address.port}`;

  const health = await fetch(base + "/health");
  assert.equal(health.status, 200);
  assert.equal(health.headers.get("x-powered-by"), null);
  assert.equal(health.headers.get("x-content-type-options"), "nosniff");
  assert.match(health.headers.get("x-request-id") ?? "", /^[a-f0-9-]{36}$/);
  assert.match(health.headers.get("content-security-policy") ?? "", /frame-ancestors 'self'/);
  assert.deepEqual(await health.json(), { status: "ok" });

  const unauthenticated = await fetch(base + "/api/admin/dashboard");
  assert.equal(unauthenticated.status, 401);
  assert.equal(unauthenticated.headers.get("cache-control"), "no-store");
  const denied = await fetch(base + "/api/admin/auth/login", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" });
  assert.equal(denied.status, 403);
  assert.equal(denied.headers.get("cache-control"), "no-store");
  for (const route of ["admissions", "contact"]) {
    const rejected = await fetch(base + "/api/public/" + route, { method: "POST" });
    assert.equal(rejected.status, 403);
    assert.equal(rejected.headers.get("cache-control"), "no-store");
  }
  const unknown = await fetch(base + "/does-not-exist");
  assert.equal(unknown.status, 404);
  assert.notEqual(unknown.headers.get("x-request-id"), health.headers.get("x-request-id"));
  assert.deepEqual(await unknown.json(), { success: false, message: "Route not found", code: "NOT_FOUND" });
});
