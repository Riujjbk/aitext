import { clsx } from 'clsx'

/**
 * 按钮组件
 * 样式参考 frontend1 的 Ant Design 风格，保持文渊阁配色
 */
export function Button({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  className,
  disabled,
  ...props
}) {
  // primary 使用竹青渐变
  const variants = {
    primary: `
      bg-gradient-to-r from-bamboo to-[#6B9B6B]
      text-white border-none
      shadow-md hover:shadow-lg
      hover:-translate-y-0.5 hover:opacity-95
      active:translate-y-0
      disabled:opacity-50 disabled:cursor-not-allowed
      disabled:from-[#D4D0C8] disabled:to-[#C4C4C4]
      disabled:shadow-none
    `,
    secondary: `
      bg-white text-ink border-[#D4D0C8]
      hover:bg-almond hover:-translate-y-0.5
      hover:shadow-md
      active:translate-y-0
      disabled:opacity-50 disabled:cursor-not-allowed
    `,
    ghost: `
      bg-transparent text-ink
      border-transparent
      hover:bg-almond/50 hover:-translate-y-0.5
      disabled:opacity-50 disabled:cursor-not-allowed
    `,
    danger: `
      bg-cinnabar/10 text-cinnabar border-cinnabar/30
      hover:bg-cinnabar/20 hover:-translate-y-0.5
      disabled:opacity-50 disabled:cursor-not-allowed
    `,
  }

  const sizes = {
    sm: 'h-8 px-3 text-sm rounded-md',
    md: 'h-10 px-4 text-sm rounded-lg',
    lg: 'h-12 px-6 text-base rounded-lg',
  }

  return (
    <button
      className={clsx(
        `
        border font-medium
        tracking-wide
        transition-all duration-200 ease-out
        focus:outline-none focus:ring-2 focus:ring-bamboo/30
        flex items-center justify-center gap-2
        select-none
        `,
        variants[variant],
        sizes[size],
        className
      )}
      disabled={isLoading || disabled}
      {...props}
    >
      {isLoading ? (
        <>
          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
              fill="none"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
          <span>处理中...</span>
        </>
      ) : children}
    </button>
  )
}
