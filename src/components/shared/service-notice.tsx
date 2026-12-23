import { Info } from "lucide-react";
import { cn } from "@/lib/utils";

interface ServiceNoticeProps {
  title: string;
  description: string;
  className?: string;
}

export function ServiceNotice({
  title,
  description,
  className,
}: ServiceNoticeProps) {
  return (
    <div
      role="status"
      className={cn(
        "flex items-start gap-3 rounded-lg border border-warning/25 bg-warning-soft/75 px-4 py-3 text-sm text-charcoal",
        className
      )}
    >
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
      <div className="space-y-0.5">
        <p className="font-medium">{title}</p>
        <p className="text-xs leading-relaxed text-muted-text">{description}</p>
      </div>
    </div>
  );
}
