import { clsx } from 'clsx'

export function Card({ children, className, hover = false, ...props }) {
  return (
    <div
      className={clsx(
        'rounded-xl bg-deep-space-elevated p-5',
        'border border-white/6',
        'transition-all duration-200',
        hover && 'hover:bg-deep-space-hover hover:-translate-y-1 hover:shadow-lg cursor-pointer',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}
