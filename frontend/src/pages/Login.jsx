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
    <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--cloud, #F5F2ED)' }}>
      <div className="w-full max-w-md p-8 animate-in">
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="w-16 h-16 border border-[#D4D0C8] flex items-center justify-center mx-auto mb-4" style={{ background: 'var(--almond, #F0EBE3)' }}>
            <svg className="w-8 h-8" viewBox="0 0 32 32" fill="none">
              <rect x="4" y="2" width="24" height="28" rx="1" stroke="#8FA58F" strokeWidth="1.5"/>
              <line x1="8" y1="8" x2="24" y2="8" stroke="#8FA58F" strokeWidth="1"/>
              <line x1="8" y1="12" x2="20" y2="12" stroke="#8FA58F" strokeWidth="1"/>
              <line x1="8" y1="16" x2="24" y2="16" stroke="#8FA58F" strokeWidth="1"/>
              <line x1="8" y1="20" x2="16" y2="20" stroke="#8FA58F" strokeWidth="1"/>
              <path d="M20 22 L26 28" stroke="#C9A7A7" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </div>
          <h1 className="font-serif text-2xl mb-2" style={{ color: 'var(--ink, #4A4A4A)' }}>文渊阁</h1>
          <p className="text-sm tracking-widest" style={{ color: 'var(--tea, #B8A99A)' }}>提笔撰文</p>
        </div>

        {/* Form */}
        <div className="bg-white border border-[#E8E4DE] shadow-ink p-8">
          <h2 className="font-serif text-lg text-center mb-6" style={{ color: 'var(--ink)' }}>
            {isRegister ? '注册账号' : '登录'}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">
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
              <p className="text-sm text-cinnabar">{error}</p>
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
          <div className="ink-divider mt-6 mb-6" />
          <p className="text-center text-sm" style={{ color: 'var(--tea)' }}>
            {isRegister ? '已有账号？' : '还没有账号？'}
            <button
              type="button"
              onClick={() => {
                setIsRegister(!isRegister)
                setError('')
              }}
              className="ml-1 hover:underline"
              style={{ color: 'var(--cinnabar)' }}
            >
              {isRegister ? '立即登录' : '立即注册'}
            </button>
          </p>
        </div>
      </div>
    </div>
  )
}
