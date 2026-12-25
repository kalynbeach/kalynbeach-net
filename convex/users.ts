import { type Infer, v } from "convex/values";
import { mutation, type MutationCtx, query } from "./_generated/server";
import {
  findCurrentUser,
  findUserByIdentity,
  requireAdmin,
  requireIdentity,
} from "./lib/auth";
import { userAccessValidator } from "./validators";

export const current = query({
  args: {},
  returns: v.union(userAccessValidator, v.null()),
  handler: async (ctx) => {
    const user = await findCurrentUser(ctx);

    return user ? { role: user.role } : null;
  },
});

async function resolveAccess(
  ctx: MutationCtx,
  operation: "ensure" | "claim" | "ensureAndClaim"
): Promise<Infer<typeof userAccessValidator>> {
  const identity = await requireIdentity(ctx);
  const user = await findUserByIdentity(ctx, identity);
  const configuredAdminId = process.env.INITIAL_ADMIN_CLERK_USER_ID;
  const role =
    operation !== "ensure" &&
    configuredAdminId &&
    identity.subject === configuredAdminId
      ? "admin"
      : (user?.role ?? "guest");

  if (user) {
    if (user.role !== role) {
      await ctx.db.patch("users", user._id, { role });
    }
  } else if (operation !== "claim" || role === "admin") {
    await ctx.db.insert("users", { clerkUserId: identity.subject, role });
  }

  return { role };
}

export const resolveAdminAccess = mutation({
  args: {},
  returns: userAccessValidator,
  handler: (ctx) => resolveAccess(ctx, "ensureAndClaim"),
});

export const ensureCurrent = mutation({
  args: {},
  returns: userAccessValidator,
  handler: (ctx) => resolveAccess(ctx, "ensure"),
});

export const claimConfiguredAdmin = mutation({
  args: {},
  returns: userAccessValidator,
  handler: (ctx) => resolveAccess(ctx, "claim"),
});

export const adminAuthorization = query({
  args: {},
  returns: v.object({ role: v.literal("admin") }),
  handler: async (ctx) => {
    await requireAdmin(ctx);

    return { role: "admin" as const };
  },
});
