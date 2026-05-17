import { clsx } from 'clsx'

export function Input({
  label,
  error,
  className,
  ...props
}) {
  return (
    <div className="space-y-1">
      {label && (
        <label className="block text-sm font-medium text-gray-200">
          {label}
        </label>
      )}
      <input
        className={clsx(
          'w-full px-4 py-2.5 rounded-lg',
          'bg-deep-space-elevated border border-white/10',
          'text-white placeholder-gray-500',
          'focus:outline-none focus:ring-2 focus:ring-accent-primary/50 focus:border-accent-primary',
          'transition-all duration-200',
          error && 'border-status-error',
          className
        )}
        {...props}
      />
      {error && (
        <p className="text-sm text-status-error">{error}</p>
      )}
    </div>
  )
}