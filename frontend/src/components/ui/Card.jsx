import { clsx } from 'clsx'

/**
 * 卡片组件
 * 样式参考 frontend1，保持文渊阁配色
 */
export function Card({ children, className, hover = false, ...props }) {
  return (
    <div
      className={clsx(
        'bg-white border border-[#E8E4DE] rounded-xl',
        'transition-all duration-200',
        hover && 'hover:shadow-lg hover:-translate-y-0.5 cursor-pointer',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}
