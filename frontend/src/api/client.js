import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 120000, // 120秒超时，适应AI生成耗时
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
  confirmTitle: (id, data) => api.post(`/projects/${id}/titles/confirm`, data),
  generateOutline: (id) => api.post(`/projects/${id}/outline`),
  updateOutline: (id, outline) => api.put(`/projects/${id}/outline`, outline),
  confirmOutline: (id, data) => api.post(`/projects/${id}/outline/confirm`, data),
  generateArticle: (id) => api.post(`/projects/${id}/article`),
  processImages: (id) => api.post(`/projects/${id}/images`),
  generateImages: (id) => api.post(`/projects/${id}/images`),
  publish: (id) => api.post(`/projects/${id}/publish`),
}

// Tasks
export const tasksApi = {
  get: (taskId) => api.get(`/tasks/${taskId}`),
}

// Prompts
export const promptsApi = {
  list: () => api.get('/prompts'),
  get: (name) => api.get(`/prompts/${name}`),
}

// Workflow
export const workflowApi = {
  list: () => api.get('/workflow'),
  getByProject: (projectId) => api.get(`/workflow/${projectId}`),
}