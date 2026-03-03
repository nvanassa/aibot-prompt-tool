import { useLocation } from "react-router-dom"

import { useNavData } from "@/features/nav/nav-data-context"
import {
  getCategoryIdsForModule,
  type StaticModuleId,
  useStaticNav,
} from "@/features/nav/static-nav-context"
import { usePromptFilter } from "@/features/prompts/prompt-filter-context"
import { cn } from "@/lib/utils"

function moduleFromPathname(pathname: string): StaticModuleId | "prompts" {
  if (pathname.startsWith("/prompts")) return "prompts"
  if (pathname.startsWith("/image")) return "image"
  if (pathname.startsWith("/video")) return "video"
  if (pathname.startsWith("/file")) return "file"
  return "nav"
}

export function AppSidebar() {
  const location = useLocation()
  const moduleId = moduleFromPathname(location.pathname)

  const { data, loading, error } = useNavData()
  const { selectedCategoryIdByModule, setSelectedCategoryId } = useStaticNav()
  const promptFilter = usePromptFilter()

  return (
    <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-60 border-r bg-muted/20 md:block">
      <div className="p-4">
        <div className="text-sm font-semibold text-foreground">分类</div>

        {moduleId === "prompts" ? (
          <div className="mt-3 space-y-1">
            {["全部", ...promptFilter.tags].map((t) => {
              const active = promptFilter.selectedTag === t
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => promptFilter.setSelectedTag(t)}
                  className={cn(
                    "relative w-full rounded-lg px-3 py-2 text-left text-sm transition-colors",
                    active
                      ? "bg-secondary text-foreground"
                      : "text-muted-foreground hover:bg-muted/50 hover:text-foreground",
                  )}
                >
                  {active ? (
                    <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-full bg-primary" />
                  ) : null}
                  <span className="ml-2 block truncate">{t}</span>
                </button>
              )
            })}
          </div>
        ) : loading ? (
          <div className="mt-3 text-sm text-muted-foreground">正在加载…</div>
        ) : error ? (
          <div className="mt-3 text-sm text-muted-foreground">{error}</div>
        ) : !data ? (
          <div className="mt-3 text-sm text-muted-foreground">暂无数据</div>
        ) : (
          <div className="mt-3 space-y-1">
            {data.categories
              .filter((c) => getCategoryIdsForModule(moduleId).includes(c.id))
              .map((c) => {
                const active = selectedCategoryIdByModule[moduleId] === c.id
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedCategoryId(moduleId, c.id)}
                    className={cn(
                      "relative w-full rounded-lg px-3 py-2 text-left text-sm transition-colors",
                      active
                        ? "bg-secondary text-foreground"
                        : "text-muted-foreground hover:bg-muted/50 hover:text-foreground",
                    )}
                  >
                    {active ? (
                      <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-full bg-primary" />
                    ) : null}
                    <span className="ml-2 block truncate">{c.name}</span>
                  </button>
                )
              })}
          </div>
        )}
      </div>
    </aside>
  )
}

