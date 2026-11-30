import { cp, mkdtemp, rename, rm } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const mobile = dirname(fileURLToPath(import.meta.url));
const project = dirname(mobile);
const output = join(mobile, "dist");
const tmp = await mkdtemp(join(mobile, ".bundle-"));
try {
  await build({
    entryPoints: [join(mobile, "entry.jsx")],
    bundle: true,
    format: "esm",
    platform: "browser",
    jsx: "automatic",
    target: ["safari15", "chrome94"],
    define: { "process.env.NODE_ENV": '"production"' },
    outfile: join(tmp, "app.js"),
    minify: true,
    legalComments: "eof",
  });
  await cp(join(mobile, "index.html"), join(tmp, "index.html"));
  await cp(join(project, "public"), tmp, { recursive: true });
  await rm(output, { recursive: true, force: true });
  await rename(tmp, output);
} finally {
  await rm(tmp, { recursive: true, force: true });
}
