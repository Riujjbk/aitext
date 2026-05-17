# v0.1.0 MVP 前端实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建前端基础结构、页面组件，通过 API 与后端对接

**Architecture:** React + Vite + TailwindCSS + Zustand + React Query，前端状态与后端API分离

**Tech Stack:** React 18, Vite, Tailwind CSS, Zustand, React Query, React Router

---

## 文件结构

```
frontend/
├── package.json
├── vite.config.js
├── tailwind.config.js
├── index.html
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── index.css
    ├── api/
    │   └── client.js           # API 客户端
    ├── stores/
    │   ├── authStore.js         # 认证状态
    │   └── projectStore.js      # 项目状态
    ├── pages/
    │   ├── Login.jsx
    │   ├── Home.jsx
    │   ├── Project.jsx
    │   └── Profile.jsx
    ├── components/
    │   ├── ui/                  # 基础 UI 组件
    │   │   ├── Button.jsx
    │   │   ├── Input.jsx
    │   │   ├── Card.jsx
    │   │   └── Modal.jsx
    │   ├── workflow/
    │   │   ├── WorkflowPanel.jsx
    │   │   └── WorkflowItem.jsx
    │   ├── editor/
    │   │   ├── BlockEditor.jsx
    │   │   └── blocks/
    │   │       ├── HeadingBlock.jsx
    │   │       ├── ParagraphBlock.jsx
    │   │       └── ImageBlock.jsx
    │   └── ai/
    │       ├── AIPanel.jsx
    │       └── StreamingText.jsx
    └── hooks/
        ├── useAuth.js
        └── useProject.js
```

---

## Task 1: 前端基础结构

**Files:**
- Create: `frontend/package.json`
- Create: `frontend/vite.config.js`
- Create: `frontend/tailwind.config.js`
- Create: `frontend/index.html`
- Create: `frontend/src/main.jsx`
- Create: `frontend/src/App.jsx`
- Create: `frontend/src/index.css`

- [ ] **Step 1: 创建 frontend/package.json**

```json
{
  "name": "aiarticle-frontend",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.22.0",
    "zustand": "^4.5.0",
    "@tanstack/react-query": "^5.17.0",
    "axios": "^1.6.0",
    "clsx": "^2.1.0"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.2.0",
    "vite": "^5.0.0",
    "tailwindcss": "^3.4.0",
    "postcss": "^8.4.0",
    "autoprefixer": "^10.4.0"
  }
}
```

- [ ] **Step 2: 创建 frontend/vite.config.js**

```javascript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true
      }
    }
  }
})
```

- [ ] **Step 3: 创建 frontend/tailwind.config.js**

```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'deep-space': {
          void: '#050508',
          primary: '#0a0a0f',
          secondary: '#111118',
          elevated: '#1a1a24',
          hover: '#22222e',
        },
        accent: {
          primary: '#00d4aa',
          secondary: '#06b6d4',
        },
        status: {
          running: '#3b82f6',
          success: '#00d4aa',
          waiting: '#f59e0b',
          error: '#ef4444',
        }
      },
      fontFamily: {
        display: ['Outfit', 'system-ui', 'sans-serif'],
        body: ['Source Sans 3', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      animation: {
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        'breathe': 'breathe 2s ease-in-out infinite',
        'fade-in-up': 'fade-in-up 0.4s ease-out forwards',
      },
      keyframes: {
        'pulse-glow': {
          '0%, 100%': { boxShadow: '0 0 10px rgba(0, 212, 170, 0.3)' },
          '50%': { boxShadow: '0 0 25px rgba(0, 212, 170, 0.6)' },
        },
        'breathe': {
          '0%, 100%': { opacity: '0.6' },
          '50%': { opacity: '1' },
        },
        'fade-in-up': {
          from: { opacity: '0', transform: 'translateY(10px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
}
```

- [ ] **Step 4: 创建 frontend/index.html**

