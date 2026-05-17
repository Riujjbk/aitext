import { clsx } from 'clsx'

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  className,
  ...props
}) {
  const variants = {
    primary: 'bg-accent-primary text-deep-space-void hover:bg-accent-primary/90',
    secondary: 'bg-deep-space-elevated text-white hover:bg-deep-space-hover',
    ghost: 'bg-transparent text-white hover:bg-deep-space-hover',
    danger: 'bg-status-error text-white hover:bg-status-error/90',
  }

  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
  }

  return (
    <button
      className={clsx(
        'rounded-lg font-medium transition-all duration-200',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        'focus:outline-none focus:ring-2 focus:ring-accent-primary/50',
        variants[variant],
        sizes[size],
        className
      )}
      disabled={isLoading}
      {...props}
    >
      {isLoading ? (
        <span className="flex items-center gap-2">
          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          处理中...
        </span>
      ) : children}
    </button>
  )
}