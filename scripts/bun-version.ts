import { packageManager } from "../package.json";

export function pinnedBun(pin: string) {
  const version = /^bun@((?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*))$/.exec(
    pin
  )?.[1];

  if (!version || !version.split(".").every((n) => Number.isSafeInteger(+n))) {
    throw new Error(`packageManager must pin an exact Bun release, got ${pin}`);
  }

  return version;
}

export function checkBun() {
  const expected = pinnedBun(packageManager);
  const actual = process.versions.bun;
  if (actual !== expected) {
    throw new Error(
      `Running Bun ${actual}, expected ${expected}. Run: curl -fsSL https://bun.sh/install | bash -s "bun-v${expected}"`
    );
  }
  console.log(`Bun ${actual}`);
}

if (import.meta.main) checkBun();
