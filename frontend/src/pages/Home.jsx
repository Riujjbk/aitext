import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { clsx } from 'clsx'
import { useProjectStore } from '../stores/projectStore'
import { useAuthStore } from '../stores/authStore'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Card } from '../components/ui/Card'
import { Modal } from '../components/ui/Modal'

const PLATFORM_OPTIONS = [
  { value: 'xiaohongshu', label: '小红书' },
  { value: 'zhihu', label: '知乎' },
  { value: 'juejin', label: '掘金' },
  { value: 'wechat', label: '公众号' },
]

const STYLE_OPTIONS = [
  { value: 'professional', label: '专业' },
  { value: 'casual', label: '轻松' },
  { value: 'humorous', label: '幽默' },
]

const STATUS_COLORS = {
  INIT: 'bg-gray-500',
  TITLE_GENERATING: 'bg-status-running animate-pulse',
  TITLE_GENERATED: 'bg-status-success',
  TITLE_SELECTED: 'bg-status-success',
  OUTLINE_GENERATING: 'bg-status-running animate-pulse',
  OUTLINE_GENERATED: 'bg-status-success',
  OUTLINE_EDITED: 'bg-status-success',
  CONTENT_GENERATING: 'bg-status-running animate-pulse',
  CONTENT_GENERATED: 'bg-status-success',
  IMAGE_ANALYZING: 'bg-status-running animate-pulse',
  IMAGE_ANALYZED: 'bg-status-success',
  IMAGE_FETCHING: 'bg-status-running animate-pulse',
  IMAGE_FETCHED: 'bg-status-success',
  PUBLISHED: 'bg-accent-primary',
}

const STATUS_LABELS = {
  INIT: '待开始',
  TITLE_GENERATING: '生成标题中',
  TITLE_GENERATED: '待选择',
  TITLE_SELECTED: '已选标题',
  OUTLINE_GENERATING: '生成大纲中',
  OUTLINE_GENERATED: '待编辑',
  OUTLINE_EDITED: '大纲已定',
  CONTENT_GENERATING: '生成正文中',
  CONTENT_GENERATED: '正文完成',
  IMAGE_ANALYZING: '分析配图中',
  IMAGE_ANALYZED: '待获取',
  IMAGE_FETCHING: '获取配图中',
  IMAGE_FETCHED: '已完成',
  PUBLISHED: '已发布',
}

export default function Home() {
  const { user, logout } = useAuthStore()
  const { projects, fetchProjects, createProject, isLoading } = useProjectStore()
  const [showModal, setShowModal] = useState(false)
  const [newProject, setNewProject] = useState({ title: '', style: 'professional', platform: 'xiaohongshu' })
  const navigate = useNavigate()

  useEffect(() => {
    fetchProjects()
  }, [])

  const handleCreateProject = async () => {
    if (!newProject.title.trim()) return
    const project = await createProject(newProject.title, newProject.style, newProject.platform)
    setShowModal(false)
    setNewProject({ title: '', style: 'professional', platform: 'xiaohongshu' })
    navigate(`/project/${project.id}`)
  }

  return (
    <div className="min-h-screen bg-deep-space-void">
      {/* Header */}
      <header className="h-16 bg-deep-space-secondary border-b border-white/6 flex items-center justify-between px-6">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-accent-primary/20 flex items-center justify-center">
            <span className="text-accent-primary text-lg">◈</span>
          </div>
          <h1 className="text-xl font-display font-bold text-accent-primary">AI 创作平台</h1>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-gray-400">{user?.username}</span>
          <button
            onClick={logout}
            className="text-gray-400 hover:text-white transition-colors duration-200 px-3 py-1 rounded hover:bg-white/5"
          >
            退出
          </button>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-6xl mx-auto p-6">
        {/* Actions */}
        <div className="flex items-center justify-between mb-8 animate-in" style={{ animationDelay: '0ms' }}>
          <h2 className="text-2xl font-display font-semibold">我的项目</h2>
          <Button onClick={() => setShowModal(true)} className="hover:shadow-lg hover:shadow-accent-primary/20 transition-shadow duration-300">
            + 新建项目
          </Button>
        </div>

        {/* Projects Grid - Loading Skeleton */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-deep-space-elevated rounded-xl p-5 animate-pulse">
                <div className="h-4 bg-white/10 rounded w-3/4 mb-3"></div>
                <div className="h-3 bg-white/5 rounded w-1/2 mb-2"></div>
                <div className="h-3 bg-white/5 rounded w-1/3"></div>
              </div>
            ))}
          </div>
        ) : projects.length === 0 ? (
          <div className="text-center py-20 animate-in">
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-deep-space-elevated flex items-center justify-center">
              <span className="text-4xl opacity-50">📝</span>
            </div>
            <p className="text-gray-400 mb-4">还没有项目</p>
            <Button onClick={() => setShowModal(true)}>创建第一个项目</Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {projects.map((project, index) => (
              <div
                key={project.id}
                className="animate-in"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <Card
                  hover
                  onClick={() => navigate(`/project/${project.id}`)}
                  className="group relative overflow-hidden"
                >
                  {/* Hover glow effect */}
                  <div className="absolute inset-0 bg-gradient-to-r from-accent-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                  <div className="relative flex items-start justify-between mb-3">
                    <h3 className="font-semibold text-white truncate pr-2">{project.title}</h3>
                    <span
                      className={clsx(
                        'px-2 py-0.5 rounded text-xs text-white flex-shrink-0',
                        STATUS_COLORS[project.status] || 'bg-gray-500'
                      )}
                    >
                      {STATUS_LABELS[project.status] || project.status}
                    </span>
                  </div>
                  <p className="text-sm text-gray-400">
                    {project.platform || '未选择平台'} · {project.style || '未选择风格'}
                  </p>
                  <p className="text-xs text-gray-500 mt-2">
                    {new Date(project.updated_at).toLocaleDateString('zh-CN')}
                  </p>

                  {/* Arrow indicator */}
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <span className="text-accent-primary">→</span>
                  </div>
                </Card>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Create Modal */}
      {showModal && (
        <Modal onClose={() => setShowModal(false)}>
          <h2 className="text-xl font-semibold mb-4">新建项目</h2>
          <div className="space-y-4">
            <Input
              label="主题"
              value={newProject.title}
              onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
              placeholder="输入文章主题，如：AI办公效率"
            />

            <div>
              <label className="block text-sm font-medium text-gray-200 mb-1">平台</label>
              <select
                value={newProject.platform}
                onChange={(e) => setNewProject({ ...newProject, platform: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg bg-deep-space-elevated border border-white/10 text-white"
              >
                {PLATFORM_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-200 mb-1">风格</label>
              <select
                value={newProject.style}
                onChange={(e) => setNewProject({ ...newProject, style: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg bg-deep-space-elevated border border-white/10 text-white"
              >
                {STYLE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>

            <div className="flex gap-3 pt-4">
              <Button onClick={handleCreateProject} isLoading={isLoading}>
                创建
              </Button>
              <Button variant="secondary" onClick={() => setShowModal(false)}>
                取消
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
