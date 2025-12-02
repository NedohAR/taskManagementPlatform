interface AlertMessageProps {
  error: string | null
  success: string | null
}

export function AlertMessage({ error, success }: AlertMessageProps) {
  if (!error && !success) return null

  return (
    <div
      className={`p-3 rounded-md text-sm ${
        error
          ? 'bg-destructive/10 border border-destructive text-destructive'
          : 'bg-green-500/10 border border-green-500 text-green-600'
      }`}
    >
      {error || success}
    </div>
  )
}

