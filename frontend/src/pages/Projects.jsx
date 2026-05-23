import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useProjectStore } from '../stores/projectStore'
import { Button } from '../components/ui/Button'

const STATUS_FILTERS = [
  { key: 'all', label: '全部' },
  { key: 'INIT', label: '待启' },
  { key: 'TITLE_GENERATING', label: '标题生成' },
  { key: 'TITLE_GENERATED', label: '待选择' },
  { key: 'OUTLINE_GENERATING', label: '大纲生成' },
  { key: 'CONTENT_GENERATING', label: '正文生成' },
  { key: 'PUBLISHED', label: '已完成' },
]

const STATUS_COLORS = {
  'INIT': { bg: 'var(--almond)', text: 'var(--tea)' },
  'TITLE_GENERATING': { bg: 'rgba(201, 167, 167, 0.15)', text: 'var(--cinnabar)' },
  'TITLE_GENERATED': { bg: 'rgba(201, 167, 167, 0.15)', text: 'var(--cinnabar)' },
  'TITLE_SELECTED': { bg: 'rgba(201, 167, 167, 0.15)', text: 'var(--cinnabar)' },
  'OUTLINE_GENERATING': { bg: 'rgba(201, 167, 167, 0.15)', text: 'var(--cinnabar)' },
  'OUTLINE_GENERATED': { bg: 'rgba(201, 167, 167, 0.15)', text: 'var(--cinnabar)' },
  'OUTLINE_EDITED': { bg: 'rgba(201, 167, 167, 0.15)', text: 'var(--cinnabar)' },
  'CONTENT_GENERATING': { bg: 'rgba(201, 167, 167, 0.15)', text: 'var(--cinnabar)' },
  'CONTENT_GENERATED': { bg: 'rgba(143, 165, 143, 0.15)', text: 'var(--bamboo)' },
  'IMAGE_ANALYZING': { bg: 'rgba(201, 167, 167, 0.15)', text: 'var(--cinnabar)' },
  'IMAGE_ANALYZED': { bg: 'rgba(143, 165, 143, 0.15)', text: 'var(--bamboo)' },
  'IMAGE_FETCHING': { bg: 'rgba(201, 167, 167, 0.15)', text: 'var(--cinnabar)' },
  'IMAGE_FETCHED': { bg: 'rgba(143, 165, 143, 0.15)', text: 'var(--bamboo)' },
  'PUBLISHED': { bg: 'rgba(143, 165, 143, 0.15)', text: 'var(--bamboo)' },
}

const STATUS_LABELS = {
  'INIT': '待启',
  'TITLE_GENERATING': '标题生成中',
  'TITLE_GENERATED': '待选择',
  'TITLE_SELECTED': '已选标题',
  'OUTLINE_GENERATING': '大纲生成中',
  'OUTLINE_GENERATED': '大纲已生成',
  'OUTLINE_EDITED': '大纲已编辑',
  'CONTENT_GENERATING': '正文生成中',
  'CONTENT_GENERATED': '正文已生成',
  'IMAGE_ANALYZING': '配图分析中',
  'IMAGE_ANALYZED': '配图已分析',
  'IMAGE_FETCHING': '配图获取中',
  'IMAGE_FETCHED': '配图已获取',
  'PUBLISHED': '已完成',
}

function formatTime(dateStr) {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  const now = new Date()
  const diff = now - date
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))

  if (days === 0) return '今天'
  if (days === 1) return '昨天'
  if (days < 7) return `${days}天前`
  return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })
}

export default function Projects() {
  const navigate = useNavigate()
  const { projects, fetchProjects, isLoading } = useProjectStore()
  const [statusFilter, setStatusFilter] = useState('all')

  useEffect(() => {
    fetchProjects()
  }, [fetchProjects])

  const filteredProjects = statusFilter === 'all'
    ? projects
    : projects.filter(p => p.status === statusFilter)

  return (
    <div className="min-h-screen" style={{ background: 'var(--cloud, #F5F2ED)' }}>
      {/* Header */}
      <header className="bg-white border-b border-[#E8E4DE] sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/')}
                className="text-sm"
                style={{ color: 'var(--tea)' }}
              >
                ← 返回
              </button>
              <h1 className="text-xl font-serif font-medium" style={{ color: 'var(--ink)' }}>
                我的文稿
              </h1>
              <span className="text-sm" style={{ color: 'var(--tea)' }}>
                {projects.length} 篇
              </span>
            </div>
            <Button onClick={() => navigate('/project/new')}>
              + 新建文稿
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-8 py-8">
        {/* Filter Tabs */}
        <div className="flex items-center gap-2 mb-8 overflow-x-auto pb-2">
          {STATUS_FILTERS.map(filter => (
            <button
              key={filter.key}
              onClick={() => setStatusFilter(filter.key)}
              className="px-4 py-2 rounded-full text-sm whitespace-nowrap transition-all"
              style={{
                background: statusFilter === filter.key ? 'var(--bamboo)' : 'white',
                color: statusFilter === filter.key ? 'white' : 'var(--tea)',
                border: statusFilter === filter.key ? 'none' : '1px solid #E8E4DE',
              }}
            >
              {filter.label}
            </button>
          ))}
        </div>

        {/* Project Grid */}
        {isLoading ? (
          <div className="text-center py-20">
            <div className="w-8 h-8 border-2 border-bamboo border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p style={{ color: 'var(--tea)' }}>加载中...</p>
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-xl border border-[#E8E4DE]">
            <div className="text-4xl mb-4">📜</div>
            <p className="mb-4" style={{ color: 'var(--tea)' }}>
              {statusFilter === 'all' ? '还没有文稿' : '没有符合条件的文稿'}
            </p>
            {statusFilter === 'all' && (
              <Button onClick={() => navigate('/project/new')}>+ 新建文稿</Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredProjects.map(project => {
              const statusColor = STATUS_COLORS[project.status] || { bg: 'var(--almond)', text: 'var(--tea)' }
              const statusLabel = STATUS_LABELS[project.status] || project.status

              return (
                <div
                  key={project.id}
                  className="bg-white rounded-xl border border-[#E8E4DE] overflow-hidden cursor-pointer hover:shadow-lg transition-all duration-200"
                  onClick={() => navigate(`/project/${project.id}`)}
                >
                  {/* 封面占位 */}
                  <div className="h-36 flex items-center justify-center" style={{ background: 'var(--almond)' }}>
                    <span className="text-5xl opacity-50">📄</span>
                  </div>

                  {/* 内容 */}
                  <div className="p-5">
                    <h3 className="font-medium mb-3 line-clamp-2" style={{ color: 'var(--ink)' }}>
                      {project.title || '未命名文稿'}
                    </h3>
                    <div className="flex items-center justify-between">
                      <span className="text-xs" style={{ color: 'var(--tea)' }}>
                        {formatTime(project.updated_at)}
                      </span>
                      <span
                        className="text-xs px-2 py-1 rounded"
                        style={{
                          background: statusColor.bg,
                          color: statusColor.text,
                        }}
                      >
                        {statusLabel}
                      </span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}
