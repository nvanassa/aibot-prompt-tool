import { Outlet } from "react-router-dom"

import { NavDataProvider } from "@/features/nav/nav-data-context"
import { StaticNavProvider } from "@/features/nav/static-nav-context"
import { PromptFilterProvider } from "@/features/prompts/prompt-filter-context"
import { PromptRefreshProvider } from "@/features/prompts/prompt-refresh-context"
import { AppHeader } from "@/layout/components/AppHeader"
import { AppSidebar } from "@/layout/components/AppSidebar"
import { SearchProvider } from "@/layout/search-context"
import { ThemeProvider } from "@/theme/theme-context"

export function Layout() {
  return (
    <NavDataProvider>
      <StaticNavProvider>
        <PromptRefreshProvider>
          <PromptFilterProvider>
            <ThemeProvider>
              <SearchProvider>
                <div className="min-h-screen bg-gradient-to-b from-background via-background to-muted/30 text-foreground">
                  <AppHeader />
                  <div className="mx-auto grid max-w-screen-2xl grid-cols-1 md:grid-cols-[240px_1fr]">
                    <AppSidebar />
                    <main className="min-h-[calc(100vh-4rem)] p-6 md:p-8">
                      <div className="rounded-2xl border border-border/60 bg-card/80 p-5 shadow-sm backdrop-blur-sm md:p-7">
                        <Outlet />
                      </div>
                    </main>
                  </div>
                </div>
              </SearchProvider>
            </ThemeProvider>
          </PromptFilterProvider>
        </PromptRefreshProvider>
      </StaticNavProvider>
    </NavDataProvider>
  )
}

