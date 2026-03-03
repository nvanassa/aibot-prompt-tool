import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"

type Theme = "light" | "dark"

type ThemeContextValue = {
  theme: Theme
  toggleTheme: () => void
  setTheme: (theme: Theme) => void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

const STORAGE_KEY = "aibot-theme"

function applyThemeClass(theme: Theme) {
  document.documentElement.classList.toggle("dark", theme === "dark")
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>("light")

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored === "dark" || stored === "light") {
      setThemeState(stored)
      applyThemeClass(stored)
      return
    }
    const prefersDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches
    const initial: Theme = prefersDark ? "dark" : "light"
    setThemeState(initial)
    applyThemeClass(initial)
  }, [])

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      setTheme: (t) => {
        setThemeState(t)
        localStorage.setItem(STORAGE_KEY, t)
        applyThemeClass(t)
      },
      toggleTheme: () => {
        const next: Theme = theme === "dark" ? "light" : "dark"
        setThemeState(next)
        localStorage.setItem(STORAGE_KEY, next)
        applyThemeClass(next)
      },
    }),
    [theme],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider")
  return ctx
}

