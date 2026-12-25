import { defineTestApp } from "convex-test";
import { afterEach, describe, expect, it, vi } from "vitest";
import schema from "@/convex/schema";
import * as tracks from "@/convex/tracks";
import * as users from "@/convex/users";

const { api, createTest } = defineTestApp({ schema }).defineModules({
  tracks,
  users,
});
const subject = "user_1";

afterEach(() => vi.unstubAllEnvs());

describe("resolveAdminAccess", () => {
  it.each([
    [null, undefined, "guest"],
    [null, "other", "guest"],
    ["guest", "other", "guest"],
    ["vip", "other", "vip"],
    ["admin", "other", "admin"],
    [null, subject, "admin"],
    ["guest", subject, "admin"],
    ["vip", subject, "admin"],
    ["admin", subject, "admin"],
  ] as const)(
    "resolves %s with configured ID %s to %s, including on retry",
    async (initial, configured, role) => {
      vi.stubEnv("INITIAL_ADMIN_CLERK_USER_ID", configured);
      const t = createTest({
        transactionLimits: { databaseQueries: 1, documentsWritten: 1 },
      });
      const caller = t.withIdentity({ subject });
      if (initial) {
        await t.run(({ db }) =>
          db.insert("users", { clerkUserId: subject, role: initial })
        );
      }

      await expect(
        caller.mutation(api.users.resolveAdminAccess)
      ).resolves.toEqual({ role });
      await expect(
        caller.mutation(api.users.resolveAdminAccess)
      ).resolves.toEqual({ role });
      await expect(caller.query(api.users.current)).resolves.toEqual({ role });
    }
  );

  it("keeps authentication, provisioning and role failures distinct", async () => {
    vi.stubEnv("INITIAL_ADMIN_CLERK_USER_ID", "other");
    const t = createTest();
    const caller = t.withIdentity({ subject, role: "admin" });
    await t.run(({ db }) =>
      db.insert("users", { clerkUserId: "other", role: "admin" })
    );

    await expect(t.query(api.users.current)).resolves.toBeNull();
    await expect(t.mutation(api.users.resolveAdminAccess)).rejects.toThrow(
      "Authentication required"
    );
    await expect(t.query(api.users.adminAuthorization)).rejects.toThrow(
      "Authentication required"
    );
    await expect(caller.query(api.users.adminAuthorization)).rejects.toThrow(
      "Convex user has not been provisioned"
    );
    await expect(
      caller.mutation(api.users.resolveAdminAccess)
    ).resolves.toEqual({ role: "guest" });
    await expect(caller.query(api.users.adminAuthorization)).rejects.toThrow(
      "Admin role required"
    );
  });

  it("rechecks the stored role on protected calls after access is revoked", async () => {
    vi.stubEnv("INITIAL_ADMIN_CLERK_USER_ID", undefined);
    const t = createTest();
    const caller = t.withIdentity({ subject });
    const id = await t.run(({ db }) =>
      db.insert("users", { clerkUserId: subject, role: "admin" })
    );
    await expect(
      caller.mutation(api.users.resolveAdminAccess)
    ).resolves.toEqual({ role: "admin" });
    await expect(caller.query(api.tracks.adminList)).resolves.toEqual([]);

    await t.run(({ db }) => db.patch("users", id, { role: "vip" }));
    await expect(caller.query(api.tracks.adminList)).rejects.toThrow(
      "Admin role required"
    );
    await expect(caller.mutation(api.tracks.generateUploadUrl)).rejects.toThrow(
      "Admin role required"
    );
    await expect(
      caller.mutation(api.users.resolveAdminAccess)
    ).resolves.toEqual({ role: "vip" });
  });
});

it("keeps provisioning and claiming separate for older callers", async () => {
  vi.stubEnv("INITIAL_ADMIN_CLERK_USER_ID", subject);
  const t = createTest();
  const other = t.withIdentity({ subject: "other" });
  const configured = t.withIdentity({ subject });

  await expect(other.mutation(api.users.claimConfiguredAdmin)).resolves.toEqual(
    { role: "guest" }
  );
  await expect(other.query(api.users.current)).resolves.toBeNull();
  await expect(configured.mutation(api.users.ensureCurrent)).resolves.toEqual({
    role: "guest",
  });
  await expect(
    configured.mutation(api.users.claimConfiguredAdmin)
  ).resolves.toEqual({ role: "admin" });
  await expect(configured.query(api.users.adminAuthorization)).resolves.toEqual(
    { role: "admin" }
  );
});

it("still lets the configured user claim admin before provisioning", async () => {
  vi.stubEnv("INITIAL_ADMIN_CLERK_USER_ID", subject);
  const caller = createTest().withIdentity({ subject });
  await expect(
    caller.mutation(api.users.claimConfiguredAdmin)
  ).resolves.toEqual({
    role: "admin",
  });
  await expect(caller.query(api.users.current)).resolves.toEqual({
    role: "admin",
  });
});
