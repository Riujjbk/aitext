/**
 * SSE (Server-Sent Events) 工具函数
 * 参考 frontend1/src/utils/sse.ts 实现
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

/**
 * SSE 消息类型
 * @typedef {Object} SSEMessage
 * @property {string} type - 消息类型
 * @property {any} [data] - 消息数据
 */

/**
 * SSE 连接选项
 * @typedef {Object} SSEOptions
 * @property {(message: SSEMessage) => void} onMessage - 消息处理回调
 * @property {(error: Event) => void} [onError] - 错误处理回调
 * @property {() => void} [onComplete] - 连接关闭回调
 */

/**
 * 建立 SSE 连接
 * @param {string} taskId - 任务ID
 * @param {SSEOptions} options - 连接选项
 * @returns {EventSource} EventSource 实例
 */
export const connectSSE = (taskId, options) => {
  const { onMessage, onError, onComplete } = options
  const url = `${API_BASE_URL}/api/projects/${taskId}/events`

  const eventSource = new EventSource(url)

  eventSource.onopen = () => {
    console.log('[SSE] Connected to', url)
  }

  eventSource.onmessage = (event) => {
    try {
      console.log('[SSE] Received message:', event.data)
      const message = JSON.parse(event.data)
      onMessage(message)

      // 完成后自动关闭
      if (message.type === 'ALL_COMPLETE' || message.type === 'ERROR') {
        eventSource.close()
        onComplete?.()
      }
    } catch (e) {
      console.error('[SSE] Parse error:', e)
    }
  }

  eventSource.onerror = (error) => {
    console.error('[SSE] Error:', error)
    eventSource.close()
    onError?.(error)
    onComplete?.()
  }

  return eventSource
}

/**
 * 关闭 SSE 连接
 * @param {EventSource | null} eventSource - EventSource 实例
 */
export const closeSSE = (eventSource) => {
  if (eventSource) {
    eventSource.close()
    eventSource = null
  }
}
