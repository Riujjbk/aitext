import { clsx } from 'clsx'

const STATUS_STYLES = {
  waiting: {
    dot: 'bg-[#D4D0C8]',
    text: 'text-[#B8A99A]',
    bg: 'bg-transparent',
  },
  running: {
    dot: 'bg-cinnabar animate-pulse',
    text: 'text-cinnabar',
    bg: 'bg-cinnabar/10',
  },
  completed: {
    dot: 'bg-bamboo',
    text: 'text-bamboo',
    bg: 'bg-bamboo/10',
  },
  failed: {
    dot: 'bg-cinnabar',
    text: 'text-cinnabar',
    bg: 'bg-cinnabar/10',
  },
}

export function WorkflowItem({ number, title, status, duration, onClick }) {
  const style = STATUS_STYLES[status] || STATUS_STYLES.waiting

  return (
    <div
      className={clsx(
        'p-3 cursor-pointer transition-all duration-200',
        'border-l-2 border-transparent hover:bg-almond/50'
      )}
      style={{ borderLeftColor: status === 'completed' ? 'var(--bamboo)' : status === 'running' ? 'var(--cinnabar)' : 'transparent' }}
      onClick={onClick}
    >
      <div className="flex items-center gap-3">
        <div className={clsx('w-6 h-6 rounded-full flex items-center justify-center', style.bg)}>
          {status === 'completed' ? (
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="var(--bamboo)" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          ) : status === 'failed' ? (
            <span className="text-xs" style={{ color: 'var(--cinnabar)' }}>!</span>
          ) : (
            <span className={clsx('w-2 h-2 rounded-full', style.dot)} />
          )}
        </div>
        <div>
          <span className={clsx('text-sm', status === 'waiting' ? 'text-[#B8A99A]' : 'text-[#4A4A4A]')}>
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
