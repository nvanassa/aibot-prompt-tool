import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react"

import { getAllTags } from "@/db"

type PromptFilterContextValue = {
  tags: string[]
  selectedTag: string
  setSelectedTag: (tag: string) => void
  refreshTags: () => void
}

const PromptFilterContext = createContext<PromptFilterContextValue | null>(null)

export function PromptFilterProvider({ children }: { children: ReactNode }) {
  const [tags, setTags] = useState<string[]>([])
  const [selectedTag, setSelectedTag] = useState<string>("全部")
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    let cancelled = false
    async function run() {
      const t = await getAllTags()
      if (!cancelled) setTags(t)
    }
    run()
    return () => {
      cancelled = true
    }
  }, [refreshKey])

  const value = useMemo<PromptFilterContextValue>(
    () => ({
      tags,
      selectedTag,
      setSelectedTag,
      refreshTags: () => setRefreshKey((k) => k + 1),
    }),
    [tags, selectedTag],
  )

  return (
    <PromptFilterContext.Provider value={value}>
      {children}
    </PromptFilterContext.Provider>
  )
}

export function usePromptFilter() {
  const ctx = useContext(PromptFilterContext)
  if (!ctx) throw new Error("usePromptFilter must be used within PromptFilterProvider")
  return ctx
}

