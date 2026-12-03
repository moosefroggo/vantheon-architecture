"use client"

import { FormEvent, useEffect, useRef, useState } from "react"
import { ArrowUp, ChevronDown, ChevronUp, CircleCheck, Pencil, X } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Textarea } from "@/components/ui/textarea"

export type ConversationExchange = {
  id: string
  request: string
  response: readonly AtlasMessagePart[]
  viewedContext: string
  mutationTarget: string
}

export type AtlasMessagePart =
  | {
      kind: "text"
      text: string
    }
  | {
      kind: "question"
      prompt: string
      options: readonly string[]
    }

export type WorkspaceChampionDockProps = {
  championId: string
  viewedContext: string
  attachedContext?: string | null
  focusRequest: number
  message: string
  exchanges: readonly ConversationExchange[]
  paperLaunchReviewAvailable?: boolean
  forceCollapsed?: boolean
  onMessageChange: (message: string) => void
  onSubmit: (request: string) => void
  onClearAttachedContext?: () => void
  onReviewPaperLaunch?: () => void
}

export function WorkspaceChampionDock({
  championId,
  viewedContext,
  attachedContext = null,
  focusRequest,
  message,
  exchanges,
  paperLaunchReviewAvailable = false,
  forceCollapsed = false,
  onMessageChange,
  onSubmit,
  onClearAttachedContext,
  onReviewPaperLaunch,
}: WorkspaceChampionDockProps) {
  const assistantName = "Atlas"
  const [collapsed, setCollapsed] = useState(true)
  const effectiveCollapsed = collapsed || forceCollapsed
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const handledFocusRequests = useRef<Record<string, number>>({})
  const composerContext = attachedContext ?? viewedContext

  useEffect(() => {
    const handled = handledFocusRequests.current[championId] ?? 0
    if (focusRequest <= handled) return

    handledFocusRequests.current[championId] = focusRequest
    inputRef.current?.focus()
  }, [championId, focusRequest])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const request = message.trim()
    if (!request) return
    onSubmit(request)
  }

  return (
    <aside
      aria-label={`${assistantName} conversation`}
      className={
        effectiveCollapsed
          ? "fixed right-4 bottom-4 z-40 flex w-32 xl:static xl:h-auto xl:w-[26rem] xl:border-l xl:bg-card/40 xl:p-0 2xl:w-[28rem]"
          : "fixed inset-x-2 bottom-2 z-40 flex h-[min(36rem,78svh)] xl:static xl:h-auto xl:w-[26rem] xl:border-l xl:bg-card/40 xl:p-0 2xl:w-[28rem]"
      }
    >
      <Card
        className={
          effectiveCollapsed
            ? "relative min-h-0 flex-1 rounded-full shadow-lg xl:rounded-none xl:border-0 xl:bg-transparent xl:shadow-none xl:ring-0"
            : "min-h-0 flex-1 shadow-xl xl:rounded-none xl:border-0 xl:bg-transparent xl:shadow-none xl:ring-0"
        }
      >
        {effectiveCollapsed ? (
          <Button
            type="button"
            variant="ghost"
            aria-label={`Expand ${assistantName} panel`}
            aria-expanded={false}
            onClick={() => setCollapsed(false)}
            className="absolute inset-0 z-10 h-auto w-full rounded-full hover:bg-transparent xl:hidden"
          />
        ) : null}
        <CardHeader
          className={
            effectiveCollapsed
              ? "flex items-center justify-between pb-4 xl:grid xl:pb-0"
              : undefined
          }
        >
          <div className="flex items-center gap-2.5">
            <AtlasMark />
            <div className="min-w-0">
            <CardTitle>{assistantName}</CardTitle>
            <CardDescription className={effectiveCollapsed ? "hidden xl:block" : undefined}>
              {viewedContext}
            </CardDescription>
            </div>
          </div>
          <CardAction className={effectiveCollapsed ? "self-center xl:self-start" : undefined}>
            <div className="flex items-center gap-1">
              <Badge
                variant="secondary"
                className={effectiveCollapsed ? "hidden xl:inline-flex" : undefined}
              >
                <span aria-hidden="true" className="status-dot-live size-1.5 rounded-full bg-[var(--status-active)] text-[var(--status-active)]" />
                Active
              </Badge>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                tabIndex={effectiveCollapsed ? -1 : undefined}
                aria-hidden={effectiveCollapsed || undefined}
                className={effectiveCollapsed ? "pointer-events-none xl:hidden" : "xl:hidden"}
                aria-label={effectiveCollapsed ? `Expand ${assistantName} panel` : `Collapse ${assistantName} panel`}
                aria-expanded={!effectiveCollapsed}
                onClick={() => setCollapsed((current) => !current)}
              >
                {effectiveCollapsed ? <ChevronUp /> : <ChevronDown />}
              </Button>
            </div>
          </CardAction>
        </CardHeader>

        <CardContent className={effectiveCollapsed ? "hidden min-h-0 flex-1 xl:block" : "min-h-0 flex-1"}>
          <ScrollArea className="h-full">
            <div role="log" aria-live="polite" className="space-y-4 pr-3">
              {exchanges.length ? (
                exchanges.map((exchange) => (
                  <div key={exchange.id} className="space-y-4 animate-in fade-in-0 slide-in-from-bottom-1 duration-300">
                    <div className="flex justify-end">
                      <div className="max-w-[88%] rounded-2xl bg-primary px-4 py-2.5 text-sm text-primary-foreground">
                        {exchange.request}
                      </div>
                    </div>
                    <div className="min-w-0 space-y-1">
                      <p className="flex items-center gap-1.5 text-[0.6875rem] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                        <AtlasMark size="sm" />
                        Atlas
                      </p>
                      <div className="space-y-3">
                        {exchange.response.map((part, index) =>
                          part.kind === "text" ? (
                            <p key={index} className="text-sm leading-relaxed">
                              {part.text}
                            </p>
                          ) : (
                            <Card key={index} size="sm">
                              <CardHeader className={effectiveCollapsed ? "flex items-center justify-between xl:grid" : undefined}>
                                <CardTitle>{part.prompt}</CardTitle>
                              </CardHeader>
                              <CardContent className="flex flex-wrap gap-2">
                                {part.options.map((option) => (
                                  <Button
                                    key={option}
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                      onMessageChange(option)
                                      inputRef.current?.focus()
                                    }}
                                  >
                                    {option}
                                  </Button>
                                ))}
                              </CardContent>
                            </Card>
                          )
                        )}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="min-w-0 animate-in fade-in-0 slide-in-from-bottom-1 space-y-4 duration-500">
                  <div className="space-y-1">
                    <p className="flex items-center gap-1.5 text-[0.6875rem] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                      <AtlasMark size="sm" />
                      Atlas
                    </p>
                    <p className="text-sm font-medium">{greeting(composerContext)}</p>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {contextualPrompt(composerContext)}
                    </p>
                  </div>
                  <div className="motion-list flex flex-col items-start gap-1.5">
                    {suggestions(composerContext).map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        onClick={() => {
                          onMessageChange(suggestion)
                          inputRef.current?.focus()
                        }}
                        className="rounded-full border bg-background px-3 py-1.5 text-left text-[0.8125rem] text-foreground/80 hover:border-foreground/20 hover:bg-muted hover:text-foreground"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {paperLaunchReviewAvailable && onReviewPaperLaunch ? (
                <Card size="sm">
                  <CardHeader className={effectiveCollapsed ? "flex items-center justify-between xl:grid" : undefined}>
                    <CardTitle>Paper portfolio</CardTitle>
                    <CardDescription>
                      Dry Run complete. Review the simulated portfolio setup.
                    </CardDescription>
                  </CardHeader>
                  <CardFooter>
                    <Button type="button" onClick={onReviewPaperLaunch}>
                      <CircleCheck />
                      Review launch
                    </Button>
                  </CardFooter>
                </Card>
              ) : null}
            </div>
          </ScrollArea>
        </CardContent>

        <CardFooter className={effectiveCollapsed ? "hidden xl:block" : undefined}>
          <form onSubmit={submit} className="w-full space-y-3">
            {attachedContext ? (
              <div className="flex items-center gap-2 rounded-lg border bg-muted/40 px-3 py-2">
                <Pencil aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
                <div className="min-w-0 flex-1">
                  <p className="text-[0.6875rem] font-medium uppercase tracking-wide text-muted-foreground">
                    Selected
                  </p>
                  <p className="truncate text-sm font-medium">{attachedContext}</p>
                </div>
                {onClearAttachedContext ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Remove ${attachedContext} from conversation`}
                    onClick={() => {
                      onClearAttachedContext()
                      inputRef.current?.focus()
                    }}
                  >
                    <X />
                  </Button>
                ) : null}
              </div>
            ) : null}
            <div className="relative">
              <Textarea
                ref={inputRef}
                value={message}
                onChange={(event) => onMessageChange(event.target.value)}
                aria-label={`Message ${assistantName} about ${composerContext}`}
                placeholder={
                  attachedContext
                    ? "Tell Atlas how this should change…"
                    : contextualPlaceholder(viewedContext)
                }
                className="pb-11 pr-12"
                rows={4}
              />
              <Button
                type="submit"
                size="icon-sm"
                className="absolute bottom-3 right-3"
                disabled={!message.trim()}
              >
                <ArrowUp />
                <span className="sr-only">Send</span>
              </Button>
            </div>
          </form>
        </CardFooter>
      </Card>
    </aside>
  )
}

function contextualPrompt(context: string) {
  const normalized = context.toLowerCase()

  if (normalized.startsWith("strategy v")) {
    return "What would you like to change? I’ll keep this Strategy attached as the source and won’t create a new version until there is an actual change to review."
  }
  if (normalized.includes("dry run") || normalized.includes("· run ")) {
    return "Ask why a candidate passed, failed, or produced an order. I can carry anything we learn into the current Draft for review."
  }
  if (normalized.endsWith("· runs")) {
    return "Open any completed run to inspect its summary and activity, or ask me to compare behavior across runs."
  }
  if (normalized.includes("paper")) {
    return "Ask about performance, positions, orders, or a completed run."
  }
  if (normalized.includes("live")) {
    return "Ask about readiness, risk, or what would need to change before real capital is involved."
  }

  return "Tell me the outcome you want, the constraints that matter, and how much risk you are comfortable taking. I’ll turn it into a strategy you can inspect and test."
}

function contextualPlaceholder(context: string) {
  const normalized = context.toLowerCase()

  if (normalized.startsWith("strategy v")) return "What would you like to change?"
  if (normalized.includes("paper")) return "What are you cooking up boss?"
  if (normalized.includes("dry run")) return "Ask Atlas about this Dry Run…"
  if (normalized.includes("· run ")) return "Ask Atlas about this run…"
  if (normalized.includes("live")) return "Ask Atlas about Live readiness…"
  if (normalized.includes("document")) return "Ask Atlas about the strategy document…"
  return "Build or change this strategy with Atlas…"
}

function AtlasMark({ size = "md" }: { size?: "sm" | "md" }) {
  return (
    <span
      aria-hidden="true"
      className={
        (size === "sm" ? "size-4 " : "size-7 ") +
        "relative inline-flex shrink-0 items-center justify-center rounded-full bg-[conic-gradient(from_200deg,var(--status-info),var(--status-active),var(--status-progress),var(--status-info))] shadow-[inset_0_0_0_1px_oklch(1_0_0/35%)]"
      }
    >
      <span
        className={
          (size === "sm" ? "size-1.5 " : "size-2.5 ") + "rounded-full bg-background/90"
        }
      />
    </span>
  )
}

function greeting(context: string) {
  const normalized = context.toLowerCase()

  if (normalized.includes("paper")) return "Paper’s running. What are we checking?"
  if (normalized.includes("live")) return "Let’s make sure you’re ready."
  if (normalized.includes("dry run") || normalized.includes("· run ")) {
    return "Let’s see why this run did what it did."
  }
  return "What are we building today?"
}

function suggestions(context: string): readonly string[] {
  const normalized = context.toLowerCase()

  if (normalized.includes("paper")) {
    return ["How are we doing against SPY?", "Which position is hurting most?", "Compare the last two runs"]
  }
  if (normalized.includes("live")) {
    return ["What blocks going live?", "Walk me through the risk limits"]
  }
  if (normalized.includes("dry run") || normalized.includes("· run ")) {
    return ["Why did the last candidate fail?", "Which rule drove most orders?", "Carry this into the draft"]
  }
  return ["Tighten the risk rules", "Explain this strategy in plain English", "What would hurt it most?"]
}