```html
<!DOCTYPE html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>AI 创作平台</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700&family=Source+Sans+3:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

- [ ] **Step 5: 创建 frontend/src/index.css**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --bg-void: #050508;
  --bg-primary: #0a0a0f;
  --bg-secondary: #111118;
  --bg-elevated: #1a1a24;
  --bg-hover: #22222e;
  --accent-primary: #00d4aa;
  --accent-secondary: #06b6d4;
  --accent-glow: rgba(0, 212, 170, 0.15);
  --status-running: #3b82f6;
  --status-success: #00d4aa;
  --status-waiting: #f59e0b;
  --status-error: #ef4444;
  --text-primary: #f5f5f7;
  --text-secondary: #a1a1aa;
  --text-tertiary: #52525b;
  --border-subtle: rgba(255, 255, 255, 0.06);
  --border-default: rgba(255, 255, 255, 0.1);
  --border-accent: rgba(0, 212, 170, 0.3);
}

body {
  @apply bg-deep-space-void text-white font-body antialiased;
}

* {
  @apply border-border-subtle;
}

.animate-in {
  animation: fade-in-up 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
```

- [ ] **Step 6: 创建 frontend/src/main.jsx**

```jsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import App from './App'
import './index.css'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      retry: 1,
    },
  },
})

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>,
)
```

- [ ] **Step 7: 创建 frontend/src/App.jsx**

```jsx
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './stores/authStore'
import Login from './pages/Login'
import Home from './pages/Home'
import Project from './pages/Project'
import Profile from './pages/Profile'

function App() {
  const { isAuthenticated } = useAuthStore()
  
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route 
        path="/" 
        element={isAuthenticated ? <Home /> : <Navigate to="/login" />} 
      />
      <Route 
        path="/project/:id" 
        element={isAuthenticated ? <Project /> : <Navigate to="/login" />} 
      />
      <Route 
        path="/profile" 
        element={isAuthenticated ? <Profile /> : <Navigate to="/login" />} 
      />
    </Routes>
  )
}

export default App
```

- [ ] **Step 8: 运行测试**

Run: `cd frontend && npm install && npm run dev`
Expected: Vite dev server 启动成功

- [ ] **Step 9: Commit**

```bash
git add frontend/
git commit -m "feat: 前端基础结构 - React + Vite + Tailwind"
```

---

## Task 2: API 客户端 + 状态管理

**Files:**
- Create: `frontend/src/api/client.js`
- Create: `frontend/src/stores/authStore.js`
- Create: `frontend/src/stores/projectStore.js`

- [ ] **Step 1: 创建 frontend/src/api/client.js**

```javascript
import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
})

// 请求拦截器：添加 token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// 响应拦截器：处理错误
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default api

// Auth
export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
}

// Projects
export const projectsApi = {
  list: () => api.get('/projects'),
  create: (data) => api.post('/projects', data),
  get: (id) => api.get(`/projects/${id}`),
  update: (id, data) => api.put(`/projects/${id}`, data),
  delete: (id) => api.delete(`/projects/${id}`),
  generateTitles: (id) => api.post(`/projects/${id}/titles`),
  selectTitle: (id, index) => api.post(`/projects/${id}/titles/select`, { index }),
  generateOutline: (id) => api.post(`/projects/${id}/outline`),
  updateOutline: (id, outline) => api.put(`/projects/${id}/outline`, outline),
  generateArticle: (id) => api.post(`/projects/${id}/article`),
}

// Tasks
export const tasksApi = {
  get: (taskId) => api.get(`/tasks/${taskId}`),
}
```

- [ ] **Step 2: 创建 frontend/src/stores/authStore.js**

```javascript
import { create } from 'zustand'
import { authApi } from '../api/client'

export const useAuthStore = create((set) => ({
  user: null,
  token: localStorage.getItem('token'),
  isAuthenticated: !!localStorage.getItem('token'),
  isLoading: false,
  
  login: async (username, password) => {
    set({ isLoading: true })
    try {
      const { data } = await authApi.login({ username, password })
      localStorage.setItem('token', data.access_token)
      set({ token: data.access_token, isAuthenticated: true, isLoading: false })
      await fetchUser()
    } catch (error) {
      set({ isLoading: false })
      throw error
    }
  },
  
  register: async (username, email, password) => {
    set({ isLoading: true })
    try {
      await authApi.register({ username, email, password })
      await useAuthStore.getState().login(username, password)
    } catch (error) {
      set({ isLoading: false })
      throw error
    }
  },
  
  logout: () => {
    localStorage.removeItem('token')
    set({ user: null, token: null, isAuthenticated: false })
  },
  
  fetchUser: async () => {
    try {
      const { data } = await authApi.me()
      set({ user: data })
    } catch (error) {
      useAuthStore.getState().logout()
    }
  },
}))

// 初始化时获取用户
if (localStorage.getItem('token')) {
  useAuthStore.getState().fetchUser()
}
```

