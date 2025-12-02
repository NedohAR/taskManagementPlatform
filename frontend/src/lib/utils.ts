import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(d)
}

export function formatDateTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(d)
}

export function isOverdue(date: Date | string): boolean {
  const d = typeof date === 'string' ? new Date(date) : date
  return d < new Date() && d.toDateString() !== new Date().toDateString()
}

export type TimePeriod =
  | 'today'
  | 'tomorrow'
  | 'this-week'
  | 'next-week'
  | 'later'

export function getTimePeriod(dueDate?: string): TimePeriod | null {
  if (!dueDate) return null

  const date = new Date(dueDate)
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)

  const taskDate = new Date(date.getFullYear(), date.getMonth(), date.getDate())

  if (taskDate.getTime() === today.getTime()) {
    return 'today'
  }

  if (taskDate.getTime() === tomorrow.getTime()) {
    return 'tomorrow'
  }

  const weekStart = new Date(today)
  weekStart.setDate(today.getDate() - today.getDay())
  const weekEnd = new Date(weekStart)
  weekEnd.setDate(weekStart.getDate() + 7)

  const dayAfterTomorrow = new Date(tomorrow)
  dayAfterTomorrow.setDate(tomorrow.getDate() + 1)

  if (taskDate >= dayAfterTomorrow && taskDate < weekEnd) {
    return 'this-week'
  }

  const nextWeekStart = new Date(weekEnd)
  const nextWeekEnd = new Date(nextWeekStart)
  nextWeekEnd.setDate(nextWeekStart.getDate() + 7)

  if (taskDate >= nextWeekStart && taskDate < nextWeekEnd) {
    return 'next-week'
  }

  if (taskDate >= nextWeekEnd) {
    return 'later'
  }

  if (taskDate < today) {
    return 'today'
  }

  return null
}

export function getDateForTimePeriod(period: TimePeriod): Date {
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())

  switch (period) {
    case 'today':
      return today
    case 'tomorrow':
      const tomorrow = new Date(today)
      tomorrow.setDate(tomorrow.getDate() + 1)
      return tomorrow
    case 'this-week':
      const thisWeekDate = new Date(today)
      const dayAfterTomorrow = new Date(today)
      dayAfterTomorrow.setDate(today.getDate() + 2)

      const weekStart = new Date(today)
      weekStart.setDate(today.getDate() - today.getDay())
      const weekEnd = new Date(weekStart)
      weekEnd.setDate(weekStart.getDate() + 7)

      if (dayAfterTomorrow < weekEnd) {
        thisWeekDate.setTime(dayAfterTomorrow.getTime())
      } else {
        thisWeekDate.setDate(weekEnd.getDate() - 2)
      }
      return thisWeekDate
    case 'next-week':
      const nextWeekStart = new Date(today)
      nextWeekStart.setDate(today.getDate() - today.getDay() + 10)
      return nextWeekStart
    case 'later':
      const later = new Date(today)
      later.setDate(today.getDate() + 14)
      return later
  }
}
