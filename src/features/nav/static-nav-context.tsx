import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"

import { useNavData } from "@/features/nav/nav-data-context"

export type StaticModuleId = "nav" | "image" | "video" | "file"

const moduleCategoryIds: Record<StaticModuleId, string[]> = {
  nav: ["ai-chat", "ai-agent", "ai-writing"],
  image: ["ai-image"],
  video: ["ai-video"],
  file: ["ai-office"],
}

export function getCategoryIdsForModule(moduleId: StaticModuleId) {
  return moduleCategoryIds[moduleId]
}

type StaticNavContextValue = {
  selectedCategoryIdByModule: Record<StaticModuleId, string>
  setSelectedCategoryId: (moduleId: StaticModuleId, categoryId: string) => void
}

const StaticNavContext = createContext<StaticNavContextValue | null>(null)

export function StaticNavProvider({ children }: { children: ReactNode }) {
  const { data } = useNavData()

  const [selectedCategoryIdByModule, setSelectedCategoryIdByModule] = useState<
    Record<StaticModuleId, string>
  >({
    nav: moduleCategoryIds.nav[0],
    image: moduleCategoryIds.image[0],
    video: moduleCategoryIds.video[0],
    file: moduleCategoryIds.file[0],
  })

  // 当 nav_data.json 更新或首次加载时，确保默认值一定存在于数据中
  useEffect(() => {
    if (!data) return
    const existingIds = new Set(data.categories.map((c) => c.id))
    setSelectedCategoryIdByModule((prev) => {
      const next = { ...prev }
      ;(Object.keys(moduleCategoryIds) as StaticModuleId[]).forEach((m) => {
        const preferred = prev[m]
        if (existingIds.has(preferred)) return
        const firstAvailable = moduleCategoryIds[m].find((id) =>
          existingIds.has(id),
        )
        if (firstAvailable) next[m] = firstAvailable
      })
      return next
    })
  }, [data])

  const value = useMemo<StaticNavContextValue>(
    () => ({
      selectedCategoryIdByModule,
      setSelectedCategoryId: (moduleId, categoryId) =>
        setSelectedCategoryIdByModule((prev) => ({
          ...prev,
          [moduleId]: categoryId,
        })),
    }),
    [selectedCategoryIdByModule],
  )

  return <StaticNavContext.Provider value={value}>{children}</StaticNavContext.Provider>
}

export function useStaticNav() {
  const ctx = useContext(StaticNavContext)
  if (!ctx) throw new Error("useStaticNav must be used within StaticNavProvider")
  return ctx
}

