import { build } from "esbuild";
import { spawnSync } from "node:child_process";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const temporary = path.join(root, "node_modules", ".vector-style.css");
await mkdir(path.dirname(temporary), { recursive: true });
const css = spawnSync(process.execPath, [
  "node_modules/@tailwindcss/cli/dist/index.mjs", "-i", "./src/style.css", "-o", temporary, "--minify",
], { cwd: root, stdio: "inherit" });
if (css.status !== 0) throw css.error || new Error("Tailwind compilation failed");
const output = await build({
  absWorkingDir: root,
  entryPoints: ["src/app.jsx"],
  bundle: true,
  write: false,
  format: "iife",
  outfile: "node_modules/.vector-app.js",
  jsx: "automatic",
  loader: { ".svg": "text", ".jpg": "dataurl", ".woff2": "dataurl" },
  minify: true,
  legalComments: "inline",
  define: { "process.env.NODE_ENV": JSON.stringify("production") },
});
const componentsStyle = output.outputFiles.find(file => file.path.endsWith(".css"));
const style = [componentsStyle?.text, await readFile(temporary, "utf8")].filter(Boolean).join("\n");
await rm(temporary);
const javascript = output.outputFiles.find(file => file.path.endsWith(".js")).text.replace(/<\/script/gi, "<\\/script");
const shadcnNotice = await readFile(path.join(root, "src", "shadcn-license.txt"), "utf8");
const reactBitsNotice = await readFile(path.join(root, "src", "react-bits", "LICENSE.md"), "utf8");
const onestNotice = await readFile(path.join(root, "node_modules", "@fontsource-variable", "onest", "LICENSE"), "utf8");
const animateUiNotice = await readFile(path.join(root, "node_modules", "@animate-ui", "react", "LICENSE.md"), "utf8");
const motionNotice = await readFile(path.join(root, "node_modules", "motion", "LICENSE.md"), "utf8");
const html = `<!doctype html>
<html lang="ru" class="dark">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>ФНС — отчёты и AI-аналитик</title><style>${style}</style></head>
<body><div id="root"></div><script>${javascript}</script>
<!-- shadcn/ui
${shadcnNotice.trim()}

React Bits component Dot Grid
${reactBitsNotice.trim()}

Onest
${onestNotice.trim()}

Animate UI
${animateUiNotice.trim()}

Motion
${motionNotice.trim()}
-->
</body></html>\n`;
await writeFile(path.join(root, "index.html"), html);
