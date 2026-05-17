import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { workflowApi } from '../api/client'
import { Card } from '../components/ui/Card'

export default function WorkflowPage() {
  const { projectId } = useParams()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (projectId) {
      workflowApi.getByProject(projectId).then(({ data }) => {
        setData(data)
        setLoading(false)
      })
    }
  }, [projectId])

  if (loading) return <div className="text-white p-8">加载中...</div>

  return (
    <div className="min-h-screen bg-deep-space-void p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold text-white mb-2">Workflow 状态</h1>
        <p className="text-gray-400 mb-6">
          项目 #{projectId} · 当前状态：<span className="text-accent-primary">{data?.current_status}</span>
        </p>

        {data?.last_error && (
          <Card className="bg-red-900/20 border border-red-500/30 mb-6">
            <h3 className="text-red-400 font-medium mb-2">最近错误</h3>
            <p className="text-red-300 text-sm">{data.last_error}</p>
          </Card>
        )}

        <h2 className="text-white font-semibold mb-3">执行历史</h2>
        <div className="space-y-2">
          {data?.records?.length === 0 && (
            <p className="text-gray-500">暂无执行记录</p>
          )}
          {data?.records?.map((r, i) => (
            <Card key={i} className={`flex items-center gap-4 ${r.success ? 'border-green-500/20' : 'border-red-500/20'}`}>
              <span className={`w-2 h-2 rounded-full ${r.success ? 'bg-green-500' : 'bg-red-500'}`} />
              <span className="text-gray-300 text-sm">{r.step}</span>
              <span className="text-gray-500 text-xs">{r.started_at}</span>
              {!r.success && r.error && (
                <span className="text-red-400 text-xs ml-auto">{r.error}</span>
              )}
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}