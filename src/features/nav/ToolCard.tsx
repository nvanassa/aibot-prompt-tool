import { ExternalLink } from "lucide-react"

import { Card } from "@/components/ui/card"
import type { NavItem } from "@/features/nav/types"
import { cn } from "@/lib/utils"

function initials(title: string) {
  const trimmed = title.trim()
  if (!trimmed) return "AI"
  return trimmed.slice(0, 1).toUpperCase()
}

export function ToolCard({
  item,
  className,
  meta,
}: {
  item: NavItem
  className?: string
  meta?: string
}) {
  return (
    <Card
      role="button"
      tabIndex={0}
      onClick={() => window.open(item.url, "_blank")}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") window.open(item.url, "_blank")
      }}
      className={cn(
        "group relative cursor-pointer rounded-xl border p-5 transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-md dark:hover:shadow-purple-900/20",
        className,
      )}
    >
      <div className="flex items-start gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
          {initials(item.title)}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="truncate text-base font-semibold leading-6">
                {item.title}
              </div>
              {meta ? (
                <div className="mt-0.5 truncate text-xs text-muted-foreground">
                  {meta}
                </div>
              ) : null}
            </div>
            <ExternalLink className="mt-1 h-4 w-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
          </div>

          <div className="mt-2 line-clamp-2 text-sm text-muted-foreground">
            {item.desc}
          </div>
        </div>
      </div>
    </Card>
  )
}

