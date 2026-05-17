import { clsx } from 'clsx'

const STATUS_STYLES = {
  waiting: {
    dot: 'bg-gray-500',
    text: 'text-gray-400',
    bg: 'bg-gray-500/10',
  },
  running: {
    dot: 'bg-status-running animate-pulse',
    text: 'text-status-running',
    bg: 'bg-status-running/10',
  },
  completed: {
    dot: 'bg-status-success',
    text: 'text-status-success',
    bg: 'bg-status-success/5',
  },
  failed: {
    dot: 'bg-status-error',
    text: 'text-status-error',
    bg: 'bg-status-error/10',
  },
}

export function WorkflowItem({ number, title, status, duration, onClick }) {
  const style = STATUS_STYLES[status] || STATUS_STYLES.waiting

  return (
    <div
      className={clsx(
        'p-3 rounded-lg cursor-pointer transition-all duration-200',
        'hover:bg-deep-space-hover border-l-2 border-transparent',
        'hover:border-accent-primary'
      )}
      onClick={onClick}
    >
      <div className="flex items-center gap-3">
        <div className={clsx('w-6 h-6 rounded-full flex items-center justify-center', style.bg)}>
          {status === 'completed' ? (
            <svg className="w-3 h-3 text-status-success" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
            </svg>
          ) : status === 'failed' ? (
            <span className="text-xs">!</span>
          ) : (
            <span className={clsx('w-2 h-2 rounded-full', style.dot)} />
          )}
        </div>
        <div>
          <span className={clsx('text-sm', status === 'waiting' ? 'text-gray-500' : 'text-white')}>
            {number}. {title}
          </span>
          {duration && (
            <p className={clsx('text-xs', style.text)}>{duration}</p>
          )}
        </div>
      </div>
    </div>
  )
}