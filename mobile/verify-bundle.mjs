import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { chromium, expect } from "@playwright/test";
import { recover } from "../lib/recover.ts";

// Run bundled assets in Chromium. This stub checks the JavaScript side of the
// Capacitor HTTP bridge; the native OS networking stack still needs a device.
const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
});
const files = new Map([
  ["/", "index.html"],
  ["/app.js", "app.js"],
  ["/app.css", "app.css"],
  ["/cheonggyecheon.jpg", "cheonggyecheon.jpg"],
]);

try {
  for (const platform of ["android", "ios"]) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    const errors = [];
    const requests = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.route("**/*", async (route) => {
      const url = new URL(route.request().url());
      const file = files.get(url.pathname);
      if (url.origin === "https://bundle.test" && file) {
        return route.fulfill({ path: fileURLToPath(new URL("./dist/" + file, import.meta.url)) });
      }
      return route.abort("blockedbyclient");
    });
    await page.exposeFunction("nativeRecovery", (plugin, method, options) => {
      requests.push({ plugin, method, url: options.url });
      assert.equal(options.data.op, "evaluate");
      return { status: 200, data: recover(options.data) };
    });
    await page.addInitScript((platform) => {
      if (platform === "android") window.androidBridge = {};
      else window.webkit = { messageHandlers: { bridge: {} } };
      window.Capacitor = {
        PluginHeaders: [{ name: "CapacitorHttp", methods: [{ name: "post", rtype: "promise" }] }],
        nativePromise: (...args) => window.nativeRecovery(...args),
      };
    }, platform);

    await page.goto("https://bundle.test");
    await expect(page.locator("html")).toHaveAttribute("lang", "ko");
    await page.locator(".language select").selectOption("en");
    await page.getByRole("button", { name: "Try the 14:50 demo" }).click();
    await page.getByRole("button", { name: "Long wait" }).click();
    await page.getByRole("button", { name: "45 min" }).click();
    await expect(page.getByRole("heading", { name: "Take a photo at HiKR Street" })).toBeVisible();
    await expect(page.getByText(/15:35, past your 15:30 return/)).toBeVisible();
    await page.getByRole("button", { name: "Ask staff" }).click();
    await expect(page.locator(".staff p[lang=ko]")).toContainText("버스 정류장");
    assert.ok(requests.length >= 2, "Expected initial evaluation and change");
    for (const request of requests) {
      assert.deepEqual(request, {
        plugin: "CapacitorHttp",
        method: "post",
        url: "https://trip-fixer-rehearsal.vercel.app/api/recover",
      });
    }
    assert.deepEqual(errors, []);
    await page.close();
    console.log(platform + ": packaged UI, bridge contract and demo passed");
  }
} finally {
  await browser.close();
}
