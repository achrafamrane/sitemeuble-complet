import { useState, useEffect } from "react"

const SEARCH_HISTORY_KEY = "search_history"
const MAX_HISTORY_ITEMS = 5

export function useSearchHistory() {
  const [history, setHistory] = useState<string[]>([])

  useEffect(() => {
    // Load history from localStorage
    try {
      const stored = localStorage.getItem(SEARCH_HISTORY_KEY)
      if (stored) {
        setHistory(JSON.parse(stored))
      }
    } catch (error) {
      console.error("Failed to load search history:", error)
    }
  }, [])

  const addToHistory = (searchTerm: string) => {
    if (!searchTerm.trim()) return

    setHistory((prev) => {
      // Remove if already exists and add to beginning
      const filtered = prev.filter((item) => item.toLowerCase() !== searchTerm.toLowerCase())
      const newHistory = [searchTerm, ...filtered].slice(0, MAX_HISTORY_ITEMS)

      // Save to localStorage
      try {
        localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(newHistory))
      } catch (error) {
        console.error("Failed to save search history:", error)
      }

      return newHistory
    })
  }

  const clearHistory = () => {
    setHistory([])
    try {
      localStorage.removeItem(SEARCH_HISTORY_KEY)
    } catch (error) {
      console.error("Failed to clear search history:", error)
    }
  }

  const removeFromHistory = (searchTerm: string) => {
    setHistory((prev) => {
      const newHistory = prev.filter((item) => item !== searchTerm)
      try {
        localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(newHistory))
      } catch (error) {
        console.error("Failed to update search history:", error)
      }
      return newHistory
    })
  }

  return {
    history,
    addToHistory,
    clearHistory,
    removeFromHistory,
  }
}

