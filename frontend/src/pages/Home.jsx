import { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { clsx } from 'clsx'
import { useProjectStore } from '../stores/projectStore'
import { useAuthStore } from '../stores/authStore'
import { Button } from '../components/ui/Button'

// 功能特性数据
const FEATURES = [
  {
    icon: '📝',
    title: '智能生成标题',
    description: 'AI 自动分析选题，生成吸引眼球的爆款标题',
    color: '#8FA58F'
  },
  {
    icon: '📋',
    title: '自动生成大纲',
    description: '智能规划文章结构，确保逻辑清晰完整',
    color: '#6B9B6B'
  },
  {
    icon: '✍️',
    title: '流式生成正文',
    description: '实时展示创作过程，体验打字机般的流畅输出',
    color: '#A68B6A'
  },
  {
    icon: '🖼️',
    title: '智能配图',
    description: '自动检索高质量图片，完美匹配内容',
    color: '#B8A99A'
  },
  {
    icon: '⚡',
    title: '快速高效',
    description: '5-10分钟完成全文创作，效率提升10倍',
    color: '#C9A7A7'
  },
  {
    icon: '📚',
    title: '历史管理',
    description: '随时查看和管理所有创作记录，支持导出',
    color: '#B8C4C4'
  }
]

export default function Home() {
  const { user, logout } = useAuthStore()
  const { projects, fetchProjects, isLoading } = useProjectStore()
  const [topic, setTopic] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    fetchProjects()
  }, [])

  // 统计数据
  const thisMonth = new Date().getMonth()
  const thisYear = new Date().getFullYear()
  const monthlyCompleted = projects.filter(p => {
    if (p.status !== 'PUBLISHED') return false
    const updated = new Date(p.updated_at)
    return updated.getMonth() === thisMonth && updated.getFullYear() === thisYear
  }).length
  const inProgress = projects.filter(p => p.status !== 'INIT' && p.status !== 'PUBLISHED').length
  const totalPublished = projects.filter(p => p.status === 'PUBLISHED').length

  const handleCreate = () => {
    if (topic.trim()) {
      navigate(`/project/new?topic=${encodeURIComponent(topic)}`)
    } else {
      navigate('/project/new')
    }
  }

  const formatTime = (time) => {
    if (!time) return '--'
    const date = new Date(time)
    return `${date.getMonth() + 1}-${date.getDate()} ${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`
  }

  return (
    <div className="min-h-screen" style={{ background: 'var(--cloud, #F5F2ED)' }}>
      {/* Hero Section */}
      <div className="relative py-20 px-6 text-center overflow-hidden">
        {/* 背景 */}
        <div
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(135deg, rgba(143, 165, 143, 0.1) 0%, rgba(201, 167, 167, 0.1) 100%)'
          }}
        />

        <div className="relative z-10 max-w-3xl mx-auto">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 mb-6 rounded-full border"
            style={{
              background: 'rgba(143, 165, 143, 0.1)',
              borderColor: 'rgba(143, 165, 143, 0.3)',
              color: 'var(--bamboo)'
            }}
          >
            <span className="text-sm font-medium">⚡ AI 驱动的内容创作平台</span>
          </div>

          {/* 标题 */}
          <h1 className="text-5xl font-bold mb-4 tracking-tight" style={{ color: 'var(--ink)' }}>
            AI 爆款文章创作器
          </h1>
          <p className="text-xl mb-10" style={{ color: 'var(--tea)' }}>
            让每个人都能写出 10万+ 文章
          </p>

          {/* 输入框 */}
          <div className="flex gap-3 max-w-2xl mx-auto mb-6 p-2 bg-white rounded-2xl shadow-lg border border-[#E8E4DE]">
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
              placeholder="输入您想创作的文章选题，例如：2026年AI如何改变职场"
              className="flex-1 px-5 py-4 text-base bg-transparent border-none outline-none"
              style={{ color: 'var(--ink)' }}
            />
            <Button size="lg" onClick={handleCreate} className="px-8">
              ⚡ 开始创作
            </Button>
          </div>

          <p className="text-sm" style={{ color: 'var(--tea)' }}>
            工作总结、心得体会、演讲稿，分析报告... 一键生成
          </p>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-16 px-6" style={{ background: 'var(--almond, #F0EBE3)' }}>
        <div className="max-w-5xl mx-auto">
          {/* 标题 */}
          <div className="text-center mb-12">
            <div className="inline-block px-4 py-1.5 mb-4 text-sm font-medium rounded-full"
              style={{
                background: 'rgba(143, 165, 143, 0.15)',
                color: 'var(--bamboo)'
              }}
            >
              核心能力
            </div>
            <h2 className="text-3xl font-bold mb-3" style={{ color: 'var(--ink)' }}>
              专业人士的一站式AI写作工具
            </h2>
            <p className="text-base" style={{ color: 'var(--tea)' }}>
              强大的 AI 能力，让创作变得简单高效
            </p>
          </div>

          {/* 特性卡片 */}
          <div className="grid grid-cols-3 gap-5">
            {FEATURES.map((feature, index) => (
              <div
                key={index}
                className="bg-white rounded-xl p-6 border border-[#E8E4DE] hover:shadow-lg transition-all duration-200 cursor-pointer group"
                style={{
                  borderColor: 'transparent'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = feature.color + '40'
                  e.currentTarget.style.transform = 'translateY(-2px)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'transparent'
                  e.currentTarget.style.transform = 'translateY(0)'
                }}
              >
                <div
                  className="w-12 h-12 rounded-lg flex items-center justify-center text-2xl mb-4"
                  style={{ background: feature.color + '15' }}
                >
                  {feature.icon}
                </div>
                <h3 className="font-semibold text-base mb-2" style={{ color: 'var(--ink)' }}>
                  {feature.title}
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--tea)' }}>
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Projects Section */}
      <div className="py-16 px-6">
        <div className="max-w-5xl mx-auto">
          {/* 标题栏 */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold mb-1" style={{ color: 'var(--ink)' }}>
                最近创作
              </h2>
              <p className="text-sm" style={{ color: 'var(--tea)' }}>
                查看您最近创作的文章
              </p>
            </div>
            <button
              className="text-sm font-medium flex items-center gap-1"
              style={{ color: 'var(--bamboo)' }}
              onClick={() => navigate('/projects')}
            >
              查看全部 →
            </button>
          </div>

          {/* 统计卡片 */}
          <div className="grid grid-cols-3 gap-5 mb-8">
            <div className="bg-white rounded-xl p-5 border border-[#E8E4DE]">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm" style={{ color: 'var(--tea)' }}>本月完稿</span>
                <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: 'var(--almond)' }}>
                  <span className="text-lg">✓</span>
                </div>
              </div>
              <p className="text-3xl font-bold" style={{ color: 'var(--ink)' }}>{monthlyCompleted}</p>
              <p className="text-xs mt-1" style={{ color: 'var(--tea)' }}>本月完成</p>
            </div>

            <div className="bg-white rounded-xl p-5 border border-[#E8E4DE]">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm" style={{ color: 'var(--tea)' }}>待续文稿</span>
                <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: 'var(--almond)' }}>
                  <span className="text-lg">⏳</span>
                </div>
              </div>
              <p className="text-3xl font-bold" style={{ color: 'var(--ink)' }}>{inProgress}</p>
              <p className="text-xs mt-1" style={{ color: 'var(--tea)' }}>正在进行中</p>
            </div>

            <div className="bg-white rounded-xl p-5 border border-[#E8E4DE]">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm" style={{ color: 'var(--tea)' }}>累计付梓</span>
                <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: 'var(--almond)' }}>
                  <span className="text-lg">✨</span>
                </div>
              </div>
              <p className="text-3xl font-bold" style={{ color: 'var(--ink)' }}>{totalPublished}</p>
              <p className="text-xs mt-1" style={{ color: 'var(--tea)' }}>累计发布</p>
            </div>
          </div>

          {/* 文章列表 */}
          {isLoading ? (
            <div className="text-center py-12">
              <div className="w-8 h-8 border-2 border-bamboo border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p style={{ color: 'var(--tea)' }}>加载中...</p>
            </div>
          ) : projects.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-xl border border-[#E8E4DE]">
              <div className="text-4xl mb-4">📜</div>
              <p className="mb-4" style={{ color: 'var(--tea)' }}>还没有文稿</p>
              <Button onClick={handleCreate}>+ 新建文稿</Button>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-5">
              {projects.slice(0, 6).map((project) => (
                <div
                  key={project.id}
                  className="bg-white rounded-xl border border-[#E8E4DE] overflow-hidden cursor-pointer hover:shadow-lg transition-all duration-200"
                  onClick={() => navigate(`/project/${project.id}`)}
                >
                  {/* 封面占位 */}
                  <div className="h-32 flex items-center justify-center" style={{ background: 'var(--almond)' }}>
                    <span className="text-4xl opacity-50">📄</span>
                  </div>

                  {/* 内容 */}
                  <div className="p-4">
                    <h4 className="font-medium text-sm mb-3 line-clamp-2" style={{ color: 'var(--ink)' }}>
                      {project.title || '未命名文稿'}
                    </h4>
                    <div className="flex items-center justify-between">
                      <span className="text-xs" style={{ color: 'var(--tea)' }}>
                        {formatTime(project.updated_at)}
                      </span>
                      <span
                        className="text-xs px-2 py-0.5 rounded"
                        style={{
                          background: project.status === 'PUBLISHED'
                            ? 'rgba(143, 165, 143, 0.15)'
                            : project.status === 'INIT'
                            ? 'var(--almond)'
                            : 'rgba(201, 167, 167, 0.15)',
                          color: project.status === 'PUBLISHED'
                            ? 'var(--bamboo)'
                            : project.status === 'INIT'
                            ? 'var(--tea)'
                            : 'var(--cinnabar)'
                        }}
                      >
                        {project.status === 'PUBLISHED' ? '已完成' : project.status === 'INIT' ? '待启' : '进行中'}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="py-6 text-center border-t border-[#E8E4DE]">
        <p className="text-sm" style={{ color: 'var(--tea)' }}>
          文渊阁 · AI 爆款文章创作器
        </p>
      </div>
    </div>
  )
}
