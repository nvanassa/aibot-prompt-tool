import { useEffect, useMemo } from "react"

import { Badge } from "@/components/ui/badge"
import { ToolCard } from "@/features/nav/ToolCard"
import { useNavData } from "@/features/nav/nav-data-context"
import {
  getCategoryIdsForModule,
  type StaticModuleId,
  useStaticNav,
} from "@/features/nav/static-nav-context"
import type { NavCategory, NavItem } from "@/features/nav/types"
import { useSearchContext } from "@/layout/search-context"

function includesQuery(value: string, query: string) {
  return value.toLowerCase().includes(query)
}

function flattenCategory(category: NavCategory) {
  return category.subCategories.flatMap((s) =>
    s.items.map((i) => ({ item: i, subCategoryName: s.name })),
  )
}

export function StaticNavModulePage({ moduleId }: { moduleId: StaticModuleId }) {
  const { data, loading, error } = useNavData()
  const { selectedCategoryIdByModule } = useStaticNav()
  const { query, setPlaceholder } = useSearchContext()

  useEffect(() => {
    setPlaceholder("搜索工具名称或描述…")
  }, [setPlaceholder])

  const normalizedQuery = query.trim().toLowerCase()

  const categories: NavCategory[] = useMemo(() => {
    if (!data) return []
    const wanted = new Set(getCategoryIdsForModule(moduleId))
    return data.categories.filter((c) => wanted.has(c.id))
  }, [data, moduleId])

  const selectedCategory = useMemo(() => {
    const selectedId = selectedCategoryIdByModule[moduleId]
    return categories.find((c) => c.id === selectedId) ?? categories[0]
  }, [categories, moduleId, selectedCategoryIdByModule])

  const searchResults: Array<{
    item: NavItem
    meta: string
  }> = useMemo(() => {
    if (!normalizedQuery) return []
    const out: Array<{ item: NavItem; meta: string }> = []

    for (const c of categories) {
      for (const { item, subCategoryName } of flattenCategory(c)) {
        const hay = `${item.title} ${item.desc}`
        if (!includesQuery(hay, normalizedQuery)) continue
        out.push({ item, meta: `${c.name} · ${subCategoryName}` })
      }
    }
    return out
  }, [categories, normalizedQuery])

  if (loading) {
    return <div className="text-sm text-muted-foreground">正在加载导航数据…</div>
  }

  if (error) {
    return (
      <div className="rounded-lg border bg-card p-4 text-sm">
        <div className="font-medium">导航数据加载失败</div>
        <div className="mt-1 text-muted-foreground">{error}</div>
      </div>
    )
  }

  if (!data || categories.length === 0) {
    return (
      <div className="rounded-lg border bg-card p-6 text-sm text-muted-foreground">
        当前模块暂无可用分类数据。
      </div>
    )
  }

  if (normalizedQuery) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <div className="text-sm text-muted-foreground">搜索结果</div>
          <Badge variant="secondary">{searchResults.length}</Badge>
        </div>

        {searchResults.length === 0 ? (
          <div className="rounded-lg border bg-card p-6 text-sm text-muted-foreground">
            未找到匹配结果，请换个关键词。
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {searchResults.map((r) => (
              <ToolCard key={r.item.id} item={r.item} meta={r.meta} />
            ))}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          {selectedCategory?.name}
        </h1>
        <div className="mt-2 text-sm text-muted-foreground">
          浏览并打开工具外链（只读模式）。
        </div>
      </div>

      {selectedCategory?.subCategories.map((sc) => (
        <section key={sc.name} className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-foreground">
              {sc.name}
            </h2>
            <div className="text-xs text-muted-foreground">
              {sc.items.length} 个工具
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {sc.items.map((item) => (
              <ToolCard key={item.id} item={item} />
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

