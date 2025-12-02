import { useTagStore } from '@/stores/tagStore'
import type { Tag } from '@/types'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface TagSelectorProps {
  selectedTags: Tag[]
  onChange: (tags: Tag[]) => void
}

export function TagSelector({ selectedTags, onChange }: TagSelectorProps) {
  const { tags } = useTagStore()

  const handleTagToggle = (tag: Tag) => {
    const isSelected = selectedTags.some((t) => t.id === tag.id)
    if (isSelected) {
      onChange(selectedTags.filter((t) => t.id !== tag.id))
    } else {
      onChange([...selectedTags, tag])
    }
  }

  return (
    <>
      <div className="space-y-2">
        <label className="text-sm font-medium block">Tags</label>
        <div className="flex gap-2">
          {tags.map((tag) => {
            const isSelected = selectedTags.some((t) => t.id === tag.id)
            return (
              <button
                key={tag.id}
                type="button"
                onClick={() => handleTagToggle(tag)}
                className={cn(
                  'flex-1 flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors',
                  !isSelected &&
                    'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                )}
                style={
                  isSelected
                    ? {
                        backgroundColor: `${tag.color}20`,
                        color: tag.color,
                        borderColor: tag.color,
                        borderWidth: '1px',
                        borderStyle: 'solid',
                      }
                    : {
                        borderColor: tag.color,
                        borderWidth: '1px',
                        borderStyle: 'solid',
                      }
                }
              >
                <div
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: tag.color }}
                />
                {tag.name}
              </button>
            )
          })}
        </div>
        {selectedTags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2">
            {selectedTags.map((tag) => (
              <span
                key={tag.id}
                className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium"
                style={{
                  backgroundColor: `${tag.color}20`,
                  color: tag.color,
                  borderColor: tag.color,
                  borderWidth: '1px',
                  borderStyle: 'solid',
                }}
              >
                <div
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: tag.color }}
                />
                {tag.name}
                <button
                  type="button"
                  onClick={() => handleTagToggle(tag)}
                  className="ml-1 hover:opacity-70"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>
    </>
  )
}