- [ ] **Step 3: 创建 frontend/src/stores/projectStore.js**

```javascript
import { create } from 'zustand'
import { projectsApi } from '../api/client'

export const useProjectStore = create((set, get) => ({
  projects: [],
  currentProject: null,
  isLoading: false,
  
  fetchProjects: async () => {
    set({ isLoading: true })
    try {
      const { data } = await projectsApi.list()
      set({ projects: data, isLoading: false })
    } catch (error) {
      set({ isLoading: false })
      throw error
    }
  },
  
  fetchProject: async (id) => {
    set({ isLoading: true })
    try {
      const { data } = await projectsApi.get(id)
      set({ currentProject: data, isLoading: false })
      return data
    } catch (error) {
      set({ isLoading: false })
      throw error
    }
  },
  
  createProject: async (title, style, platform) => {
    const { data } = await projectsApi.create({ title, style, platform })
    set((state) => ({ projects: [data, ...state.projects] }))
    return data
  },
  
  updateProject: async (id, updates) => {
    const { data } = await projectsApi.update(id, updates)
    set((state) => ({
      projects: state.projects.map((p) => (p.id === id ? data : p)),
      currentProject: state.currentProject?.id === id ? data : state.currentProject,
    }))
    return data
  },
  
  deleteProject: async (id) => {
    await projectsApi.delete(id)
    set((state) => ({
      projects: state.projects.filter((p) => p.id !== id),
    }))
  },
  
  generateTitles: async (id) => {
    const { data } = await projectsApi.generateTitles(id)
    set((state) => ({
      currentProject: state.currentProject?.id === id ? data : state.currentProject,
    }))
    return data
  },
  
  selectTitle: async (id, index) => {
    const { data } = await projectsApi.selectTitle(id, index)
    set((state) => ({
      currentProject: state.currentProject?.id === id ? data : state.currentProject,
    }))
    return data
  },
  
  generateOutline: async (id) => {
    const { data } = await projectsApi.generateOutline(id)
    set((state) => ({
      currentProject: state.currentProject?.id === id ? data : state.currentProject,
    }))
    return data
  },
  
  updateOutline: async (id, outline) => {
    const { data } = await projectsApi.updateOutline(id, outline)
    set((state) => ({
      currentProject: state.currentProject?.id === id ? data : state.currentProject,
    }))
    return data
  },
  
  generateArticle: async (id) => {
    const { data } = await projectsApi.generateArticle(id)
    set((state) => ({
      currentProject: state.currentProject?.id === id ? data : state.currentProject,
    }))
    return data
  },
}))
```

- [ ] **Step 4: Commit**

```bash
git add frontend/src/api/client.js frontend/src/stores/
git commit -m "feat: API 客户端 + Zustand 状态管理"
```

---

## Task 3: 登录页

**Files:**
- Create: `frontend/src/pages/Login.jsx`
- Create: `frontend/src/components/ui/Button.jsx`
- Create: `frontend/src/components/ui/Input.jsx`

- [ ] **Step 1: 创建 frontend/src/components/ui/Button.jsx**

```jsx
import { clsx } from 'clsx'

export function Button({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  isLoading = false,
  className,
  ...props 
}) {
  const variants = {
    primary: 'bg-accent-primary text-deep-space-void hover:bg-accent-primary/90',
    secondary: 'bg-deep-space-elevated text-white hover:bg-deep-space-hover',
    ghost: 'bg-transparent text-white hover:bg-deep-space-hover',
    danger: 'bg-status-error text-white hover:bg-status-error/90',
  }
  
  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
  }
  
  return (
    <button
      className={clsx(
        'rounded-lg font-medium transition-all duration-200',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        'focus:outline-none focus:ring-2 focus:ring-accent-primary/50',
        variants[variant],
        sizes[size],
        className
      )}
      disabled={isLoading}
      {...props}
    >
      {isLoading ? (
        <span className="flex items-center gap-2">
          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          处理中...
        </span>
      ) : children}
    </button>
  )
}
```

- [ ] **Step 2: 创建 frontend/src/components/ui/Input.jsx**

