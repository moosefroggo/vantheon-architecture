import { Badge } from "@/components/ui/badge"
import type { MarketSession } from "@/components/domain/market/market-session-status"
import { MarketSessionStatus } from "@/components/domain/market/market-session-status"

export type WorkspaceContextStatusProps =
  | { kind: "draft"; label: string }
  | { kind: "evaluation"; dataCutoff: string }
  | {
      kind: "paper"
      freshness: string
      marketRelevant: boolean
      marketSession: MarketSession
    }
  | { kind: "live"; running?: boolean }

export function WorkspaceContextStatus(props: WorkspaceContextStatusProps) {
  if (props.kind === "paper" && props.marketRelevant) {
    return <MarketSessionStatus session={props.marketSession} />
  }

  const label =
    props.kind === "draft"
      ? props.label
      : props.kind === "evaluation"
        ? `Data cutoff · ${props.dataCutoff}`
        : props.kind === "paper"
          ? props.freshness
          : props.running
            ? "Live · Running"
            : "Live policy not configured"

  return (
    <div className="ml-auto" role="status" aria-label={label}>
      <Badge variant="outline" className="max-w-32 justify-start gap-1.5 bg-transparent text-muted-foreground sm:max-w-[18rem]">
        <span
          aria-hidden="true"
          className={
            props.kind === "live" && !props.running
              ? "size-1.5 shrink-0 rounded-full border border-muted-foreground/50"
              : "size-1.5 shrink-0 rounded-full bg-[var(--status-active)]"
          }
        />
        <span className="truncate">{label}</span>
      </Badge>
    </div>
  )
}
