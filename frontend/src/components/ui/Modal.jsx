import { useEffect } from 'react'
import { clsx } from 'clsx'

/**
 * 模态框组件
 * 样式参考 frontend1 的 Ant Design Modal，保持文渊阁配色
 */
export function Modal({ children, onClose, title, className }) {
  useEffect(() => {
    const handleEsc = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', handleEsc)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleEsc)
      document.body.style.overflow = ''
    }
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* 遮罩 */}
      <div
        className="absolute inset-0 bg-black/30 backdrop-blur-sm"
        onClick={onClose}
      />
      {/* 内容 */}
      <div
        className={clsx(
          'relative bg-white rounded-xl shadow-xl max-w-lg w-full mx-4',
          'animate-in',
          className
        )}
      >
        {/* 标题栏 */}
        {title && (
          <div className="px-6 py-4 border-b border-[#E8E4DE]">
            <h3 className="font-serif text-lg" style={{ color: 'var(--ink)' }}>
              {title}
            </h3>
          </div>
        )}
        {/* 内容 */}
        <div className="p-6">
          {children}
        </div>
      </div>
    </div>
  )
}
