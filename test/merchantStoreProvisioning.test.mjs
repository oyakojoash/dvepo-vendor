import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { afterEach, test } from "node:test";

const serviceSource = await readFile(
  new URL("../src/app/Services/settingsService.js", import.meta.url),
  "utf8"
);
const serviceUrl = `data:text/javascript;base64,${Buffer.from(serviceSource).toString("base64")}`;
const { settingsService } = await import(serviceUrl);
const originalFetch = globalThis.fetch;

afterEach(() => { globalThis.fetch = originalFetch; });

function settingsResponse(storeAvailable) {
  return new Response(JSON.stringify({ settings: {}, storeAvailable }), {
    status: 200, headers: { "Content-Type": "application/json" },
  });
}

test("existing storefront is reused without calling provisioning", async () => {
  const calls = [];
  globalThis.fetch = async (url, options) => {
    calls.push({ url: new URL(url), options });
    return settingsResponse(true);
  };

  const result = await settingsService.ensureStore();
  assert.equal(result.storeAvailable, true);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url.pathname, "/api/merchant/settings");
});

test("missing storefront is provisioned with credentials then settings are refreshed", async () => {
  const calls = [];
  globalThis.fetch = async (url, options) => {
    const path = new URL(url).pathname;
    calls.push({ path, options });
    if (path === "/api/merchant/settings") return settingsResponse(calls.length > 2);
    return new Response(JSON.stringify({ store: { id: "store-1" } }), {
      status: 201, headers: { "Content-Type": "application/json" },
    });
  };

  const result = await settingsService.ensureStore();
  assert.deepEqual(calls.map(({ path }) => path), [
    "/api/merchant/settings", "/api/merchant/store", "/api/merchant/settings",
  ]);
  assert.equal(calls[1].options.method, "POST");
  assert.equal(calls[1].options.credentials, "include");
  assert.equal(result.storeAvailable, true);
});

test("provisioning failures retain the backend status for authentication handling", async () => {
  globalThis.fetch = async (url) => new URL(url).pathname === "/api/merchant/settings"
    ? settingsResponse(false)
    : new Response(JSON.stringify({ message: "Session expired" }), {
      status: 401, headers: { "Content-Type": "application/json" },
    });

  await assert.rejects(settingsService.ensureStore(), (error) => {
    assert.equal(error.status, 401);
    assert.equal(error.message, "Session expired");
    return true;
  });
});
