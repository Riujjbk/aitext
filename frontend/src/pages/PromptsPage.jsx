import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { promptsApi } from '../api/client'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { WorkflowPanel } from '../components/workflow/WorkflowPanel'

export default function PromptsPage() {
  const [prompts, setPrompts] = useState([])
  const [selected, setSelected] = useState(null)
  const [detail, setDetail] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    promptsApi.list().then(({ data }) => {
      setPrompts(data.prompts || [])
      setLoading(false)
    })
  }, [])

  const handleSelect = async (name) => {
    setSelected(name)
    try {
      const { data } = await promptsApi.get(name)
      setDetail(data)
    } catch (e) {
      setDetail(null)
    }
  }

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
              <h1 className="font-serif text-base" style={{ color: 'var(--ink)' }}>Prompt 管理</h1>
              <p className="text-xs" style={{ color: 'var(--tea)' }}>首页</p>
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8">
          <div className="max-w-6xl mx-auto">
            <h2 className="font-serif text-2xl mb-6" style={{ color: 'var(--ink)' }}>Prompt 管理</h2>

            <div className="grid grid-cols-3 gap-6">
              {/* Left List */}
              <div className="space-y-3">
                {loading ? (
                  [1, 2, 3].map(i => (
                    <div key={i} className="bg-white border border-[#E8E4DE] p-4 animate-pulse">
                      <div className="h-4 bg-[#E8E4DE] rounded w-1/2 mb-2"></div>
                      <div className="h-3 bg-[#E8E4DE] rounded w-3/4"></div>
                    </div>
                  ))
                ) : prompts.length === 0 ? (
                  <div className="text-center py-10" style={{ color: 'var(--tea)' }}>
                    暂无 Prompt
                  </div>
                ) : (
                  prompts.map(p => (
                    <Card
                      key={p.name}
                      hover
                      onClick={() => handleSelect(p.name)}
                      className={`cursor-pointer ${selected === p.name ? 'border-cinnabar' : ''}`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-serif" style={{ color: 'var(--ink)' }}>{p.name}</span>
                        <Badge>{p.version}</Badge>
                      </div>
                      <p className="text-sm" style={{ color: 'var(--tea)' }}>{p.description}</p>
                      {p.variables?.length > 0 && (
                        <p className="text-xs mt-1" style={{ color: 'var(--tea)' }}>变量: {p.variables?.join(', ')}</p>
                      )}
                    </Card>
                  ))
                )}
              </div>

              {/* Right Detail */}
              <div className="col-span-2">
                {detail ? (
                  <Card className="bg-white">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-serif text-lg" style={{ color: 'var(--ink)' }}>{detail.name}</h3>
                      <Badge>v{detail.version}</Badge>
                    </div>
                    <div className="mb-4 p-3 border border-[#E8E4DE]" style={{ background: 'var(--almond)' }}>
                      <span className="text-sm" style={{ color: 'var(--tea)' }}>调用统计：</span>
                      <span className="ml-2 text-sm" style={{ color: 'var(--ink)' }}>{detail.stats?.total || 0} 次</span>
                      <span className="ml-4 text-sm" style={{ color: 'var(--bamboo)' }}>{detail.stats?.success_rate || 0} 成功率</span>
                    </div>
                    {detail.variables?.length > 0 && (
                      <div className="mb-4">
                        <h4 className="text-sm mb-2" style={{ color: 'var(--ink)' }}>变量：</h4>
                        <div className="flex flex-wrap gap-2">
                          {detail.variables.map((v, i) => (
                            <span key={i} className="px-2 py-1 text-xs border border-[#D4D0C8]" style={{ color: 'var(--tea)' }}>
                              {v}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    <div>
                      <h4 className="text-sm mb-2" style={{ color: 'var(--ink)' }}>Prompt 内容：</h4>
                      <pre
                        className="p-4 border border-[#E8E4DE] text-sm overflow-auto whitespace-pre-wrap max-h-80"
                        style={{ background: 'var(--almond)', color: 'var(--ink)', fontFamily: "'LXGW WenKai', monospace" }}
                      >
                        {detail.content}
                      </pre>
                    </div>
                  </Card>
                ) : (
                  <div className="text-center py-20 bg-white border border-[#E8E4DE]">
                    <div className="w-12 h-12 border border-[#D4D0C8] flex items-center justify-center mx-auto mb-4" style={{ background: 'var(--almond)' }}>
                      <span className="text-2xl" style={{ color: 'var(--tea)' }}>📜</span>
                    </div>
                    <p style={{ color: 'var(--tea)' }}>点击左侧 Prompt 查看详情</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
