export function Badge({ children, className = '' }) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 text-xs border border-current ${className}`}
      style={{ color: 'var(--cinnabar)', borderColor: 'var(--cinnabar)', backgroundColor: 'rgba(201, 167, 167, 0.1)' }}
    >
      {children}
    </span>
  )
}
