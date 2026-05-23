import { useEffect, useState } from 'react'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import { useProjectStore } from '../stores/projectStore'
import { WorkflowPanel } from '../components/workflow/WorkflowPanel'
import { AIPanel } from '../components/ai/AIPanel'
import { Button } from '../components/ui/Button'
import { TitleSelectingStage, OutlineEditingStage } from '../components/stages'
import { aiApi } from '../api/client'

// 智能体步骤
const AGENT_STEPS = [
  { title: '生成标题', description: 'AI 分析选题，生成吸睛标题' },
  { title: '规划大纲', description: '构建文章结构，理清脉络' },
  { title: '撰写正文', description: '流式生成高质量文章内容' },
  { title: '分析配图', description: '智能分析配图需求和位置' },
  { title: '生成配图', description: '自动匹配高清无版权图片' },
  { title: '图文合成', description: '将配图插入正文，完美呈现' },
]

// 示例选题
const EXAMPLE_TOPICS = [
  '2026年AI如何改变职场',
  '程序员如何提升竞争力',
  '远程办公的利与弊',
  '如何培养深度思考',
]

// 根据状态获取当前步骤
const getStepFromStatus = (status) => {
  const map = {
    'INIT': 0,
    'TITLE_GENERATING': 1,
    'TITLE_GENERATED': 1,
    'TITLE_SELECTED': 1,
    'OUTLINE_GENERATING': 2,
    'OUTLINE_GENERATED': 2,
    'OUTLINE_EDITED': 2,
    'CONTENT_GENERATING': 3,
    'CONTENT_GENERATED': 4,
    'IMAGE_ANALYZING': 4,
    'IMAGE_ANALYZED': 4,
    'IMAGE_FETCHING': 5,
    'IMAGE_FETCHED': 5,
    'PUBLISHED': 6,
  }
  return map[status] || 0
}

// 选题输入组件
function InputStage({ initialTopic = '', onStart }) {
  const [topic, setTopic] = useState(initialTopic)
  const [style, setStyle] = useState('professional')
  const [platform, setPlatform] = useState('xiaohongshu')
  const [isCreating, setIsCreating] = useState(false)

  const handleStart = async () => {
    if (!topic.trim()) return
    setIsCreating(true)
    await onStart(topic, style, platform)
    setIsCreating(false)
  }

  return (
    <div className="max-w-2xl mx-auto px-8 py-16">
      <div className="text-center mb-8">
        <h2 className="font-serif text-3xl mb-3" style={{ color: 'var(--ink)' }}>
          创作新文章
        </h2>
        <p className="text-sm" style={{ color: 'var(--tea)' }}>
          输入选题，AI 帮你生成爆款文章
        </p>
      </div>

      <div className="bg-white rounded-xl border border-[#E8E4DE] p-8">
        <div className="space-y-5">
          <div>
            <textarea
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="请输入您想创作的文章选题，例如：2026年AI如何改变职场"
              rows={5}
              className="w-full px-4 py-3 border border-[#D4D0C8] bg-white rounded-lg resize-none text-sm"
              style={{ color: 'var(--ink)' }}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--ink)' }}>发布平台</label>
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                className="w-full px-4 py-3 border border-[#D4D0C8] bg-white rounded-lg"
              >
                <option value="xiaohongshu">小红书</option>
                <option value="zhihu">知乎</option>
                <option value="juejin">掘金</option>
                <option value="wechat">公众号</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--ink)' }}>文章风格</label>
              <select
                value={style}
                onChange={(e) => setStyle(e.target.value)}
                className="w-full px-4 py-3 border border-[#D4D0C8] bg-white rounded-lg"
              >
                <option value="professional">专业</option>
                <option value="casual">轻松</option>
                <option value="humorous">幽默</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <span className="text-xs" style={{ color: 'var(--tea)' }}>热门选题：</span>
            {EXAMPLE_TOPICS.map((t) => (
              <button
                key={t}
                onClick={() => setTopic(t)}
                className="text-xs px-3 py-1 rounded-full border border-[#D4D0C8] hover:border-bamboo hover:text-bamboo transition-colors"
                style={{ color: 'var(--tea)' }}
              >
                {t}
              </button>
            ))}
          </div>

          <Button
            onClick={handleStart}
            isLoading={isCreating}
            disabled={!topic.trim()}
            className="w-full"
            size="lg"
          >
            开始创作
          </Button>
        </div>
      </div>
    </div>
  )
}

