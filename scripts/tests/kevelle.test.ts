import { expect, test } from "vitest";
import { kevelleSnapshot } from "../kevelle";
import snapshot from "../kevelle.lock.json";

test("the installed Kevelle files match the reviewed paths and hashes", () => {
  expect(kevelleSnapshot()).toEqual(snapshot);
});
