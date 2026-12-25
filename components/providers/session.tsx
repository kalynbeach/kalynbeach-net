"use client";

import { useSelectedLayoutSegment } from "next/navigation";
import {
  lazy,
  startTransition,
  Suspense,
  use,
  useEffect,
  useState,
  type ReactNode,
} from "react";

const ConvexClerkProvider = lazy(() => import("./convex-clerk-provider"));

export function Session({
  signedIn,
  children,
}: {
  signedIn: Promise<boolean>;
  children: ReactNode;
}) {
  const authRoute = useSelectedLayoutSegment() === "(auth)";
  const [active, setActive] = useState(authRoute);

  if (authRoute && !active) setActive(true);

  if (active) return <ConvexClerkProvider>{children}</ConvexClerkProvider>;

  return (
    <>
      <Suspense fallback={null}>
        <ResumeSession signedIn={signedIn} setActive={setActive} />
      </Suspense>
      {children}
    </>
  );
}

function ResumeSession({
  signedIn,
  setActive,
}: {
  signedIn: Promise<boolean>;
  setActive: (active: true) => void;
}) {
  const resume = use(signedIn);

  useEffect(() => {
    if (resume) startTransition(() => setActive(true));
  }, [resume, setActive]);

  return null;
}