// 标题生成中
function TitleGeneratingStage() {
  return (
    <div className="text-center py-20">
      <div
        className="w-12 h-12 border-2 border-bamboo border-t-transparent rounded-full animate-spin mx-auto mb-4"
        style={{ animationDuration: '0.8s' }}
      />
      <p className="text-base mb-2" style={{ color: 'var(--ink)' }}>
        AI 正在生成标题方案...
      </p>
      <p className="text-sm" style={{ color: 'var(--tea)' }}>
        稍等片刻，即将为您呈现多个精彩标题
      </p>
    </div>
  )
}

// 加载状态
function LoadingStage() {
  return (
    <div className="text-center py-20">
      <div
        className="w-12 h-12 border-2 border-bamboo border-t-transparent rounded-full animate-spin mx-auto mb-4"
        style={{ animationDuration: '0.8s' }}
      />
      <p className="text-base" style={{ color: 'var(--tea)' }}>加载中...</p>
    </div>
  )
}

// 内容展示组件
function ContentDisplay({ project }) {
  const contentBlocks = project?.content_blocks?.blocks || project?.content_blocks || []
  // 支持两种图片数据格式：project.images 数组 或 content_blocks 中的 image 类型
  const images = (project?.images || contentBlocks.filter(b => b.type === 'image').map(b => b.image?.cloud_url || b.url) || []).filter(Boolean)

  // 清理 Markdown 标题符号
  const cleanMarkdownTitle = (text) => {
    if (!text) return ''
    return text.replace(/^#+\s*/, '').trim()
  }

  // 统计字数（中文字符 + 英文单词）
  const countChars = (text) => {
    if (!text) return 0
    const chinese = (text.match(/[一-龥]/g) || []).length
    const english = (text.match(/[a-zA-Z]+/g) || []).reduce((sum, w) => sum + w.length, 0)
    return chinese + english
  }

  // 段落字数统计
  const paragraphs = contentBlocks.filter(b => b.type === 'paragraph')
  const totalChars = paragraphs.reduce((sum, p) => sum + countChars(p.content), 0)
  const MIN_CHARS = 150 // 每个段落最少字数

  // 检查过短的段落
  const shortParagraphs = paragraphs.filter(p => countChars(p.content) < MIN_CHARS)

  return (
    <div className="space-y-12">
      {/* 标题 */}
      {project?.title && (
        <div className="text-center mb-16">
          <h2 className="font-serif text-5xl mb-6 leading-relaxed tracking-wide" style={{ color: 'var(--ink)' }}>
            {cleanMarkdownTitle(project.title)}
          </h2>
          {project.selected_title_index !== null && project?.title_options?.[project.selected_title_index] && (
            <p className="text-lg" style={{ color: 'var(--tea)' }}>
              {project.title_options[project.selected_title_index].subTitle}
            </p>
          )}
        </div>
      )}

      {/* 大纲 */}
      {project?.outline_data && (
        <div className="bg-white rounded-xl border border-[#E8E4DE] p-8">
          <h3 className="font-serif text-lg mb-6" style={{ color: 'var(--ink)' }}>文章大纲</h3>
          <div className="space-y-5">
            {(project.outline_data.sections || project.outline_data).map((section, i) => (
              <div key={i} className="border-l-2 border-bamboo pl-4">
                <h4 className="font-medium mb-2" style={{ color: 'var(--ink)' }}>
                  {section.section}. {section.title}
                </h4>
                {section.points && section.points.length > 0 && (
                  <ul className="space-y-2 text-sm leading-relaxed" style={{ color: 'var(--tea)' }}>
                    {section.points.map((point, j) => (
                      <li key={j}>· {point}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 正文 */}
      {contentBlocks.length > 0 && (
        <div className="space-y-10">
          {contentBlocks.map((block, i) => (
            <div key={i}>
              {block.type === 'heading' && (
                <h3 className="font-serif text-3xl mb-8 mt-16 leading-relaxed" style={{ color: 'var(--ink)' }}>
                  {cleanMarkdownTitle(block.content)}
                </h3>
              )}
              {block.type === 'image' && block.image?.cloud_url && (
                <figure className="my-8 mx-auto max-w-3xl">
                  <img
                    src={block.image.cloud_url}
                    alt={block.image.context || ''}
                    className="w-full rounded-lg shadow-md"
                    style={{ maxHeight: '400px', objectFit: 'cover' }}
                  />
                  {block.image.context && (
                    <figcaption className="text-center text-sm mt-3" style={{ color: 'var(--tea)' }}>
                      {block.image.context}
                    </figcaption>
                  )}
                </figure>
              )}
              {block.type === 'image' && !block.image?.cloud_url && (
                <div className="my-8 mx-auto max-w-3xl h-48 rounded-lg flex items-center justify-center border border-dashed border-[#E8E4DE]" style={{ background: 'var(--almond)' }}>
                  <span style={{ color: 'var(--tea)' }}>配图加载中...</span>
                </div>
              )}
              {block.type === 'paragraph' && (
                <div className="relative">
                  <p className="text-base leading-loose tracking-wide whitespace-pre-wrap break-words" style={{ color: 'var(--ink)' }}>
                    {block.content}
                  </p>
                  {/* 字数提示 */}
                  <div className={`absolute -right-4 -top-2 text-xs px-2 py-0.5 rounded ${countChars(block.content) < MIN_CHARS ? 'bg-cinnabar/10 text-cinnabar' : 'bg-bamboo/10 text-bamboo'}`}>
                    {countChars(block.content)}字
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* 字数统计 */}
      {contentBlocks.length > 0 && (
        <div className={`rounded-xl border p-4 flex items-center justify-between ${shortParagraphs.length > 0 ? 'bg-cinnabar/5 border-cinnabar/30' : 'bg-bamboo/5 border-bamboo/30'}`}>
          <div className="flex items-center gap-4">
            <span className="text-sm" style={{ color: 'var(--ink)' }}>正文字数统计</span>
            <span className="text-lg font-medium" style={{ color: 'var(--bamboo)' }}>{totalChars}</span>
            <span className="text-sm" style={{ color: 'var(--tea)' }}>字</span>
            {shortParagraphs.length > 0 && (
              <span className="text-sm px-2 py-0.5 rounded bg-cinnabar/10" style={{ color: 'var(--cinnabar)' }}>
                {shortParagraphs.length} 个段落字数不足（需 ≥{MIN_CHARS}字）
              </span>
            )}
          </div>
          <div className="text-sm" style={{ color: 'var(--tea)' }}>
            {paragraphs.length} 个段落 | 平均 {paragraphs.length > 0 ? Math.round(totalChars / paragraphs.length) : 0} 字/段
          </div>
        </div>
      )}

      {/* 配图 */}
      {images.length > 0 && (
        <div className="bg-white rounded-xl border border-[#E8E4DE] p-8">
          <h3 className="font-serif text-lg mb-6" style={{ color: 'var(--ink)' }}>配图</h3>
          <div className="grid grid-cols-2 gap-6">
            {images.map((img, i) => (
              <img key={i} src={img.url || img} alt={`配图 ${i + 1}`} className="w-full rounded-lg object-cover" />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default function Project() {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const {
    currentProject,
    isLoading,
    createProject,
    fetchProject,
    generateTitles,
    selectTitle,
    generateOutline,
    updateOutline,
    generateArticle,
    processImages,
    updateProject,
    publish,
  } = useProjectStore()

  const [logs, setLogs] = useState([])
  const [isGenerating, setIsGenerating] = useState(false)

  const initialTopic = searchParams.get('topic') || ''

  // 加载项目数据
  useEffect(() => {
    if (id && id !== 'new') {
      fetchProject(id)
    }
  }, [id])

  const isNewProject = id === 'new' || !id
  const status = currentProject?.status || 'INIT'
  const currentStep = getStepFromStatus(status)

  const addLog = (log) => {
    if (typeof log === 'string') {
      setLogs((prev) => [...prev, { message: `[${new Date().toLocaleTimeString()}] ${log}`, isUser: false }])
    } else {
      setLogs((prev) => [...prev, log])
    }
  }

  // 开始创作
  const handleStart = async (topic, style, platform) => {
    try {
      const project = await createProject(topic, style, platform)
      if (project?.id) {
        navigate(`/project/${project.id}`)
      }
    } catch (error) {
      console.error('创建项目失败:', error)
    }
  }

  // 生成标题
  const handleGenerateTitles = async () => {
    if (!currentProject?.id) return
    setIsGenerating(true)
    addLog('开始生成标题...')
    try {
      await generateTitles(currentProject.id)
      addLog('标题生成完成')
      await fetchProject(currentProject.id)
    } catch (error) {
      addLog(`错误: ${error.message}`)
    } finally {
      setIsGenerating(false)
    }
  }

  // 选择标题
  const handleSelectTitle = async (data) => {
    if (!currentProject?.id) {
      addLog('错误: 项目ID不存在')
      return
    }
    setIsGenerating(true)
    addLog(`选择标题 ${data.index + 1}...`)
    try {
      const result = await selectTitle(currentProject.id, data.index)
      addLog('标题已选择，开始生成大纲...')
      // 自动生成大纲
      await generateOutline(currentProject.id)
      addLog('大纲生成完成')
      await fetchProject(currentProject.id)
    } catch (error) {
      addLog(`错误: ${error.message}`)
    } finally {
      setIsGenerating(false)
    }
  }

  // 生成大纲
  const handleGenerateOutline = async () => {
    if (!currentProject?.id) return
    setIsGenerating(true)
    addLog('开始生成大纲...')
    try {
      await generateOutline(currentProject.id)
      addLog('大纲生成完成')
      await fetchProject(currentProject.id)
    } catch (error) {
      addLog(`错误: ${error.message}`)
    } finally {
      setIsGenerating(false)
    }
  }

  // 确认大纲
  const handleConfirmOutline = async (outlineData, charSettings = {}) => {
    if (!currentProject?.id) return
    const { minCharsPerParagraph = 150, targetTotalChars = 2000 } = charSettings
    setIsGenerating(true)
    addLog(`保存大纲...（目标字数: ${targetTotalChars}字/段落最少${minCharsPerParagraph}字）`)
    try {
      await updateOutline(currentProject.id, { sections: outlineData })
      addLog('大纲已保存，开始生成正文...')
      // 自动生成正文，传递字数要求
      await generateArticle(currentProject.id, minCharsPerParagraph, targetTotalChars)
      addLog('正文生成完成')
      await fetchProject(currentProject.id)
    } catch (error) {
      addLog(`错误: ${error.message}`)
    } finally {
      setIsGenerating(false)
    }
  }

  // 生成正文
  const handleGenerateArticle = async () => {
    if (!currentProject?.id) return
    setIsGenerating(true)
    addLog('开始生成正文...')
    try {
      await generateArticle(currentProject.id)
      addLog('正文生成完成')
      await fetchProject(currentProject.id)
    } catch (error) {
      addLog(`错误: ${error.message}`)
    } finally {
      setIsGenerating(false)
    }
  }

  // 处理配图
  const handleProcessImages = async () => {
    if (!currentProject?.id) return
    setIsGenerating(true)
    addLog('开始处理配图...')
    try {
      await processImages(currentProject.id)
      addLog('配图处理完成')
      await fetchProject(currentProject.id)
    } catch (error) {
      addLog(`错误: ${error.message}`)
    } finally {
      setIsGenerating(false)
    }
  }

  // 返回首页
  const handleBack = () => {
    navigate('/')
  }

  // 复制全文
  const handleCopy = () => {
    const content = currentProject?.content_blocks?.blocks?.map(b => b.content).join('\n\n') || ''
    navigator.clipboard.writeText(content)
  }

  // 跳过配图
  const handleSkipImages = async () => {
    if (!currentProject?.id) return
    setIsGenerating(true)
    addLog('跳过配图...')
    try {
      await updateProject(currentProject.id, { status: 'IMAGE_FETCHED' })
      addLog('已跳过配图')
      await fetchProject(currentProject.id)
    } catch (error) {
      addLog(`错误: ${error.message}`)
    } finally {
      setIsGenerating(false)
    }
  }

  // 直接发布
  const handlePublish = async () => {
    if (!currentProject?.id) return
    setIsGenerating(true)
    addLog('正在发布...')
    try {
      await publish(currentProject.id)
      addLog('发布成功')
      await fetchProject(currentProject.id)
    } catch (error) {
      addLog(`错误: ${error.message}`)
    } finally {
      setIsGenerating(false)
    }
  }

  // 导出文章
  const handleExport = async (format) => {
    if (!currentProject?.id) return
    try {
      const response = await fetch(`/api/projects/${currentProject.id}/export?format=${format}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })
      if (!response.ok) throw new Error('Export failed')

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${currentProject.title || 'article'}.${format}`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      window.URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Export error:', error)
      addLog('导出失败，请重试')
    }
  }

  // 获取步骤名称
  const getStepName = () => {
    const names = {
      'INIT': '待启',
      'TITLE_GENERATING': '生成标题',
      'TITLE_GENERATED': '选择标题',
      'TITLE_SELECTED': '生成大纲',
      'OUTLINE_GENERATING': '生成大纲',
      'OUTLINE_GENERATED': '编辑大纲',
      'OUTLINE_EDITED': '生成正文',
      'CONTENT_GENERATING': '生成正文',
      'CONTENT_GENERATED': '配图处理',
      'IMAGE_ANALYZING': '配图处理',
      'IMAGE_ANALYZED': '配图处理',
      'IMAGE_FETCHING': '配图处理',
      'IMAGE_FETCHED': '完成',
      'PUBLISHED': '已发布',
    }
    return names[status] || '待启'
  }

  // 获取当前任务名称（用于 AI 助手提示）
  const getCurrentTaskName = () => {
    const tasks = {
      'TITLE_GENERATING': '生成标题',
      'TITLE_GENERATED': '选择标题',
      'TITLE_SELECTED': '规划大纲',
      'OUTLINE_GENERATING': '规划大纲',
      'OUTLINE_GENERATED': '规划大纲',
      'OUTLINE_EDITED': '撰写正文',
      'CONTENT_GENERATING': '撰写正文',
      'CONTENT_GENERATED': '分析配图',
      'IMAGE_ANALYZING': '分析配图',
      'IMAGE_ANALYZED': '生成配图',
      'IMAGE_FETCHING': '生成配图',
      'IMAGE_FETCHED': '图文合成',
      'PUBLISHED': '图文合成',
    }
    return tasks[status] || ''
  }

  // AI 助手消息处理
  const handleAIMessage = async (message) => {
    // 添加用户消息
    addLog({ message, isUser: true })

    // 调用 AI 接口
    try {
      const { data } = await aiApi.chat({
        project_id: project?.id,
        messages: [{ role: 'user', content: message }],
        task: getCurrentTaskName()
      })
      addLog({ message: data.message, isUser: false })
    } catch (error) {
      console.error('AI chat error:', error)
      addLog({ message: '抱歉，AI 服务暂时不可用，请稍后再试。', isUser: false })
    }
  }

  // 是否运行中
  const isRunning = () => {
    return ['TITLE_GENERATING', 'OUTLINE_GENERATING', 'CONTENT_GENERATING', 'IMAGE_ANALYZING', 'IMAGE_FETCHING'].includes(status)
  }

  // 加载状态
  if (isLoading) {
    return (
      <div className="flex h-screen overflow-hidden" style={{ background: 'var(--cloud, #F5F2ED)' }}>
        <WorkflowPanel projectStatus="INIT" />
        <main className="flex-1 flex flex-col h-full overflow-hidden min-h-0">
          <LoadingStage />
        </main>
        <AIPanel agentName="待启" status="idle" currentTask="" logs={logs} onMessage={handleAIMessage} />
      </div>
    )
  }

  // 新建项目
  if (isNewProject) {
    return (
      <div className="flex h-screen overflow-hidden" style={{ background: 'var(--cloud, #F5F2ED)' }}>
        <WorkflowPanel projectStatus="INIT" />
        <main className="flex-1 flex flex-col h-full overflow-hidden min-h-0">
          <header className="flex-shrink-0 h-16 flex items-center px-8 border-b border-[#E8E4DE]" style={{ background: 'rgba(245, 242, 237, 0.8)' }}>
            <button onClick={handleBack} className="flex items-center gap-2" style={{ color: 'var(--tea)' }}>
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                <path d="M19 12H5M12 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <span className="text-sm">返回</span>
            </button>
          </header>
          <div className="flex-1 overflow-y-auto min-h-0">
            <InputStage initialTopic={initialTopic} onStart={handleStart} />
          </div>
        </main>
        <AIPanel agentName="待启" status="idle" currentTask="" logs={logs} onMessage={handleAIMessage} />
      </div>
    )
  }

  // 获取数据
  const titleOptions = currentProject?.title_options || []
  const outline = currentProject?.outline_data?.sections || currentProject?.outline_data || []

  // 根据状态渲染内容
  const renderContent = () => {
    switch (status) {
      case 'INIT':
        return (
          <div className="text-center py-20">
            <p className="text-base mb-4" style={{ color: 'var(--tea)' }}>
              点击下方按钮开始生成标题
            </p>
            <Button onClick={handleGenerateTitles} isLoading={isGenerating} size="lg">
              生成标题
            </Button>
          </div>
        )

      case 'TITLE_GENERATING':
        return <TitleGeneratingStage />

      case 'TITLE_GENERATED':
        // 如果没有标题选项，显示重新生成按钮
        if (titleOptions.length === 0) {
          return (
            <div className="text-center py-20">
              <p className="text-base mb-4" style={{ color: 'var(--tea)' }}>标题生成失败</p>
              <Button onClick={handleGenerateTitles} isLoading={isGenerating} size="lg">
                重新生成
              </Button>
            </div>
          )
        }
        // 有标题选项，显示选择阶段
        return (
          <TitleSelectingStage
            titleOptions={titleOptions}
            onConfirm={handleSelectTitle}
            loading={isGenerating}
          />
        )

      case 'OUTLINE_GENERATING':
        return (
          <div className="text-center py-20">
            <div
              className="w-12 h-12 border-2 border-bamboo border-t-transparent rounded-full animate-spin mx-auto mb-4"
              style={{ animationDuration: '0.8s' }}
            />
            <p className="text-base mb-2" style={{ color: 'var(--ink)' }}>AI 正在生成大纲...</p>
            <p className="text-sm" style={{ color: 'var(--tea)' }}>请稍候</p>
          </div>
        )

      case 'TITLE_SELECTED':
      case 'OUTLINE_GENERATED':
      case 'OUTLINE_EDITED':
        return (
          <OutlineEditingStage
            outline={outline}
            onConfirm={handleConfirmOutline}
            onRegenerate={handleGenerateOutline}
            loading={isGenerating}
          />
        )

      case 'CONTENT_GENERATING':
        return (
          <div className="text-center py-20">
            <div
              className="w-12 h-12 border-2 border-bamboo border-t-transparent rounded-full animate-spin mx-auto mb-4"
              style={{ animationDuration: '0.8s' }}
            />
            <p className="text-base mb-2" style={{ color: 'var(--ink)' }}>AI 正在生成正文内容</p>
            <p className="text-sm" style={{ color: 'var(--tea)' }}>请稍候...</p>
          </div>
        )

      case 'IMAGE_FETCHED':
      case 'PUBLISHED':
        return (
          <div className="space-y-6">
            <ContentDisplay project={currentProject} />
            <div className="flex justify-center gap-3">
              <Button onClick={handleProcessImages} isLoading={isGenerating}>
                重新生成配图
              </Button>
              <Button onClick={handleSkipImages} variant="secondary">
                跳过配图
              </Button>
              <Button onClick={handlePublish} variant="secondary">
                直接发布
              </Button>
            </div>
            {/* 导出按钮 */}
            <div className="flex items-center justify-center gap-2">
              <span className="text-sm" style={{ color: 'var(--tea)' }}>导出：</span>
              <button
                onClick={() => handleExport('markdown')}
                className="text-sm px-3 py-1.5 border border-[#D4D0C8] rounded hover:border-bamboo transition-colors"
                style={{ color: 'var(--ink)' }}
              >
                Markdown
              </button>
              <button
                onClick={() => handleExport('html')}
                className="text-sm px-3 py-1.5 border border-[#D4D0C8] rounded hover:border-bamboo transition-colors"
                style={{ color: 'var(--ink)' }}
              >
                HTML
              </button>
            </div>
          </div>
        )

      case 'CONTENT_GENERATED':
      case 'IMAGE_ANALYZING':
      case 'IMAGE_ANALYZED':
      case 'IMAGE_FETCHING':
        // 检查正文字数
        const contentBlocks = currentProject?.content_blocks?.blocks || []
        const paragraphs = contentBlocks.filter(b => b.type === 'paragraph')
        const totalChars = paragraphs.reduce((sum, p) => {
          const chinese = (p.content.match(/[一-龥]/g) || []).length
          const english = (p.content.match(/[a-zA-Z]+/g) || []).reduce((s, w) => s + w.length, 0)
          return sum + chinese + english
        }, 0)
        const shortCount = paragraphs.filter(p => {
          const chinese = (p.content.match(/[一-龥]/g) || []).length
          const english = (p.content.match(/[a-zA-Z]+/g) || []).reduce((s, w) => s + w.length, 0)
          return chinese + english < 150
        }).length
        const MIN_CHARS = 150

        return (
          <div className="space-y-6">
            <ContentDisplay project={currentProject} />
            {shortCount > 0 && (
              <div className="bg-cinnabar/10 border border-cinnabar/30 rounded-lg p-4 text-center">
                <p className="text-sm" style={{ color: 'var(--cinnabar)' }}>
                  警告：{shortCount} 个段落字数不足（&lt;{MIN_CHARS}字），建议重新生成更充实的内容
                </p>
              </div>
            )}
            <div className="flex justify-center gap-3">
              <Button onClick={handleProcessImages} isLoading={isGenerating}>
                处理配图
              </Button>
              <Button onClick={handleBack} variant="secondary">
                返回首页
              </Button>
            </div>
          </div>
        )

      default:
        return (
          <div className="text-center py-20">
            <p className="text-base" style={{ color: 'var(--tea)' }}>未知状态: {status}</p>
          </div>
        )
    }
  }

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: 'var(--cloud, #F5F2ED)' }}>
      {/* 左侧工作流 */}
      <WorkflowPanel projectStatus={status} />

      {/* 主内容区 */}
      <main className="flex-1 flex flex-col h-full overflow-hidden min-h-0">
        <header className="flex-shrink-0 h-16 flex items-center justify-between px-8 border-b border-[#E8E4DE]" style={{ background: 'rgba(245, 242, 237, 0.8)' }}>
          <div className="flex items-center gap-6">
            <button onClick={handleBack} className="flex items-center gap-2" style={{ color: 'var(--tea)' }}>
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                <path d="M19 12H5M12 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
            <div>
              <h1 className="font-serif text-base" style={{ color: 'var(--ink)' }}>
                {currentProject?.title || '未命名文稿'}
              </h1>
              <p className="text-xs" style={{ color: 'var(--tea)' }}>
                {currentProject?.platform || '未选择平台'} · {currentProject?.style || '未选择风格'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-sm" style={{ color: 'var(--tea)' }}>
              {currentStep}/{AGENT_STEPS.length} · {getStepName()}
            </span>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto min-h-0">
          <div className="max-w-5xl mx-auto px-12 py-8">
            {renderContent()}
          </div>
        </div>
      </main>

      {/* 右侧辅助面板 */}
      <AIPanel
        agentName={getStepName()}
        status={isRunning() ? 'running' : 'idle'}
        currentTask={getCurrentTaskName()}
        logs={logs}
        onMessage={handleAIMessage}
      />
    </div>
  )
}
