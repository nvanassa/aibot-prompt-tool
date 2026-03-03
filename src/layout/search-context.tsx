import { createContext, useContext, useMemo, useState, type ReactNode } from "react"

type SearchContextValue = {
  query: string
  setQuery: (value: string) => void
  placeholder: string
  setPlaceholder: (value: string) => void
}

const SearchContext = createContext<SearchContextValue | null>(null)

export function SearchProvider({ children }: { children: ReactNode }) {
  const [query, setQuery] = useState("")
  const [placeholder, setPlaceholder] = useState("搜索当前模块…")

  const value = useMemo(
    () => ({ query, setQuery, placeholder, setPlaceholder }),
    [query, placeholder],
  )

  return <SearchContext.Provider value={value}>{children}</SearchContext.Provider>
}

export function useSearchContext() {
  const ctx = useContext(SearchContext)
  if (!ctx) throw new Error("useSearchContext must be used within SearchProvider")
  return ctx
}

