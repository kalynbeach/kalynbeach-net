"use client";

import { ClerkProvider, useAuth } from "@clerk/nextjs";
import { shadcn } from "@clerk/ui/themes";
import { useConvex } from "convex/react";
import { ConvexProviderWithClerk } from "convex/react-clerk";

export default function ConvexClerkProvider({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const convex = useConvex();

  return (
    <ClerkProvider appearance={{ theme: shadcn }}>
      <ConvexProviderWithClerk client={convex} useAuth={useAuth}>
        {children}
      </ConvexProviderWithClerk>
    </ClerkProvider>
  );
}
