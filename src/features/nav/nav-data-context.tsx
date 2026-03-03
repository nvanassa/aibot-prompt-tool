import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"

import type { NavData } from "@/features/nav/types"

type NavDataContextValue = {
  data: NavData | null
  loading: boolean
  error: string | null
}

const NavDataContext = createContext<NavDataContextValue | null>(null)

export function NavDataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<NavData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    async function run() {
      try {
        setLoading(true)
        setError(null)
        const res = await fetch("/data/nav_data.json")
        if (!res.ok) throw new Error(`加载 nav_data.json 失败：${res.status}`)
        const json = (await res.json()) as NavData
        if (!cancelled) setData(json)
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "未知错误")
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    run()
    return () => {
      cancelled = true
    }
  }, [])

  const value = useMemo(() => ({ data, loading, error }), [data, loading, error])
  return <NavDataContext.Provider value={value}>{children}</NavDataContext.Provider>
}

export function useNavData() {
  const ctx = useContext(NavDataContext)
  if (!ctx) throw new Error("useNavData must be used within NavDataProvider")
  return ctx
}

