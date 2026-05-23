import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { workflowApi } from '../api/client'
import { Card } from '../components/ui/Card'
import { WorkflowPanel } from '../components/workflow/WorkflowPanel'

export default function WorkflowPage() {
  const { projectId } = useParams()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (projectId) {
      workflowApi.getByProject(projectId).then(({ data }) => {
        setData(data)
        setLoading(false)
      }).catch(() => {
        setLoading(false)
      })
    }
  }, [projectId])

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: 'var(--cloud, #F5F2ED)' }}>
      {/* Left Sidebar */}
      <WorkflowPanel projectStatus="INIT" />

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Top Bar */}
        <header className="h-16 flex items-center justify-between px-8 border-b border-[#E8E4DE]" style={{ background: 'rgba(245, 242, 237, 0.8)' }}>
          <div className="flex items-center gap-6">
            <Link to="/" className="tooltip" data-tip="返回">
              <svg className="w-5 h-5" style={{ color: 'var(--tea)' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                <path d="M19 12H5M12 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </Link>
            <div>
              <h1 className="font-serif text-base" style={{ color: 'var(--ink)' }}>Workflow</h1>
              <p className="text-xs" style={{ color: 'var(--tea)' }}>首页</p>
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8">
          <div className="max-w-4xl mx-auto">
            <h2 className="font-serif text-2xl mb-2" style={{ color: 'var(--ink)' }}>Workflow 状态</h2>
            <p className="text-sm mb-6" style={{ color: 'var(--tea)' }}>
              项目 #{projectId} · 当前状态：<span style={{ color: 'var(--cinnabar)' }}>{data?.current_status || '加载中'}</span>
            </p>

            {data?.last_error && (
              <Card className="mb-6" style={{ borderColor: 'var(--cinnabar)', background: 'rgba(201, 167, 167, 0.1)' }}>
                <h3 className="font-serif mb-2" style={{ color: 'var(--cinnabar)' }}>最近错误</h3>
                <p className="text-sm" style={{ color: 'var(--ink)' }}>{data.last_error}</p>
              </Card>
            )}

            <h3 className="font-serif text-base mb-3" style={{ color: 'var(--ink)' }}>执行历史</h3>
            <div className="space-y-2">
              {loading ? (
                [1, 2, 3].map(i => (
                  <div key={i} className="bg-white border border-[#E8E4DE] p-4 animate-pulse">
                    <div className="h-4 bg-[#E8E4DE] rounded w-1/3"></div>
                  </div>
                ))
              ) : data?.records?.length === 0 ? (
                <div className="text-center py-10" style={{ color: 'var(--tea)' }}>
                  暂无执行记录
                </div>
              ) : (
                data?.records?.map((r, i) => (
                  <Card key={i} className={`flex items-center gap-4`} style={{ borderLeft: `3px solid ${r.success ? 'var(--bamboo)' : 'var(--cinnabar)'}` }}>
                    <span className={`w-2 h-2 rounded-full`} style={{ background: r.success ? 'var(--bamboo)' : 'var(--cinnabar)' }} />
                    <span className="text-sm" style={{ color: 'var(--ink)' }}>{r.step}</span>
                    <span className="text-xs" style={{ color: 'var(--tea)' }}>{r.started_at}</span>
                    {!r.success && r.error && (
                      <span className="text-xs ml-auto" style={{ color: 'var(--cinnabar)' }}>{r.error}</span>
                    )}
                  </Card>
                ))
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
