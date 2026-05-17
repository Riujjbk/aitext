import { clsx } from 'clsx'

export function AIPanel({ agentName, status, tokenUsed, logs, streamingText }) {
  return (
    <div className="w-80 bg-deep-space-secondary p-4">
      <h3 className="text-sm font-semibold text-gray-400 mb-4">AI Agent 状态</h3>

      {/* Current Agent */}
      <div className="mb-4">
        <label className="text-xs text-gray-500">当前 Agent</label>
        <div className={clsx(
          'p-3 rounded-lg mt-1',
          status === 'running' ? 'bg-status-running/10 border border-status-running/30' : 'bg-deep-space-elevated'
        )}>
          <p className="text-sm font-medium text-white">
            {agentName || '等待中'}
          </p>
          <p className={clsx(
            'text-xs mt-1',
            status === 'running' ? 'text-status-running' : 'text-gray-500'
          )}>
            {status === 'running' ? '运行中...' : '空闲'}
          </p>
        </div>
      </div>

      {/* Token */}
      <div className="mb-4">
        <label className="text-xs text-gray-500">Token 消耗</label>
        <div className="bg-deep-space-elevated p-3 rounded-lg mt-1">
          <div className="flex items-center gap-2">
            <div className="flex-1 h-2 bg-gray-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-accent-primary transition-all duration-300"
                style={{ width: `${Math.min((tokenUsed / 4000) * 100, 100)}%` }}
              />
            </div>
            <span className="text-sm text-white">{tokenUsed || 0}</span>
          </div>
          <p className="text-xs text-gray-500 mt-1">输入 0 / 输出 {tokenUsed || 0}</p>
        </div>
      </div>

      {/* Logs */}
      <div className="mb-4">
        <label className="text-xs text-gray-500">任务日志</label>
        <div className="bg-deep-space-elevated p-3 rounded-lg mt-1 h-40 overflow-y-auto font-mono text-xs">
          {logs.length === 0 ? (
            <p className="text-gray-500">暂无日志</p>
          ) : (
            logs.map((log, i) => (
              <p key={i} className="text-gray-300 mb-1">{log}</p>
            ))
          )}
        </div>
      </div>

      {/* Streaming */}
      {streamingText && (
        <div>
          <label className="text-xs text-gray-500">流式输出</label>
          <div className="bg-deep-space-elevated p-3 rounded-lg mt-1">
            <p className="text-sm text-white whitespace-pre-wrap">
              {streamingText}
              <span className="animate-pulse">▋</span>
            </p>
          </div>
        </div>
      )}
    </div>
  )
}