import { clsx } from 'clsx'

/**
 * 输入框组件
 * 样式参考 frontend1，保持文渊阁配色
 */
export function Input({
  label,
  error,
  className,
  ...props
}) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label className="block text-sm font-medium" style={{ color: 'var(--ink)' }}>
          {label}
        </label>
      )}
      <input
        className={clsx(
          'w-full px-4 py-3 border rounded-lg',
          'bg-white text-base',
          'focus:outline-none focus:border-bamboo focus:ring-2 focus:ring-bamboo/10',
          'transition-all duration-200',
          error ? 'border-cinnabar' : 'border-[#D4D0C8]',
          className
        )}
        style={{ color: 'var(--ink)' }}
        {...props}
      />
      {error && (
        <p className="text-sm" style={{ color: 'var(--cinnabar)' }}>{error}</p>
      )}
    </div>
  )
}

/**
 * 文本域组件
 */
export function Textarea({
  label,
  error,
  className,
  rows = 4,
  ...props
}) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label className="block text-sm font-medium" style={{ color: 'var(--ink)' }}>
          {label}
        </label>
      )}
      <textarea
        className={clsx(
          'w-full px-4 py-3 border rounded-lg resize-none',
          'bg-white text-base',
          'focus:outline-none focus:border-bamboo focus:ring-2 focus:ring-bamboo/10',
          'transition-all duration-200',
          error ? 'border-cinnabar' : 'border-[#D4D0C8]',
          className
        )}
        style={{ color: 'var(--ink)' }}
        rows={rows}
        {...props}
      />
      {error && (
        <p className="text-sm" style={{ color: 'var(--cinnabar)' }}>{error}</p>
      )}
    </div>
  )
}

/**
 * 选择框组件
 */
export function Select({
  label,
  error,
  className,
  children,
  ...props
}) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label className="block text-sm font-medium" style={{ color: 'var(--ink)' }}>
          {label}
        </label>
      )}
      <select
        className={clsx(
          'w-full px-4 py-3 border rounded-lg',
          'bg-white text-base',
          'focus:outline-none focus:border-bamboo focus:ring-2 focus:ring-bamboo/10',
          'transition-all duration-200',
          'cursor-pointer',
          error ? 'border-cinnabar' : 'border-[#D4D0C8]',
          className
        )}
        style={{ color: 'var(--ink)' }}
        {...props}
      >
        {children}
      </select>
      {error && (
        <p className="text-sm" style={{ color: 'var(--cinnabar)' }}>{error}</p>
      )}
    </div>
  )
}
