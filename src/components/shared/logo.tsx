import Link from "next/link";
import { cn } from "@/lib/utils";

interface LogoProps {
  href?: string;
  className?: string;
  inverted?: boolean;
}

export function Logo({ href = "/", className, inverted = false }: LogoProps) {
  return (
    <Link
      href={href}
      aria-label="Closetly home"
      className={cn(
        "inline-flex items-baseline gap-1 font-editorial text-2xl font-medium tracking-tight transition-opacity hover:opacity-80",
        inverted ? "text-ivory" : "text-charcoal",
        className
      )}
    >
      <span>Closetly</span>
      <span
        aria-hidden="true"
        className={cn(
          "inline-block h-1.5 w-1.5 rounded-full",
          inverted ? "bg-ivory/70" : "bg-olive"
        )}
      />
    </Link>
  );
}
