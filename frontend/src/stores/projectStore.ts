import { create } from 'zustand'
import { devtools, persist } from 'zustand/middleware'
import type { Project } from '@/types'
import { api } from '@/lib/api'

interface ProjectStore {
  projects: Project[]
  selectedProjectId: string | null
  isLoading: boolean
  error: string | null

  loadProjects: () => Promise<void>
  addProject: (
    project: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>
  ) => Promise<void>
  updateProject: (id: string, updates: Partial<Project>) => Promise<void>
  deleteProject: (id: string) => Promise<void>
  setSelectedProject: (id: string | null) => void
  getProjectById: (id: string) => Project | undefined
}

export const useProjectStore = create<ProjectStore>()(
  devtools(
    persist(
      (set, get) => ({
        projects: [],
        selectedProjectId: null,
        isLoading: false,
        error: null,

        loadProjects: async () => {
          set({ isLoading: true, error: null })
          try {
            const projects = await api.getProjects()
            set({ projects, isLoading: false })
            if (projects.length > 0 && !get().selectedProjectId) {
              set({ selectedProjectId: projects[0].id })
            }
          } catch (error) {
            set({
              error:
                error instanceof Error
                  ? error.message
                  : 'Failed to load projects',
              isLoading: false,
            })
          }
        },

        addProject: async (projectData) => {
          set({ isLoading: true, error: null })
          try {
            const newProject = await api.createProject(projectData)
            set((state) => ({
              projects: [...state.projects, newProject],
              selectedProjectId: state.selectedProjectId || newProject.id,
              isLoading: false,
            }))
          } catch (error) {
            set({
              error:
                error instanceof Error
                  ? error.message
                  : 'Failed to create project',
              isLoading: false,
            })
            throw error
          }
        },

        updateProject: async (id, updates) => {
          set({ isLoading: true, error: null })
          try {
            const updatedProject = await api.updateProject(id, updates)
            set((state) => ({
              projects: state.projects.map((project) =>
                project.id === id ? updatedProject : project
              ),
              isLoading: false,
            }))
          } catch (error) {
            set({
              error:
                error instanceof Error
                  ? error.message
                  : 'Failed to update project',
              isLoading: false,
            })
            throw error
          }
        },

        deleteProject: async (id) => {
          set({ isLoading: true, error: null })
          try {
            await api.deleteProject(id)
            set((state) => {
              const remainingProjects = state.projects.filter(
                (project) => project.id !== id
              )
              return {
                projects: remainingProjects,
                selectedProjectId:
                  state.selectedProjectId === id
                    ? remainingProjects[0]?.id || null
                    : state.selectedProjectId,
                isLoading: false,
              }
            })
          } catch (error) {
            set({
              error:
                error instanceof Error
                  ? error.message
                  : 'Failed to delete project',
              isLoading: false,
            })
            throw error
          }
        },

        setSelectedProject: (id) => {
          set({ selectedProjectId: id })
        },

        getProjectById: (id) => {
          return get().projects.find((project) => project.id === id)
        },
      }),
      {
        name: 'project-storage',
        partialize: (state) => ({
          selectedProjectId: state.selectedProjectId,
        }),
      }
    ),
    { name: 'ProjectStore' }
  )
)
