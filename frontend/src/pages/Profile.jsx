import { useState } from 'react'
import { useAuthStore } from '../stores/authStore'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Card } from '../components/ui/Card'

export default function Profile() {
  const { user, logout } = useAuthStore()
  const [apiKey, setApiKey] = useState('')

  return (
    <div className="min-h-screen bg-deep-space-void">
      <header className="h-16 bg-deep-space-secondary border-b border-white/6 flex items-center px-6">
        <h1 className="text-xl font-display font-bold text-accent-primary">AI 创作平台</h1>
      </header>

      <main className="max-w-2xl mx-auto p-6">
        <h2 className="text-2xl font-display font-semibold mb-6">用户设置</h2>

        <div className="space-y-6">
          {/* User Info */}
          <Card>
            <h3 className="font-semibold mb-4">基本信息</h3>
            <div className="space-y-4">
              <Input label="用户名" value={user?.username || ''} disabled />
              <Input label="邮箱" value={user?.email || ''} disabled />
            </div>
          </Card>

          {/* API Settings */}
          <Card>
            <h3 className="font-semibold mb-4">API 设置</h3>
            <Input
              label="DeepSeek API Key"
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="sk-..."
            />
            <p className="text-xs text-gray-500 mt-2">
              用于调用 DeepSeek V3 模型生成内容
            </p>
          </Card>

          {/* Danger Zone */}
          <Card>
            <h3 className="font-semibold mb-4 text-status-error">危险区域</h3>
            <Button variant="danger" onClick={logout}>
              退出登录
            </Button>
          </Card>
        </div>
      </main>
    </div>
  )
}