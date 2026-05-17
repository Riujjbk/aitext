import { create } from 'zustand'
import { authApi } from '../api/client'

const TEST_MODE = false // 测试模式开关

export const useAuthStore = create((set) => ({
  user: null,
  token: localStorage.getItem('token'),
  isAuthenticated: !!localStorage.getItem('token'),
  isLoading: false,

  login: async (username, password) => {
    set({ isLoading: true })
    try {
      if (TEST_MODE) {
        // 测试模式：跳过后端
        const mockToken = 'test-token-' + Date.now()
        const mockUser = { id: 1, username, email: username + '@test.com', created_at: new Date().toISOString() }
        localStorage.setItem('token', mockToken)
        localStorage.setItem('mockUser', JSON.stringify(mockUser))
        set({ token: mockToken, user: mockUser, isAuthenticated: true, isLoading: false })
        return
      }
      const { data } = await authApi.login({ username, password })
      console.log('Login response:', data)
      localStorage.setItem('token', data.access_token)
      set({ token: data.access_token, isAuthenticated: true, isLoading: false })
      console.log('Calling fetchUser...')
      await useAuthStore.getState().fetchUser()
      console.log('Login complete, navigating...')
    } catch (error) {
      console.error('Login error:', error)
      set({ isLoading: false })
      throw error
    }
  },

  register: async (username, email, password) => {
    set({ isLoading: true })
    try {
      if (TEST_MODE) {
        // 测试模式：跳过注册
        await useAuthStore.getState().login(username, password)
        return
      }
      await authApi.register({ username, email, password })
      await useAuthStore.getState().login(username, password)
    } catch (error) {
      set({ isLoading: false })
      throw error
    }
  },

  logout: () => {
    localStorage.removeItem('token')
    localStorage.removeItem('mockUser')
    set({ user: null, token: null, isAuthenticated: false })
  },

  fetchUser: async () => {
    if (TEST_MODE) {
      // 测试模式：从 localStorage 读取
      const mockUser = localStorage.getItem('mockUser')
      if (mockUser) {
        set({ user: JSON.parse(mockUser) })
      }
      return
    }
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