```jsx
import { clsx } from 'clsx'

export function Input({ 
  label, 
  error,
  className,
  ...props 
}) {
  return (
    <div className="space-y-1">
      {label && (
        <label className="block text-sm font-medium text-gray-200">
          {label}
        </label>
      )}
      <input
        className={clsx(
          'w-full px-4 py-2.5 rounded-lg',
          'bg-deep-space-elevated border border-white/10',
          'text-white placeholder-gray-500',
          'focus:outline-none focus:ring-2 focus:ring-accent-primary/50 focus:border-accent-primary',
          'transition-all duration-200',
          error && 'border-status-error',
          className
        )}
        {...props}
      />
      {error && (
        <p className="text-sm text-status-error">{error}</p>
      )}
    </div>
  )
}
```

- [ ] **Step 3: 创建 frontend/src/pages/Login.jsx**

```jsx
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
```

- [ ] **Step 4: Commit**

```bash
git add frontend/src/pages/Login.jsx frontend/src/components/ui/
git commit -m "feat: 登录页 + UI 组件"
```

---

## Task 4: 首页

**Files:**
- Create: `frontend/src/pages/Home.jsx`
- Create: `frontend/src/components/ui/Card.jsx`

- [ ] **Step 1: 创建 frontend/src/components/ui/Card.jsx**

```jsx
import { clsx } from 'clsx'

export function Card({ children, className, hover = false, ...props }) {
  return (
    <div
      className={clsx(
        'rounded-xl bg-deep-space-elevated p-5',
        'border border-white/6',
        'transition-all duration-200',
        hover && 'hover:bg-deep-space-hover hover:-translate-y-1 hover:shadow-lg cursor-pointer',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}
```

- [ ] **Step 2: 创建 frontend/src/pages/Home.jsx**

```jsx
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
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
  const { projects, fetchProjects, createProject, deleteProject, isLoading } = useProjectStore()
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
        <h1 className="text-xl font-display font-bold text-accent-primary">AI 创作平台</h1>
        <div className="flex items-center gap-4">
          <span className="text-gray-400">{user?.username}</span>
          <button onClick={logout} className="text-gray-400 hover:text-white">退出</button>
        </div>
      </header>
      
      {/* Main */}
      <main className="max-w-6xl mx-auto p-6">
        {/* Actions */}
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-display font-semibold">我的项目</h2>
          <Button onClick={() => setShowModal(true)}>
            + 新建项目
          </Button>
        </div>
        
        {/* Projects Grid */}
        {isLoading ? (
          <div className="text-center py-20 text-gray-400">加载中...</div>
        ) : projects.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-400 mb-4">还没有项目</p>
            <Button onClick={() => setShowModal(true)}>创建第一个项目</Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {projects.map((project) => (
              <Card 
                key={project.id} 
                hover 
                onClick={() => navigate(`/project/${project.id}`)}
              >
                <div className="flex items-start justify-between mb-3">
                  <h3 className="font-semibold text-white truncate">{project.title}</h3>
                  <span 
                    className={clsx(
                      'px-2 py-0.5 rounded text-xs text-white',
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
              </Card>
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
```

- [ ] **Step 3: 创建 frontend/src/components/ui/Modal.jsx**

```jsx
import { useEffect } from 'react'
import { clsx } from 'clsx'

export function Modal({ children, onClose }) {
  useEffect(() => {
    const handleEsc = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', handleEsc)
    return () => document.removeEventListener('keydown', handleEsc)
  }, [onClose])
  
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative bg-deep-space-elevated rounded-xl p-6 shadow-2xl max-w-md w-full mx-4 animate-in">
        {children}
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Commit**

```bash
git add frontend/src/pages/Home.jsx frontend/src/components/ui/Card.jsx frontend/src/components/ui/Modal.jsx
git commit -m "feat: 首页 - 项目列表 + 新建项目"
```

---

## Task 5: 创作工作台

**Files:**
- Create: `frontend/src/pages/Project.jsx`
- Create: `frontend/src/components/workflow/WorkflowPanel.jsx`
- Create: `frontend/src/components/workflow/WorkflowItem.jsx`
- Create: `frontend/src/components/ai/AIPanel.jsx`

- [ ] **Step 1: 创建 frontend/src/components/workflow/WorkflowItem.jsx**

```jsx
import { clsx } from 'clsx'

const STATUS_STYLES = {
  waiting: {
    dot: 'bg-gray-500',
    text: 'text-gray-400',
    bg: 'bg-gray-500/10',
  },
  running: {
    dot: 'bg-status-running animate-pulse',
    text: 'text-status-running',
    bg: 'bg-status-running/10',
  },
  completed: {
    dot: 'bg-status-success',
    text: 'text-status-success',
    bg: 'bg-status-success/5',
  },
  failed: {
    dot: 'bg-status-error',
    text: 'text-status-error',
    bg: 'bg-status-error/10',
  },
}

