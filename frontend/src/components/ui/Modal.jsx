import { useEffect } from 'react'
import { clsx } from 'clsx'

export function Modal({ children, onClose }) {
  useEffect(() => {
    const handleEsc = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', handleEsc)
    return () => document.removeEventListener('keydown', handleEsc)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative bg-deep-space-elevated rounded-xl p-6 shadow-2xl max-w-md w-full mx-4 animate-in">
        {children}
      </div>
    </div>
  )
}
