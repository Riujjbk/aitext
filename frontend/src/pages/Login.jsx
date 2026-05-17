import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../stores/authStore'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'

export default function Login() {
  const [isRegister, setIsRegister] = useState(false)
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const { login, register, isLoading } = useAuthStore()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    try {
      if (isRegister) {
        await register(username, email, password)
      } else {
        await login(username, password)
      }
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.detail || '操作失败')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-deep-space-void">
      <div
        className="w-full max-w-md p-8 rounded-2xl bg-deep-space-elevated shadow-2xl animate-in"
        style={{ animationDelay: '0ms' }}
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-display font-bold text-accent-primary">
            AI 创作平台
          </h1>
          <p className="text-gray-400 mt-2">AI Content Creator</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="用户名"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="输入用户名"
            required
          />

          {isRegister && (
            <Input
              label="邮箱"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="输入邮箱"
              required
            />
          )}

          <Input
            label="密码"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="输入密码"
            required
          />

          {error && (
            <p className="text-sm text-status-error">{error}</p>
          )}

          <Button
            type="submit"
            className="w-full"
            isLoading={isLoading}
          >
            {isRegister ? '注册' : '登录'}
          </Button>
        </form>

        {/* Toggle */}
        <p className="mt-6 text-center text-gray-400 text-sm">
          {isRegister ? '已有账号？' : '还没有账号？'}
          <button
            type="button"
            onClick={() => {
              setIsRegister(!isRegister)
              setError('')
            }}
            className="text-accent-primary hover:underline ml-1"
          >
            {isRegister ? '立即登录' : '立即注册'}
          </button>
        </p>
      </div>
    </div>
  )
}