import { createHash } from "node:crypto";
import { lstatSync, readFileSync, readdirSync, writeFileSync } from "node:fs";

const installed = [
  "app/kevelle",
  "components/ui",
  "components/wave-player",
  "components/waveform",
  "lib/accessible-name.ts",
  "lib/audio",
  "lib/scope",
  "lib/screen",
  "public/fonts/departure-mono",
  "public/fonts/geist-serif",
  "public/fonts/ioskeley-mono",
  "scripts/kevelle-fonts.ts",
];

function files(path: string): string[] {
  const entry = lstatSync(path);
  if (entry.isFile()) return [path];
  if (!entry.isDirectory())
    throw new Error(`Unexpected Kevelle entry: ${path}`);
  return readdirSync(path).flatMap((name) => files(`${path}/${name}`));
}

export function kevelleSnapshot() {
  return Object.fromEntries(
    installed
      .flatMap(files)
      .sort()
      .map((path) => [
        path,
        createHash("sha256").update(readFileSync(path)).digest("hex"),
      ])
  );
}

if (import.meta.main) {
  writeFileSync(
    "scripts/kevelle.lock.json",
    JSON.stringify(kevelleSnapshot(), null, 2) + "\n"
  );
}
