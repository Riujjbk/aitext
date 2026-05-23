import { useMemo } from 'react'

/**
 * 大纲流式输出状态组件
 * 实时解析并展示流式输出的大纲 JSON
 */
export function OutlineStreamingState({ outlineRaw, isStreaming = false }) {
  // 解析大纲 JSON
  const parsedOutline = useMemo(() => {
    if (!outlineRaw) return []

    const str = outlineRaw.trim()

    // 尝试解析完整的 JSON
    try {
      const parsed = JSON.parse(str)
      if (parsed && Array.isArray(parsed.sections)) {
        return parsed.sections
      }
      if (Array.isArray(parsed)) {
        return parsed
      }
      return []
    } catch {
      // JSON 不完整时，尝试解析已完成的部分
      try {
        const sectionsMatch = str.match(/"sections"\s*:\s*\[/)
        if (!sectionsMatch) return []

        const sectionsStart = str.indexOf('[', sectionsMatch.index)
        if (sectionsStart === -1) return []

        const afterStart = str.substring(sectionsStart)
        const lastBrace = afterStart.lastIndexOf('}')

        if (lastBrace > 0) {
          const partialArray = afterStart.substring(0, lastBrace + 1) + ']'
          const parsed = JSON.parse(partialArray)
          if (Array.isArray(parsed)) {
            return parsed
          }
        }
        return []
      } catch {
        return []
      }
    }
  }, [outlineRaw])

  return (
    <div className="max-w-3xl mx-auto animate-in">
      {/* 标题 */}
      <div className="text-center mb-6">
        <h2 className="font-serif text-xl mb-2" style={{ color: 'var(--ink)' }}>
          📋 篇章布局
        </h2>
        <p className="text-sm" style={{ color: 'var(--tea)' }}>
          AI 正在规划文章大纲
          {isStreaming && <span className="typing-cursor ml-1">|</span>}
        </p>
      </div>

      {/* 大纲预览 */}
      {parsedOutline.length > 0 ? (
        <div className="space-y-4">
          {parsedOutline.map((item, index) => (
            <div
              key={item.section || index}
              className="p-5 border border-[#E8E4DE] bg-white animate-in"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className="flex items-center gap-3 mb-3">
                <div
                  className="w-8 h-8 border flex items-center justify-center text-sm font-serif"
                  style={{
                    background: index === 0 ? 'var(--cinnabar)' : 'var(--almond)',
                    borderColor: '#D4D0C8',
                    color: index === 0 ? 'white' : 'var(--ink)'
                  }}
                >
                  {item.section || index + 1}
                </div>
                <h4 className="font-serif text-base" style={{ color: 'var(--ink)' }}>
                  {item.title}
                </h4>
              </div>
              {item.points && item.points.length > 0 && (
                <ul className="ml-11 space-y-1">
                  {item.points.map((point, j) => (
                    <li
                      key={j}
                      className="text-sm flex items-start gap-2"
                      style={{ color: 'var(--tea)' }}
                    >
                      <span>·</span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <div className="w-12 h-12 border border-[#D4D0C8] flex items-center justify-center mx-auto mb-4" style={{ background: 'var(--almond)' }}>
            <span className="text-2xl" style={{ color: 'var(--tea)' }}>📝</span>
          </div>
          <p style={{ color: 'var(--tea)' }}>正在构建文章结构...</p>
        </div>
      )}

      {/* 打字光标动画 */}
      <style>{`
        .typing-cursor {
          display: inline-block;
          animation: blink 1s infinite;
          color: var(--bamboo);
          font-weight: bold;
        }
        @keyframes blink {
          0%, 50% { opacity: 1; }
          51%, 100% { opacity: 0; }
        }
      `}</style>
    </div>
  )
}
