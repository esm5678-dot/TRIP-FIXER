import { copyFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const mobile = dirname(fileURLToPath(import.meta.url));
const master = join(mobile, "brand-1024.png");
const platform = process.env.CAPACITOR_PLATFORM_NAME;

if (platform === "ios") {
  const target = "ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png";
  await copyFile(master, join(mobile, target));
} else if (platform === "android") {
  const res = join(mobile, "android/app/src/main/res");
  const densities = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
  for (const [density, scale] of Object.entries(densities)) {
    const folder = join(res, "mipmap-" + density);
    const size = 48 * scale;
    const circle = Buffer.from(
      `<svg width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}" fill="white"/></svg>`
    );
    await sharp(master).resize(size).png().toFile(join(folder, "ic_launcher.png"));
    await sharp(master).resize(size).ensureAlpha()
      .composite([{ input: circle, blend: "dest-in" }])
      .png().toFile(join(folder, "ic_launcher_round.png"));
    await sharp(master).resize(108 * scale).png().toFile(join(folder, "ic_launcher_foreground.png"));
  }
}
