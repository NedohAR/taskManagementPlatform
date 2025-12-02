import { create } from 'zustand'
import { devtools, persist } from 'zustand/middleware'
import type { Tag } from '@/types'
import { api } from '@/lib/api'

interface TagStore {
  tags: Tag[]
  isLoading: boolean
  error: string | null

  loadTags: () => Promise<void>
  addTag: (tag: Omit<Tag, 'id'>) => Promise<void>
  updateTag: (id: string, updates: Partial<Omit<Tag, 'id'>>) => Promise<void>
  deleteTag: (id: string) => Promise<void>
  getTagById: (id: string) => Tag | undefined
}

export const useTagStore = create<TagStore>()(
  devtools(
    persist(
      (set, get) => ({
        tags: [],
        isLoading: false,
        error: null,

        loadTags: async () => {
          set({ isLoading: true, error: null })
          try {
            const tags = await api.getTags()
            set({ tags, isLoading: false })
          } catch (error) {
            set({
              error:
                error instanceof Error ? error.message : 'Failed to load tags',
              isLoading: false,
            })
          }
        },

        addTag: async (tagData) => {
          set({ isLoading: true, error: null })
          try {
            const newTag = await api.createTag(tagData)
            set((state) => ({
              tags: [...state.tags, newTag],
              isLoading: false,
            }))
          } catch (error) {
            set({
              error:
                error instanceof Error ? error.message : 'Failed to create tag',
              isLoading: false,
            })
            throw error
          }
        },

        updateTag: async (id, updates) => {
          set({ isLoading: true, error: null })
          try {
            const updatedTag = await api.updateTag(id, updates)
            set((state) => ({
              tags: state.tags.map((tag) => (tag.id === id ? updatedTag : tag)),
              isLoading: false,
            }))
          } catch (error) {
            set({
              error:
                error instanceof Error ? error.message : 'Failed to update tag',
              isLoading: false,
            })
            throw error
          }
        },

        deleteTag: async (id) => {
          set({ isLoading: true, error: null })
          try {
            await api.deleteTag(id)
            set((state) => ({
              tags: state.tags.filter((tag) => tag.id !== id),
              isLoading: false,
            }))
          } catch (error) {
            set({
              error:
                error instanceof Error ? error.message : 'Failed to delete tag',
              isLoading: false,
            })
            throw error
          }
        },

        getTagById: (id) => {
          return get().tags.find((tag) => tag.id === id)
        },
      }),
      {
        name: 'tag-storage',
      }
    ),
    { name: 'TagStore' }
  )
)
