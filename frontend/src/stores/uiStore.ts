import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type BoardViewMode = 'time' | 'status'

interface UIStore {
  isDarkMode: boolean
  sidebarOpen: boolean
  boardViewMode: BoardViewMode
  toggleDarkMode: () => void
  setSidebarOpen: (open: boolean) => void
  setBoardViewMode: (mode: BoardViewMode) => void
}

export const useUIStore = create<UIStore>()(
  persist(
    (set) => ({
      isDarkMode: false,
      sidebarOpen: true,
      boardViewMode: 'time',

      toggleDarkMode: () => {
        set((state) => {
          const newValue = !state.isDarkMode
          if (newValue) {
            document.documentElement.classList.add('dark')
          } else {
            document.documentElement.classList.remove('dark')
          }
          return { isDarkMode: newValue }
        })
      },

      setSidebarOpen: (open) => {
        set({ sidebarOpen: open })
      },

      setBoardViewMode: (mode) => {
        set({ boardViewMode: mode })
      },
    }),
    {
      name: 'ui-storage',
      onRehydrateStorage: () => (state) => {
        if (state?.isDarkMode) {
          document.documentElement.classList.add('dark')
        }
      },
    }
  )
)
