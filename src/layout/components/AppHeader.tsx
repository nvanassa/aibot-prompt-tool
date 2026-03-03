import { NavLink, useLocation } from "react-router-dom"
import { useRef, useState } from "react"

import { exportPromptsToBackup, importPromptsFromBackup } from "@/backup"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { usePromptFilter } from "@/features/prompts/prompt-filter-context"
import { usePromptRefresh } from "@/features/prompts/prompt-refresh-context"
import { useSearchContext } from "@/layout/search-context"
import { useTheme } from "@/theme/theme-context"
import { Moon, Sun } from "lucide-react"
import { cn } from "@/lib/utils"

const tabs = [
  { to: "/nav", label: "AI网站导航" },
  { to: "/image", label: "图片处理" },
  { to: "/video", label: "视频处理" },
  { to: "/file", label: "文件处理" },
  { to: "/prompts", label: "提示词广场" },
] as const

function isTabActive(pathname: string, tabTo: string) {
  if (tabTo === "/nav") return pathname === "/" || pathname.startsWith("/nav")
  return pathname.startsWith(tabTo)
}

export function AppHeader() {
  const { query, setQuery, placeholder } = useSearchContext()
  const location = useLocation()
  const promptFilter = usePromptFilter()
  const promptRefresh = usePromptRefresh()
  const { theme, toggleTheme } = useTheme()
  const importInputRef = useRef<HTMLInputElement | null>(null)
  const [backupBusy, setBackupBusy] = useState(false)

  const inPromptSquare = location.pathname.startsWith("/prompts")

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/60 bg-background/60 shadow-sm backdrop-blur-md supports-[backdrop-filter]:bg-background/40">
      <div className="mx-auto flex h-16 max-w-screen-2xl items-center gap-4 px-4">
        <div className="hidden shrink-0 font-semibold tracking-tight sm:block">
          AI 灵感工作台
        </div>

        <nav className="flex flex-1 items-center justify-center gap-1">
          {tabs.map((t) => {
            const active = isTabActive(location.pathname, t.to)
            return (
              <Button
                asChild
                key={t.to}
                variant="ghost"
                className={cn(
                  "h-9 rounded-full px-4",
                  active &&
                    "bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary",
                )}
              >
                <NavLink to={t.to}>{t.label}</NavLink>
              </Button>
            )
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={placeholder}
            className="hidden w-[280px] md:block"
          />

          <input
            ref={importInputRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={async (e) => {
              const file = e.target.files?.[0]
              if (!file) return
              try {
                setBackupBusy(true)
                const result = await importPromptsFromBackup(file)
                promptFilter.refreshTags()
                promptRefresh.refresh()
                alert(`导入完成：新增 ${result.added} 条，跳过 ${result.skipped} 条已存在记录。`)
              } catch (err) {
                alert(err instanceof Error ? err.message : "导入失败")
              } finally {
                setBackupBusy(false)
                // 允许重复选择同一个文件触发 onChange
                e.target.value = ""
              }
            }}
          />

          <Button
            variant="outline"
            className="hidden md:inline-flex"
            disabled={!inPromptSquare || backupBusy}
            onClick={async () => {
              try {
                setBackupBusy(true)
                await exportPromptsToBackup()
              } finally {
                setBackupBusy(false)
              }
            }}
          >
            导出备份
          </Button>
          <Button
            variant="outline"
            className="hidden md:inline-flex"
            disabled={!inPromptSquare || backupBusy}
            onClick={() => importInputRef.current?.click()}
          >
            导入备份
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            title={theme === "dark" ? "切换到亮色" : "切换到暗色"}
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>
    </header>
  )
}

