import { writeFileSync } from "node:fs";
import manifest from "../package.json";
import { pinnedBun } from "./bun-version";

export function upgrade(pin: string, release: unknown) {
  if (
    typeof release !== "object" ||
    release === null ||
    !("draft" in release) ||
    release.draft !== false ||
    !("prerelease" in release) ||
    release.prerelease !== false ||
    !("published_at" in release) ||
    typeof release.published_at !== "string" ||
    !(Date.parse(release.published_at) <= Date.now()) ||
    !("tag_name" in release) ||
    typeof release.tag_name !== "string" ||
    !release.tag_name.startsWith("bun-v")
  ) {
    throw new Error("Expected a published stable Bun release");
  }

  const latest = pinnedBun("bun@" + release.tag_name.slice(5));
  const current = pinnedBun(pin).split(".").map(Number);
  for (const [i, part] of latest.split(".").map(Number).entries()) {
    if (part !== current[i]) return part > current[i] ? latest : undefined;
  }
}

if (import.meta.main) {
  const mode = process.argv[2];
  if (mode !== "--check" && mode !== "--refresh") {
    throw new Error("Expected --check or --refresh");
  }
  const token = process.env.GH_TOKEN;
  const response = await fetch(
    "https://api.github.com/repos/oven-sh/bun/releases/latest",
    {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      signal: AbortSignal.timeout(15_000),
    }
  );
  if (!response.ok) {
    throw new Error(`Bun release lookup failed (HTTP ${response.status})`);
  }
  const latest = upgrade(manifest.packageManager, await response.json());
  const current = pinnedBun(manifest.packageManager);
  if (mode === "--check") {
    console.log("update=" + (latest ? `${current} to ${latest}` : ""));
  } else {
    if (latest) {
      manifest.packageManager = "bun@" + latest;
      writeFileSync(
        new URL("../package.json", import.meta.url),
        JSON.stringify(manifest, null, 2) + "\n"
      );
    }
    const expected = latest ?? current;
    if (process.versions.bun !== expected) {
      console.log(
        `curl -fsSL https://bun.sh/install | bash -s "bun-v${expected}"`
      );
    }
    console.log(`Use Bun ${expected} to run bun install and bun run verify.`);
  }
}
