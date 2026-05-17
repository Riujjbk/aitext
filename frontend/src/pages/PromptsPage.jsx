import { useEffect, useState } from 'react'
import { promptsApi } from '../api/client'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'

export default function PromptsPage() {
  const [prompts, setPrompts] = useState([])
  const [selected, setSelected] = useState(null)
  const [detail, setDetail] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    promptsApi.list().then(({ data }) => {
      setPrompts(data.prompts)
      setLoading(false)
    })
  }, [])

  const handleSelect = async (name) => {
    setSelected(name)
    const { data } = await promptsApi.get(name)
    setDetail(data)
  }

  return (
    <div className="min-h-screen bg-deep-space-void p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-2xl font-bold text-white mb-6">Prompt 管理</h1>

        <div className="grid grid-cols-3 gap-6">
          {/* 左侧列表 */}
          <div className="space-y-3">
            {prompts.map(p => (
              <Card
                key={p.name}
                hover
                onClick={() => handleSelect(p.name)}
                className={`cursor-pointer ${selected === p.name ? 'border-accent-primary' : ''}`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-white">{p.name}</span>
                  <Badge>{p.version}</Badge>
                </div>
                <p className="text-sm text-gray-400">{p.description}</p>
                <p className="text-xs text-gray-500 mt-1">变量: {p.variables?.join(', ')}</p>
              </Card>
            ))}
          </div>

          {/* 右侧详情 */}
          <div className="col-span-2">
            {detail ? (
              <Card className="bg-deep-space-elevated">
                <h2 className="text-lg font-semibold text-white mb-4">{detail.name}</h2>
                <div className="mb-4">
                  <span className="text-gray-400 text-sm">调用统计：</span>
                  <span className="ml-2 text-white">{detail.stats.total} 次</span>
                  <span className="ml-2 text-green-400">{detail.stats.success_rate} 成功率</span>
                </div>
                <div className="mb-4">
                  <h3 className="text-white text-sm mb-2">变量：{detail.variables?.join(', ')}</h3>
                </div>
                <div>
                  <h3 className="text-white text-sm mb-2">Prompt 内容：</h3>
                  <pre className="bg-deep-space-secondary p-4 rounded-lg text-gray-300 text-sm overflow-auto whitespace-pre-wrap max-h-96">
                    {detail.content}
                  </pre>
                </div>
              </Card>
            ) : (
              <div className="text-gray-500 text-center py-20">
                点击左侧 Prompt 查看详情
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}