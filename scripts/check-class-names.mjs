// Ad blockers hide elements whose class starts with "ad-" (EasyList has ".ad-btn", ".ad-field",
// ".ad-icon"), which removed the login form for visitors who use one.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const src = fileURLToPath(new URL("../src", import.meta.url));
const blocked = /(?<![A-Za-z0-9_-])ads?-[a-z]/;
const found = [];
for (const file of readdirSync(src, { recursive: true })) {
  if (!/\.(css|tsx?)$/.test(file)) continue;
  readFileSync(join(src, file), "utf8")
    .split("\n")
    .forEach((line, index) => {
      if (blocked.test(line)) found.push(`src/${file}:${index + 1}: ${line.trim()}`);
    });
}
if (found.length) {
  console.error(`Nomes começados por "ad-" são escondidos por bloqueadores de anúncios:`);
  console.error(found.slice(0, 20).join("\n"));
  process.exit(1);
}
