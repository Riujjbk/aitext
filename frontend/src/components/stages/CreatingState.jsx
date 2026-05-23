import { useMemo } from 'react'
import { clsx } from 'clsx'
import { Button } from '../ui/Button'

/**
 * 正文生成状态组件
 * 展示标题、大纲预览、正文流式输出、配图进度
 */
export function CreatingState({
  article = {},
  outlineRaw = '',
  isOutlineStreaming = false,
  isStreaming = false,
  currentStep = 0,
  imageCount = 0,
  totalImages = 5,
  imageProgress = 0,
  onGenerateImages,
  onPublish,
}) {
  // 解析大纲 JSON
  const parsedOutline = useMemo(() => {
    if (!outlineRaw) return []

    const str = outlineRaw.trim()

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

  // Markdown 转换为 HTML（简化版）
  const renderMarkdown = (text) => {
    if (!text) return ''

    let html = text
      // 标题
      .replace(/^### (.+)$/gm, '<h3 class="font-serif text-xl mb-3 mt-6" style="color: var(--ink)">$1</h3>')
      .replace(/^## (.+)$/gm, '<h2 class="font-serif text-2xl mb-4 mt-8" style="color: var(--ink)">$1</h2>')
      .replace(/^# (.+)$/gm, '<h1 class="font-serif text-3xl mb-6 mt-8" style="color: var(--ink)">$1</h1>')
      // 粗体
      .replace(/\*\*(.+?)\*\*/g, '<strong style="color: var(--ink)">$1</strong>')
      // 斜体
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      // 换行
      .replace(/\n/g, '<br/>')

    return html
  }

  // 标题预览
  const showTitlePreview = article.mainTitle

  // 是否显示配图进度
  const showImageProgress = currentStep === 4 && imageProgress > 0

  // 是否显示已生成的配图
  const showImages = (currentStep === 5 || currentStep === 6) && article.images && article.images.length > 0

  // 步骤名称映射
  const stepNames = ['', '生成标题', '规划大纲', '撰写正文', '分析配图', '生成配图', '图文合成']

  return (
    <div className="max-w-4xl mx-auto animate-in">
      {/* 标题预览 */}
      {showTitlePreview && (
        <div className="text-center mb-8 pb-6 border-b border-[#E8E4DE]">
          <h1 className="font-serif text-3xl mb-3" style={{ color: 'var(--ink)' }}>
            {article.mainTitle}
          </h1>
          {article.subTitle && (
            <p className="text-base" style={{ color: 'var(--tea)' }}>
              {article.subTitle}
            </p>
          )}
        </div>
      )}

      {/* 进度指示 */}
      <div className="mb-6 p-4 border border-[#E8E4DE] bg-white">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm" style={{ color: 'var(--tea)' }}>
            {isStreaming ? '✍️ 正在生成正文...' : isOutlineStreaming ? '📋 正在生成大纲...' : '⏳ 等待中...'}
          </span>
          <span className="text-sm" style={{ color: 'var(--bamboo)' }}>
            步骤 {currentStep}/6：{stepNames[currentStep] || '未知'}
          </span>
        </div>
        <div className="h-1.5 bg-[#E8E4DE]">
          <div
            className="h-full transition-all duration-300"
            style={{
              background: 'var(--bamboo)',
              width: `${(currentStep / 6) * 100}%`
            }}
          />
        </div>
      </div>

      {/* 大纲预览 */}
      {parsedOutline.length > 0 && (
        <div className="mb-8 p-5 border border-[#E8E4DE] bg-white">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-sm font-serif" style={{ color: 'var(--bamboo)' }}>📋</span>
            <span className="text-sm font-serif" style={{ color: 'var(--ink)' }}>文章大纲</span>
            {isOutlineStreaming && <span className="typing-cursor">|</span>}
          </div>
          <div className="space-y-3">
            {parsedOutline.map((item, index) => (
              <div key={item.section || index} className="flex items-start gap-3">
                <div
                  className="w-6 h-6 border flex items-center justify-center text-xs font-serif flex-shrink-0"
                  style={{
                    background: index === 0 ? 'var(--cinnabar)' : 'var(--almond)',
                    borderColor: '#D4D0C8',
                    color: index === 0 ? 'white' : 'var(--ink)'
                  }}
                >
                  {item.section || index + 1}
                </div>
                <div className="flex-1">
                  <div className="font-serif text-sm mb-1" style={{ color: 'var(--ink)' }}>
                    {item.title}
                  </div>
                  {item.points && item.points.length > 0 && (
                    <ul className="space-y-0.5 ml-2">
                      {item.points.map((point, j) => (
                        <li key={j} className="text-xs" style={{ color: 'var(--tea)' }}>
                          · {point}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 正文预览 */}
      {article.content ? (
        <div className="p-6 border border-[#E8E4DE] bg-white mb-6">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-sm font-serif" style={{ color: 'var(--bamboo)' }}>📝</span>
            <span className="text-sm font-serif" style={{ color: 'var(--ink)' }}>正文</span>
            {isStreaming && <span className="typing-cursor">|</span>}
          </div>
          <div
            className="prose max-w-none leading-relaxed"
            style={{ color: 'var(--ink)' }}
            dangerouslySetInnerHTML={{ __html: renderMarkdown(article.content) }}
          />
        </div>
      ) : (
        <div className="p-12 border border-[#E8E4DE] bg-white text-center mb-6">
          <div className="w-12 h-12 border border-[#D4D0C8] flex items-center justify-center mx-auto mb-4" style={{ background: 'var(--almond)' }}>
            <span className="text-2xl" style={{ color: 'var(--tea)' }}>✍️</span>
          </div>
          <p style={{ color: 'var(--tea)' }}>AI 正在努力创作中，请耐心等待...</p>
        </div>
      )}

      {/* 配图进度 */}
      {showImageProgress && (
        <div className="p-5 border border-[#E8E4DE] bg-white">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-sm font-serif" style={{ color: 'var(--bamboo)' }}>🖼️</span>
            <span className="text-sm font-serif" style={{ color: 'var(--ink)' }}>正在生成配图</span>
          </div>
          <div className="mb-3">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs" style={{ color: 'var(--tea)' }}>进度</span>
              <span className="text-xs" style={{ color: 'var(--tea)' }}>{imageProgress}%</span>
            </div>
            <div className="h-2 bg-[#E8E4DE]">
              <div
                className="h-full transition-all duration-300"
                style={{
                  background: 'linear-gradient(90deg, var(--bamboo), var(--cinnabar))',
                  width: `${imageProgress}%`
                }}
              />
            </div>
          </div>
          <p className="text-xs text-center" style={{ color: 'var(--tea)' }}>
            {imageCount}/{totalImages} 张图片已完成
          </p>
        </div>
      )}

      {/* 配图展示 */}
      {showImages && (
        <div className="p-5 border border-[#E8E4DE] bg-white mb-6">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-sm font-serif" style={{ color: 'var(--bamboo)' }}>🖼️</span>
            <span className="text-sm font-serif" style={{ color: 'var(--ink)' }}>已生成配图</span>
            <span className="text-xs" style={{ color: 'var(--tea)' }}>({article.images.length} 张)</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {article.images.map((url, index) => (
              <div key={index} className="relative aspect-video bg-[#F5F2ED] rounded-lg overflow-hidden">
                <img
                  src={url}
                  alt={`配图 ${index + 1}`}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.style.display = 'none'
                    e.target.parentElement.innerHTML += `<div class="flex items-center justify-center w-full h-full text-xs" style="color: var(--tea)">图片加载失败</div>`
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 操作按钮区域 */}
      {!isStreaming && !isOutlineStreaming && currentStep >= 3 && (
        <div className="flex justify-center gap-4 mt-8">
          {/* 重新生成配图按钮（步骤 4、5、6 都显示） */}
          {currentStep >= 4 && currentStep < 6 && onGenerateImages && (
            <Button onClick={onGenerateImages} size="lg">
              🖼️ 重新生成配图
            </Button>
          )}
          {/* 步骤 4、5：跳过配图 */}
          {currentStep <= 5 && onPublish && (
            <Button onClick={onPublish} size="lg" variant="secondary">
              跳过配图，发布 ✨
            </Button>
          )}
          {/* 步骤 6：发布文章 */}
          {currentStep === 6 && onPublish && (
            <Button onClick={onPublish} size="lg">
              ✨ 发布文章
            </Button>
          )}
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
