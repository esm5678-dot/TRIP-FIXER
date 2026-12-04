import { expect, test } from "@playwright/test";

test("home screen launch metadata, app icons and installation help", async ({ page, request }) => {
  await page.goto("/");
  const manifestLink = page.locator('link[rel="manifest"]');
  await expect(manifestLink).toHaveAttribute("href", "/manifest.webmanifest");
  const response = await request.get("/manifest.webmanifest");
  expect(response.ok()).toBe(true);
  const manifest = await response.json();
  expect(manifest).toMatchObject({ id: "/", start_url: "/", scope: "/", display: "standalone" });

  for (const size of [192, 512]) {
    const icon = manifest.icons.find(
      (entry: { sizes: string; purpose: string }) =>
        entry.sizes === size + "x" + size && entry.purpose === "any",
    );
    expect(icon).toBeDefined();
    const file = await request.get(icon.src);
    expect(file.ok()).toBe(true);
    const png = await file.body();
    expect(png.subarray(1, 4).toString()).toBe("PNG");
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([size, size]);
  }

  const apple = page.locator('link[rel="apple-touch-icon"]');
  await expect(apple).toHaveAttribute("href", "/icons/apple-touch-icon.png");
  await page.getByText("홈 화면에 추가하는 방법", { exact: true }).click();
  await expect(page.getByText("일정을 확인하려면 인터넷에 연결해야 합니다.")).toBeVisible();
  await page.getByRole("combobox", { name: "언어" }).selectOption("fr");
  await expect(page.getByText("Ajouter à l’écran d’accueil", { exact: true })).toBeVisible();
});
