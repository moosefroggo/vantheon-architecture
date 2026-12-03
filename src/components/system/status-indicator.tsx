import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const statusDot = {
  active: "text-[var(--status-active)]",
  paused: "text-[var(--status-progress)]",
  degraded: "text-[var(--status-warning)]",
  disconnected: "text-muted-foreground/60",
  failed: "text-[var(--status-failed)]",
} as const;


type OperationalStatus = keyof typeof statusDot;

type StatusIndicatorProps = {
  status: OperationalStatus;
  label?: string;
  className?: string;
};

export function StatusIndicator({
  status,
  label = status,
  className,
}: StatusIndicatorProps) {
  return (
    <Badge
      variant="outline"
      className={cn("gap-1.5 bg-transparent capitalize text-foreground/80", className)}
    >
      <span
        aria-hidden="true"
        className={cn(
          "size-1.5 rounded-full bg-current",
          statusDot[status],
          status === "active" && "status-dot-live",
        )}
      />
      {label}
    </Badge>
  );
}