export function WorkflowItem({ number, title, status, duration, onClick }) {
  const style = STATUS_STYLES[status] || STATUS_STYLES.waiting
  
  return (
    <div 
      className={clsx(
        'p-3 rounded-lg cursor-pointer transition-all duration-200',
        'hover:bg-deep-space-hover border-l-2 border-transparent',
        'hover:border-accent-primary'
      )}
      onClick={onClick}
    >
      <div className="flex items-center gap-3">
        <div className={clsx('w-6 h-6 rounded-full flex items-center justify-center', style.bg)}>
          {status === 'completed' ? (
            <svg className="w-3 h-3 text-status-success" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
            </svg>
          ) : status === 'failed' ? (
            <span className="text-xs">!</span>
          ) : (
            <span className={clsx('w-2 h-2 rounded-full', style.dot)} />
          )}
        </div>
        <div>
          <span className={clsx('text-sm', status === 'waiting' ? 'text-gray-500' : 'text-white')}>
            {number}. {title}
          </span>
          {duration && (
            <p className={clsx('text-xs', style.text)}>{duration}</p>
          )}
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: 创建 frontend/src/components/workflow/WorkflowPanel.jsx**

```jsx
import { WorkflowItem } from './WorkflowItem'

const WORKFLOW_STEPS = [
  { id: 'title', number: 1, title: '标题生成' },
  { id: 'outline', number: 2, title: '大纲生成' },
  { id: 'content', number: 3, title: '正文生成' },
  { id: 'image', number: 4, title: '配图获取' },
  { id: 'publish', number: 5, title: '发布' },
]

export function WorkflowPanel({ currentStep, projectStatus }) {
  const getStepStatus = (stepId) => {
    const statusOrder = [
      'INIT',
      'TITLE_GENERATING', 'TITLE_GENERATED', 'TITLE_SELECTED',
      'OUTLINE_GENERATING', 'OUTLINE_GENERATED', 'OUTLINE_EDITED',
      'CONTENT_GENERATING', 'CONTENT_GENERATED',
      'IMAGE_ANALYZING', 'IMAGE_ANALYZED', 'IMAGE_FETCHING', 'IMAGE_FETCHED',
      'PUBLISHED',
    ]
    
    const currentIndex = statusOrder.indexOf(projectStatus)
    const stepIndexes = {
      title: [1, 2],
      outline: [3, 4, 5],
      content: [6, 7],
      image: [8, 9, 10, 11],
      publish: [12],
    }
    
    const stepMinIndex = Math.min(...stepIndexes[stepId])
    const stepMaxIndex = Math.max(...stepIndexes[stepId])
    
    if (currentIndex < stepMinIndex) return 'waiting'
    if (currentIndex >= stepMaxIndex) return 'completed'
    if (currentIndex === stepMinIndex) return 'running'
    return 'completed'
  }
  
  return (
    <div className="w-64 bg-deep-space-secondary p-4">
      <h3 className="text-sm font-semibold text-gray-400 mb-4">创作流程</h3>
      <div className="space-y-1">
        {WORKFLOW_STEPS.map((step) => (
          <WorkflowItem
            key={step.id}
            number={step.number}
            title={step.title}
            status={getStepStatus(step.id)}
          />
        ))}
      </div>
    </div>
  )
}
```

- [ ] **Step 3: 创建 frontend/src/components/ai/AIPanel.jsx**

```jsx
import { clsx } from 'clsx'

export function AIPanel({ agentName, status, tokenUsed, logs, streamingText }) {
  return (
    <div className="w-80 bg-deep-space-secondary p-4">
      <h3 className="text-sm font-semibold text-gray-400 mb-4">AI Agent 状态</h3>
      
      {/* Current Agent */}
      <div className="mb-4">
        <label className="text-xs text-gray-500">当前 Agent</label>
        <div className={clsx(
          'p-3 rounded-lg mt-1',
          status === 'running' ? 'bg-status-running/10 border border-status-running/30' : 'bg-deep-space-elevated'
        )}>
          <p className="text-sm font-medium text-white">
            {agentName || '等待中'}
          </p>
          <p className={clsx(
            'text-xs mt-1',
            status === 'running' ? 'text-status-running' : 'text-gray-500'
          )}>
            {status === 'running' ? '运行中...' : '空闲'}
          </p>
        </div>
      </div>
      
      {/* Token */}
      <div className="mb-4">
        <label className="text-xs text-gray-500">Token 消耗</label>
        <div className="bg-deep-space-elevated p-3 rounded-lg mt-1">
          <div className="flex items-center gap-2">
            <div className="flex-1 h-2 bg-gray-700 rounded-full overflow-hidden">
              <div 
                className="h-full bg-accent-primary transition-all duration-300"
                style={{ width: `${Math.min((tokenUsed / 4000) * 100, 100)}%` }}
              />
            </div>
            <span className="text-sm text-white">{tokenUsed || 0}</span>
          </div>
          <p className="text-xs text-gray-500 mt-1">输入 0 / 输出 {tokenUsed || 0}</p>
        </div>
      </div>
      
      {/* Logs */}
      <div className="mb-4">
        <label className="text-xs text-gray-500">任务日志</label>
        <div className="bg-deep-space-elevated p-3 rounded-lg mt-1 h-40 overflow-y-auto font-mono text-xs">
          {logs.length === 0 ? (
            <p className="text-gray-500">暂无日志</p>
          ) : (
            logs.map((log, i) => (
              <p key={i} className="text-gray-300 mb-1">{log}</p>
            ))
          )}
        </div>
      </div>
      
      {/* Streaming */}
      {streamingText && (
        <div>
          <label className="text-xs text-gray-500">流式输出</label>
          <div className="bg-deep-space-elevated p-3 rounded-lg mt-1">
            <p className="text-sm text-white whitespace-pre-wrap">
              {streamingText}
              <span className="animate-pulse">▋</span>
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 4: 创建 frontend/src/pages/Project.jsx**

```jsx
import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useProjectStore } from '../stores/projectStore'
import { WorkflowPanel } from '../components/workflow/WorkflowPanel'
import { AIPanel } from '../components/ai/AIPanel'
import { Button } from '../components/ui/Button'

export default function Project() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { currentProject, fetchProject, generateTitles, selectTitle, generateOutline, generateArticle } = useProjectStore()
  const [logs, setLogs] = useState([])
  
  useEffect(() => {
    fetchProject(id)
  }, [id])
  
  const addLog = (msg) => setLogs((prev) => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`])
  
  const handleGenerateTitles = async () => {
    addLog('开始生成标题...')
    try {
      await generateTitles(id)
      addLog('标题生成完成')
    } catch (e) {
      addLog(`错误: ${e.message}`)
    }
  }
  
  const handleSelectTitle = async (index) => {
    addLog(`选择标题 ${index + 1}...`)
    await selectTitle(id, index)
    addLog('已选择标题')
  }
  
  const handleGenerateOutline = async () => {
    addLog('开始生成大纲...')
    await generateOutline(id)
    addLog('大纲生成完成')
  }
  
  const handleGenerateArticle = async () => {
    addLog('开始生成正文...')
    await generateArticle(id)
    addLog('正文生成完成')
  }
  
  if (!currentProject) {
    return <div className="min-h-screen bg-deep-space-void flex items-center justify-center text-gray-400">加载中...</div>
  }
  
  return (
    <div className="min-h-screen bg-deep-space-void flex">
      {/* Left - Workflow */}
      <WorkflowPanel projectStatus={currentProject.status} />
      
      {/* Center - Editor */}
      <main className="flex-1 p-8 max-w-3xl mx-auto">
        <button onClick={() => navigate('/')} className="text-gray-400 hover:text-white mb-6">
          ← 返回
        </button>
        
        {/* Title */}
        <div className="mb-8">
          <h1 className="text-2xl font-display font-bold mb-2">
            {currentProject.title || '未命名项目'}
          </h1>
          <p className="text-gray-400">
            {currentProject.platform} · {currentProject.style}
          </p>
        </div>
        
        {/* Title Options */}
        {currentProject.title_options && currentProject.title_options.length > 0 && !currentProject.selected_title_index && (
          <div className="bg-deep-space-elevated p-6 rounded-xl mb-6">
            <h2 className="text-lg font-semibold mb-4">生成标题</h2>
            <div className="space-y-3">
              {currentProject.title_options.map((t, i) => (
                <div 
                  key={i}
                  className="p-4 bg-deep-space-secondary rounded-lg hover:bg-deep-space-hover cursor-pointer"
                  onClick={() => handleSelectTitle(i)}
                >
                  <h3 className="font-medium text-white">{t.mainTitle}</h3>
                  <p className="text-sm text-gray-400 mt-1">{t.subTitle}</p>
                </div>
              ))}
            </div>
          </div>
        )}
        
        {/* Selected Title */}
        {currentProject.selected_title_index !== null && currentProject.selected_title_index !== undefined && (
          <div className="bg-deep-space-elevated p-6 rounded-xl mb-6">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-lg font-semibold">已选标题</h2>
              <Button size="sm" variant="ghost" onClick={handleGenerateTitles}>
                重新生成
              </Button>
            </div>
            <h3 className="font-medium text-white">
              {currentProject.title_options?.[currentProject.selected_title_index]?.mainTitle}
            </h3>
            <p className="text-sm text-gray-400 mt-1">
              {currentProject.title_options?.[currentProject.selected_title_index]?.subTitle}
            </p>
          </div>
        )}
        
        {/* Outline */}
        {currentProject.outline_data && (
          <div className="bg-deep-space-elevated p-6 rounded-xl mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">文章大纲</h2>
              {currentProject.status === 'TITLE_SELECTED' && (
                <Button size="sm" onClick={handleGenerateOutline}>
                  生成大纲
                </Button>
              )}
            </div>
            <div className="space-y-3">
              {currentProject.outline_data.sections?.map((s, i) => (
                <div key={i} className="border-l-2 border-accent-primary pl-4">
                  <h4 className="font-medium text-white">{s.title}</h4>
                  <ul className="mt-2 space-y-1">
                    {s.points?.map((p, j) => (
                      <li key={j} className="text-sm text-gray-400">{p}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}
        
        {/* Content */}
        {currentProject.content_blocks && (
          <div className="bg-deep-space-elevated p-6 rounded-xl mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">正文</h2>
              {currentProject.status === 'OUTLINE_EDITED' && (
                <Button size="sm" onClick={handleGenerateArticle}>
                  生成正文
                </Button>
              )}
            </div>
            <div className="prose prose-invert max-w-none">
              {currentProject.content_blocks.blocks?.map((block) => (
                <div key={block.id} className="mb-4">
                  {block.type === 'heading' && (
                    <h3 className="text-xl font-semibold text-white">{block.content}</h3>
                  )}
                  {block.type === 'paragraph' && (
                    <p className="text-gray-300">{block.content}</p>
                  )}
                  {block.type === 'image' && block.image?.cloud_url && (
                    <img src={block.image.cloud_url} alt="" className="rounded-lg max-w-md" />
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
        
        {/* Actions */}
        <div className="flex gap-3">
          {currentProject.status === 'INIT' && (
            <Button onClick={handleGenerateTitles}>生成标题</Button>
          )}
          {currentProject.status === 'TITLE_SELECTED' && (
            <Button onClick={handleGenerateOutline}>生成大纲</Button>
          )}
          {currentProject.status === 'OUTLINE_EDITED' && (
            <Button onClick={handleGenerateArticle}>生成正文</Button>
          )}
        </div>
      </main>
      
      {/* Right - AI Panel */}
      <AIPanel 
        agentName="ContentAgent"
        status={currentProject.status.includes('GENERATING') ? 'running' : 'idle'}
        tokenUsed={0}
        logs={logs}
      />
    </div>
  )
}
```

- [ ] **Step 5: Commit**

```bash
git add frontend/src/pages/Project.jsx frontend/src/components/workflow/ frontend/src/components/ai/
git commit -m "feat: 创作工作台页面 + WorkflowPanel + AIPanel"
```

---

## Task 6: Profile 页面

**Files:**
- Create: `frontend/src/pages/Profile.jsx`

- [ ] **Step 1: 创建 frontend/src/pages/Profile.jsx**

```jsx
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
```

- [ ] **Step 2: Commit**

```bash
git add frontend/src/pages/Profile.jsx
git commit -m "feat: Profile 页面"
```

---

## 实施总结

完成上述 Task 后，前端将具备：

1. **基础结构** - React + Vite + Tailwind CSS
2. **API 客户端** - axios + 拦截器
3. **状态管理** - Zustand (authStore, projectStore)
4. **登录页** - 注册/登录表单
5. **首页** - 项目列表 + 新建项目
6. **创作工作台** - WorkflowPanel + AIPanel + 编辑区
7. **Profile 页面** - 用户设置

下一步：前后端联调
