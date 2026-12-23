import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/shared/logo";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-lg flex-col items-center justify-center px-4 text-center">
      <Logo href="/" />
      <p className="mt-8 text-[11px] font-medium uppercase tracking-[0.16em] text-olive">
        404
      </p>
      <h1 className="mt-2 font-editorial text-4xl text-charcoal">
        Page not found
      </h1>
      <p className="mt-2 text-sm text-muted-text">
        That piece isn&apos;t in this closet. Let&apos;s bring you back home.
      </p>
      <Button asChild className="mt-6">
        <Link href="/">Return to Closetly</Link>
      </Button>
    </div>
  );
}
