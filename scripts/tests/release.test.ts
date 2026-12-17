import { expect, test } from "vitest";
import { pinnedBun } from "../bun-version";
import { upgrade } from "../release";

const release = {
  tag_name: "bun-v1.10.0",
  published_at: "2026-01-01T00:00:00Z",
  prerelease: false,
  draft: false,
};

test("only a newer stable release prompts an upgrade", () => {
  expect(upgrade("bun@1.9.99", release)).toBe("1.10.0");
  expect(upgrade("bun@1.10.0", release)).toBeUndefined();
  expect(upgrade("bun@2.0.0", release)).toBeUndefined();
  expect(() => pinnedBun("bun@latest")).toThrow(
    "packageManager must pin an exact Bun release"
  );
});

test("bad metadata fails separately from an up-to-date runtime", () => {
  for (const tag_name of ["bun-v2.0.0-canary", "bun-v2.01.0"]) {
    expect(() => upgrade("bun@1.9.0", { ...release, tag_name })).toThrow(
      "packageManager must pin an exact Bun release"
    );
  }
  for (const change of [
    { tag_name: "v2.0.0" },
    { published_at: null },
    { published_at: "2999-01-01T00:00:00Z" },
    { prerelease: true },
    { draft: true },
  ]) {
    expect(() => upgrade("bun@1.9.0", { ...release, ...change })).toThrow(
      "Expected a published stable Bun release"
    );
  }
});
