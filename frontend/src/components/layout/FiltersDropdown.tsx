import { useRef, useMemo } from 'react'
import { Button } from '@/components/ui/Button'
import { Filter, X } from 'lucide-react'
import { TaskFilters } from '@/components/filters/TaskFilters'
import { useTaskStore } from '@/stores/taskStore'
import { useState } from 'react'

export function FiltersDropdown() {
  const { filters, clearFilters } = useTaskStore()
  const [isFiltersOpen, setIsFiltersOpen] = useState(false)
  const filterButtonRef = useRef<HTMLButtonElement>(null)

  const hasActiveFilters = useMemo(() => {
    return !!(
      filters.status?.length ||
      filters.priority?.length ||
      filters.search ||
      filters.dueDate
    )
  }, [filters])

  return (
    <div className="relative">
      <Button
        ref={filterButtonRef}
        onClick={() => setIsFiltersOpen(!isFiltersOpen)}
      >
        <Filter className="h-4 w-4 mr-2" />
        Filter
      </Button>

      {isFiltersOpen && (
        <>
          <div className="absolute right-0 top-full mt-2 w-96 bg-card border rounded-lg shadow-lg z-50 max-h-[calc(100vh-200px)] flex flex-col">
            <div className="p-4 border-b flex items-center justify-between flex-shrink-0">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Filter className="h-5 w-5" />
                Filters
              </h3>
              <div className="flex items-center gap-2">
                {hasActiveFilters && (
                  <Button variant="outline" size="sm" onClick={clearFilters}>
                    Clear
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsFiltersOpen(false)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <TaskFilters />
            </div>
          </div>
          <div
            className="fixed inset-0 bg-black/50 z-40"
            onClick={() => setIsFiltersOpen(false)}
          />
        </>
      )}
    </div>
  )
}

