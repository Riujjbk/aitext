import { clsx } from 'clsx'

export function AIPanel({
  agentName = '待启',
  status = 'idle',
  tokenUsed = 0,
  logs = [],
  imageProgress = 0,
  currentStep = 0,
  imageCount = 0,
  totalImages = 5,
  onSkip,
  onAbort,
}) {
  // 步骤名称映射
  const stepNames = ['', '生成标题', '规划大纲', '撰写正文', '分析配图', '生成配图', '图文合成']

  // 格式化日志时间
  const formatLogTime = (timestamp) => {
    const date = new Date(timestamp)
    return date.toLocaleTimeString('zh-CN', { hour12: false })
  }

  return (
    <aside className="w-72 flex flex-col h-full border-l border-[#E8E4DE]" style={{ background: 'var(--almond, #F0EBE3)' }}>
      {/* Header */}
      <div className="p-6 border-b border-[#E8E4DE]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 border border-[#D4D0C8] flex items-center justify-center" style={{ background: 'white' }}>
            <svg className="w-5 h-5" style={{ color: 'var(--bamboo, #8FA58F)' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
              <circle cx="12" cy="12" r="3"/>
              <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>
            </svg>
          </div>
          <div>
            <p className="text-sm font-serif" style={{ color: 'var(--ink, #4A4A4A)' }}>创作助手</p>
            <p className="text-xs" style={{ color: 'var(--tea, #B8A99A)' }}>
              {status === 'running' ? '执笔修辞中...' : '静候差遣'}
            </p>
          </div>
        </div>
      </div>

      {/* Status */}
      <div className="p-6 border-b border-[#E8E4DE]">
        <div className="flex items-center gap-2 mb-3">
          <span
            className="w-2 h-2 rounded-full"
            style={{ background: status === 'running' ? 'var(--bamboo)' : 'var(--tea)' }}
          />
          <span className="text-sm" style={{ color: 'var(--ink)' }}>{agentName}</span>
        </div>
        <div className="h-1" style={{ background: 'var(--mist, #B8C4C4)' }}>
          <div
            className="h-full transition-all duration-300"
            style={{
              background: 'var(--bamboo)',
              width: status === 'running' ? '60%' : '100%'
            }}
          />
        </div>
      </div>

      {/* Progress Info */}
      <div className="p-6 border-b border-[#E8E4DE]">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs tracking-widest" style={{ color: 'var(--tea)' }}>创作进度</span>
          <span className="text-xs" style={{ color: 'var(--bamboo)' }}>
            {currentStep}/6
          </span>
        </div>
        <div className="space-y-2 mb-4">
          {stepNames.slice(1).map((name, index) => (
            <div
              key={index}
              className="flex items-center gap-2 text-xs"
            >
              <div
                className="w-4 h-4 border flex items-center justify-center text-xs"
                style={{
                  background: index + 1 < currentStep ? 'var(--bamboo)' : index + 1 === currentStep ? 'var(--bamboo)' : 'white',
                  borderColor: index + 1 <= currentStep ? 'var(--bamboo)' : '#D4D0C8',
                  color: index + 1 <= currentStep ? 'white' : 'var(--tea)'
                }}
              >
                {index + 1 < currentStep ? '✓' : index + 1}
              </div>
              <span style={{ color: index + 1 === currentStep ? 'var(--ink)' : 'var(--tea)' }}>
                {name}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Image Progress */}
      {imageProgress > 0 && (
        <div className="p-6 border-b border-[#E8E4DE]">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs tracking-widest" style={{ color: 'var(--tea)' }}>配图进度</span>
            <span className="text-xs" style={{ color: 'var(--tea)' }}>{imageProgress}%</span>
          </div>
          <div className="h-2 bg-[#E8E4DE] mb-2">
            <div
              className="h-full transition-all duration-300"
              style={{
                background: 'linear-gradient(90deg, var(--bamboo), var(--cinnabar))',
                width: `${imageProgress}%`
              }}
            />
          </div>
          <p className="text-xs text-center" style={{ color: 'var(--tea)' }}>
            {imageCount}/{totalImages} 张图片已完成
          </p>
        </div>
      )}

      {/* Logs */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs tracking-widest" style={{ color: 'var(--tea)' }}>创作日志</span>
          {logs.length > 3 && (
            <button className="text-xs" style={{ color: 'var(--tea)' }}>展开</button>
          )}
        </div>
        <div className="space-y-3 text-sm">
          {logs.length === 0 ? (
            <div className="flex items-start gap-2">
              <span style={{ color: 'var(--tea)' }}>暂无日志</span>
            </div>
          ) : (
            logs.map((log, i) => (
              <div key={i} className="flex items-start gap-2">
                <span style={{ color: 'var(--tea)' }}>·</span>
                <span style={{ color: 'var(--ink)' }}>{log}</span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="p-6 border-t border-[#E8E4DE] flex gap-2">
        {onSkip && (
          <button
            onClick={onSkip}
            className="flex-1 text-sm border border-[#D4D0C8] bg-white px-4 py-2 hover:bg-[#E8E4DE] transition-colors"
            style={{ color: 'var(--ink)' }}
          >
            跳过
          </button>
        )}
        {onAbort && (
          <button
            onClick={onAbort}
            className="flex-1 text-sm border border-[#D4D0C8] bg-white px-4 py-2 hover:bg-cinnabar/10 transition-colors"
            style={{ color: 'var(--cinnabar)' }}
          >
            作罢
          </button>
        )}
      </div>
    </aside>
  )
}
