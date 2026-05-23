import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuthStore } from '../stores/authStore'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Card } from '../components/ui/Card'
import { WorkflowPanel } from '../components/workflow/WorkflowPanel'

export default function Profile() {
  const { user, logout } = useAuthStore()
  const [apiKey, setApiKey] = useState('')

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
              <h1 className="font-serif text-base" style={{ color: 'var(--ink)' }}>用户设置</h1>
              <p className="text-xs" style={{ color: 'var(--tea)' }}>首页</p>
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8">
          <div className="max-w-2xl mx-auto">
            <h2 className="font-serif text-2xl mb-6" style={{ color: 'var(--ink)' }}>用户设置</h2>

            <div className="space-y-6">
              {/* User Info */}
              <Card className="bg-white">
                <h3 className="font-serif mb-4" style={{ color: 'var(--ink)' }}>基本信息</h3>
                <div className="space-y-4">
                  <Input label="用户名" value={user?.username || ''} disabled />
                  <Input label="邮箱" value={user?.email || ''} disabled />
                </div>
              </Card>

              {/* API Settings */}
              <Card className="bg-white">
                <h3 className="font-serif mb-4" style={{ color: 'var(--ink)' }}>API 设置</h3>
                <Input
                  label="DeepSeek API Key"
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="sk-..."
                />
                <p className="text-xs mt-2" style={{ color: 'var(--tea)' }}>
                  用于调用 DeepSeek V3 模型生成内容
                </p>
              </Card>

              {/* Danger Zone */}
              <Card className="bg-white">
                <h3 className="font-serif mb-4" style={{ color: 'var(--cinnabar)' }}>危险区域</h3>
                <Button variant="danger" onClick={logout}>
                  退出登录
                </Button>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
