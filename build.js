import { build } from "esbuild";
import fs from "fs";
import path from "path";

const distDir = path.resolve("dist");

fs.rmSync(distDir, { recursive: true, force: true });
fs.mkdirSync(distDir, { recursive: true });

await build({
  entryPoints: ["src/server.js"],
  bundle: true,
  platform: "node",
  target: "node18",
  format: "esm",
  packages: "external",
  outfile: "dist/server.js",
  sourcemap: true,
  logLevel: "info",
});

console.log("Build completed: dist/server.js");
