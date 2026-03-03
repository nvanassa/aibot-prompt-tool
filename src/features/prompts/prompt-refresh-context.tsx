import { createContext, useContext, useMemo, useState, type ReactNode } from "react"

type PromptRefreshContextValue = {
  refreshKey: number
  refresh: () => void
}

const PromptRefreshContext = createContext<PromptRefreshContextValue | null>(null)

export function PromptRefreshProvider({ children }: { children: ReactNode }) {
  const [refreshKey, setRefreshKey] = useState(0)
  const value = useMemo(
    () => ({ refreshKey, refresh: () => setRefreshKey((k) => k + 1) }),
    [refreshKey],
  )
  return (
    <PromptRefreshContext.Provider value={value}>
      {children}
    </PromptRefreshContext.Provider>
  )
}

export function usePromptRefresh() {
  const ctx = useContext(PromptRefreshContext)
  if (!ctx) throw new Error("usePromptRefresh must be used within PromptRefreshProvider")
  return ctx
}

