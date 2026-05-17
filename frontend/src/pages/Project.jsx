import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { clsx } from 'clsx'
import { useProjectStore } from '../stores/projectStore'
import { useSSE } from '../hooks/useSSE'
import { WorkflowPanel } from '../components/workflow/WorkflowPanel'
import { AIPanel } from '../components/ai/AIPanel'
import { Button } from '../components/ui/Button'

export default function Project() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { currentProject, fetchProject, generateTitles, selectTitle, generateOutline, generateArticle, processImages, generateImages } = useProjectStore()
  const { status: sseStatus, message: sseMessage, isConnected } = useSSE(id)
  const [logs, setLogs] = useState([])
  const [isGenerating, setIsGenerating] = useState(false)

  useEffect(() => {
    fetchProject(id)
  }, [id])

  const addLog = (msg) => setLogs((prev) => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`])

  const handleGenerateTitles = async () => {
    setIsGenerating(true)
    addLog('开始生成标题...')
    try {
      await generateTitles(id)
      addLog('标题生成完成')
      await new Promise(r => setTimeout(r, 100))
      await fetchProject(id)
      addLog('数据已刷新')
    } catch (e) {
      addLog(`错误: ${e.message}`)
    } finally {
      setIsGenerating(false)
    }
  }

  const handleSelectTitle = async (index) => {
    addLog(`选择标题 ${index + 1}...`)
    try {
      await selectTitle(id, index)
      addLog('已选择标题')
      await new Promise(r => setTimeout(r, 100))
      await fetchProject(id)
    } catch (e) {
      addLog(`错误: ${e.message}`)
    }
  }

  const handleGenerateOutline = async () => {
    setIsGenerating(true)
    addLog('开始生成大纲...')
    try {
      await generateOutline(id)
      addLog('大纲生成完成')
      await new Promise(r => setTimeout(r, 100))
      await fetchProject(id)
      addLog('数据已刷新')
    } catch (e) {
      addLog(`错误: ${e.message}`)
    } finally {
      setIsGenerating(false)
    }
  }

  const handleGenerateArticle = async () => {
    setIsGenerating(true)
    addLog('开始生成正文...')
    try {
      await generateArticle(id)
      addLog('正文生成完成')
      await new Promise(r => setTimeout(r, 100))
      await fetchProject(id)
      addLog('数据已刷新')
    } catch (e) {
      addLog(`错误: ${e.message}`)
    } finally {
      setIsGenerating(false)
    }
  }

  const handleProcessImages = async () => {
    setIsGenerating(true)
    addLog('开始处理配图...')
    try {
      await processImages(id)
      addLog('配图处理完成')
      await new Promise(r => setTimeout(r, 100))
      await fetchProject(id)
      addLog('数据已刷新')
    } catch (e) {
      addLog(`错误: ${e.message}`)
    } finally {
      setIsGenerating(false)
    }
  }

  if (!currentProject) {
    return (
      <div className="min-h-screen bg-deep-space-void flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 mx-auto mb-4 border-2 border-accent-primary/30 border-t-accent-primary rounded-full animate-spin"></div>
          <p className="text-gray-400">加载中...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-deep-space-void flex">
      {/* Left - Workflow */}
      <WorkflowPanel projectStatus={sseStatus || currentProject.status} />

      {/* Center - Editor */}
      <main className="flex-1 p-8 max-w-3xl mx-auto">
        {/* Back button */}
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition-colors duration-200"
        >
          <span>←</span>
          <span>返回</span>
        </button>

        {/* Title Section */}
        <div className="mb-8 animate-in">
          <h1 className="text-2xl font-display font-bold mb-2">
            {currentProject.title || '未命名项目'}
          </h1>
          <p className="text-gray-400 flex items-center gap-2">
            <span className="px-2 py-0.5 bg-deep-space-elevated rounded text-sm">
              {currentProject.platform || '未选择平台'}
            </span>
            <span className="text-gray-600">·</span>
            <span className="px-2 py-0.5 bg-deep-space-elevated rounded text-sm">
              {currentProject.style || '未选择风格'}
            </span>
          </p>
          {/* SSE Status */}
          <div className="mt-3 flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-gray-500'}`} />
              <span className="text-xs text-gray-500">{isConnected ? 'SSE已连接' : 'SSE未连接'}</span>
            </div>
            {sseMessage && (
              <span className="text-xs text-accent-primary/70">{sseMessage}</span>
            )}
          </div>
        </div>

        {/* Title Options */}
        {currentProject.title_options && currentProject.title_options.length > 0 && currentProject.selected_title_index === null && (
          <div className="bg-deep-space-elevated p-6 rounded-xl mb-6 animate-in">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <span>✨</span>
              <span>生成标题</span>
            </h2>
            <div className="space-y-3">
              {currentProject.title_options.map((t, i) => (
                <div
                  key={i}
                  className="p-4 bg-deep-space-secondary rounded-lg hover:bg-deep-space-hover cursor-pointer transition-all duration-200 hover:border hover:border-accent-primary/30 group"
                  onClick={() => handleSelectTitle(i)}
                >
                  <h3 className="font-medium text-white group-hover:text-accent-primary transition-colors">
                    {t.mainTitle}
                  </h3>
                  <p className="text-sm text-gray-400 mt-1">{t.subTitle}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Selected Title */}
        {currentProject.selected_title_index !== null && currentProject.selected_title_index !== undefined && (
          <div className="bg-deep-space-elevated p-6 rounded-xl mb-6 animate-in border-l-4 border-accent-primary">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <span className="text-accent-primary">✓</span>
                <span>已选标题</span>
              </h2>
              <Button
                size="sm"
                variant="ghost"
                onClick={handleGenerateTitles}
                disabled={isGenerating}
              >
                重新生成
              </Button>
            </div>
            <h3 className="font-medium text-white text-lg">
              {currentProject.title_options?.[currentProject.selected_title_index]?.mainTitle}
            </h3>
            <p className="text-sm text-gray-400 mt-1">
              {currentProject.title_options?.[currentProject.selected_title_index]?.subTitle}
            </p>
          </div>
        )}

        {/* Outline */}
        {currentProject.outline_data && (
          <div className="bg-deep-space-elevated p-6 rounded-xl mb-6 animate-in">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <span>📋</span>
                <span>文章大纲</span>
              </h2>
              {(sseStatus || currentProject.status) === 'TITLE_SELECTED' && (
                <Button
                  size="sm"
                  onClick={handleGenerateOutline}
                  disabled={isGenerating}
                  isLoading={isGenerating}
                >
                  生成大纲
                </Button>
              )}
            </div>
            <div className="space-y-4">
              {currentProject.outline_data.sections?.map((s, i) => (
                <div
                  key={i}
                  className="border-l-2 border-accent-primary/50 pl-4 hover:border-accent-primary transition-colors"
                >
                  <h4 className="font-medium text-white flex items-center gap-2">
                    <span className="text-accent-primary text-sm">{i + 1}.</span>
                    {s.title}
                  </h4>
                  <ul className="mt-2 space-y-1 ml-4">
                    {s.points?.map((p, j) => (
                      <li key={j} className="text-sm text-gray-400 flex items-start gap-2">
                        <span className="text-gray-600">•</span>
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Content */}
        {currentProject.content_blocks && (
          <div className="bg-deep-space-elevated p-6 rounded-xl mb-6 animate-in">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <span>📝</span>
                <span>正文</span>
              </h2>
              <div className="flex gap-2">
                {(sseStatus || currentProject.status) === 'OUTLINE_EDITED' && (
                  <Button
                    size="sm"
                    onClick={handleGenerateArticle}
                    disabled={isGenerating}
                    isLoading={isGenerating}
                  >
                    生成正文
                  </Button>
                )}
                {((sseStatus || currentProject.status) === 'CONTENT_GENERATED' || (sseStatus || currentProject.status) === 'IMAGE_ANALYZED') && (
                  <Button
                    size="sm"
                    onClick={handleProcessImages}
                    disabled={isGenerating}
                    isLoading={isGenerating}
                  >
                    {(sseStatus || currentProject.status) === 'IMAGE_ANALYZED' ? '重新生成配图' : '处理配图'}
                  </Button>
                )}
              </div>
            </div>
            <div className="prose prose-invert max-w-none">
              {currentProject.content_blocks.blocks?.map((block) => (
                <div key={block.id} className="mb-4">
                  {block.type === 'heading' && (
                    <h3 className="text-xl font-semibold text-white flex items-center gap-2">
                      <span className="text-accent-primary">#</span>
                      {block.content}
                    </h3>
                  )}
                  {block.type === 'paragraph' && (
                    <p className="text-gray-300 leading-relaxed">{block.content}</p>
                  )}
                  {block.type === 'image' && block.image?.cloud_url && (
                    <div className="relative group">
                      <img
                        src={block.image.cloud_url}
                        alt=""
                        className="rounded-lg max-w-md border border-white/10 group-hover:border-accent-primary/30 transition-colors"
                      />
                      <div className="absolute -bottom-1 left-0 right-0 h-px bg-gradient-to-r from-transparent via-accent-primary/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3 animate-in">
          {(sseStatus || currentProject.status) === 'INIT' && (
            <Button onClick={handleGenerateTitles} disabled={isGenerating} isLoading={isGenerating}>
              ✨ 生成标题
            </Button>
          )}
          {(sseStatus || currentProject.status) === 'TITLE_SELECTED' && (
            <Button onClick={handleGenerateOutline} disabled={isGenerating} isLoading={isGenerating}>
              📋 生成大纲
            </Button>
          )}
          {(sseStatus || currentProject.status) === 'OUTLINE_EDITED' && (
            <Button onClick={handleGenerateArticle} disabled={isGenerating} isLoading={isGenerating}>
              📝 生成正文
            </Button>
          )}
          {(sseStatus || currentProject.status) === 'CONTENT_GENERATED' && (
            <Button onClick={handleProcessImages} disabled={isGenerating} isLoading={isGenerating}>
              🖼️ 处理配图
            </Button>
          )}
        </div>
      </main>

      {/* Right - AI Panel */}
      <AIPanel
        agentName="ContentAgent"
        status={isGenerating ? 'running' : ((sseStatus || currentProject.status).includes('GENERATING') ? 'running' : 'idle')}
        tokenUsed={0}
        logs={logs}
      />
    </div>
  )
}