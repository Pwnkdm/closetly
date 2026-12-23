"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[Closetly Error Boundary]", error);
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[60dvh] max-w-lg flex-col items-center justify-center px-4 text-center">
      <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-danger">
        Unexpected Error
      </p>
      <h1 className="mt-2 font-editorial text-3xl text-charcoal">
        Something went wrong
      </h1>
      <p className="mt-2 text-sm text-muted-text">
        We couldn&apos;t complete that view. Please try again.
      </p>
      <Button onClick={reset} className="mt-6">
        Try again
      </Button>
    </div>
  );
}
