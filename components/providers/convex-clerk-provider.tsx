"use client";

import { useAuth } from "@clerk/nextjs";
import { useConvex } from "convex/react";
import { ConvexProviderWithClerk } from "convex/react-clerk";

export default function ConvexClerkProvider({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const convex = useConvex();

  return (
    <ConvexProviderWithClerk client={convex} useAuth={useAuth}>
      {children}
    </ConvexProviderWithClerk>
  );
}
