import { spawnSync } from "node:child_process";
import { dirname } from "node:path";
import { packageManager } from "../package.json";
import { checkBun, pinnedBun } from "./bun-version";

const stage = process.argv[2];
if (stage !== "install" && stage !== "build") {
  throw new Error("Expected install or build");
}

const version = pinnedBun(packageManager);
// Vercel can start each stage with its own Bun. Re-enter once under the pin.
if (process.versions.bun !== version && process.argv[3] !== "--pinned") {
  const child = spawnSync(
    "bunx",
    [`bun@${version}`, "scripts/vercel.ts", stage, "--pinned"],
    { stdio: "inherit" }
  );
  if (child.error) throw child.error;
  process.exit(child.status ?? 1);
}

checkBun();
const bun = process.execPath;
const args =
  stage === "install"
    ? ["install", "--frozen-lockfile"]
    : [
        "x",
        "--no-install",
        "convex",
        "deploy",
        "--cmd",
        '"$PINNED_BUN" run build',
        "--preview-run",
        "migrations:seedPreview",
      ];
const child = spawnSync(bun, args, {
  env: {
    ...process.env,
    PINNED_BUN: bun,
    PATH: `${dirname(bun)}:${process.env.PATH}`,
  },
  stdio: "inherit",
});
if (child.error) throw child.error;
process.exit(child.status ?? 1);
