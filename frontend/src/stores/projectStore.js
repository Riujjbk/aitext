import { create } from 'zustand'
import { projectsApi } from '../api/client'

const TEST_MODE = false // 测试模式开关

// 生成唯一ID
const genId = () => Date.now()

export const useProjectStore = create((set, get) => ({
  projects: [],
  currentProject: null,
  isLoading: false,

  fetchProjects: async () => {
    set({ isLoading: true })
    try {
      if (TEST_MODE) {
        // 测试模式：从 localStorage 读取
        const mockProjects = JSON.parse(localStorage.getItem('mockProjects') || '[]')
        set({ projects: mockProjects, isLoading: false })
        return
      }
      const { data } = await projectsApi.list()
      set({ projects: data, isLoading: false })
    } catch (error) {
      set({ isLoading: false })
    }
  },

  fetchProject: async (id) => {
    set({ isLoading: true })
    try {
      if (TEST_MODE) {
        const projects = JSON.parse(localStorage.getItem('mockProjects') || '[]')
        const project = projects.find(p => p.id === Number(id))
        set({ currentProject: project, isLoading: false })
        return project
      }
      const { data } = await projectsApi.get(id)
      set({ currentProject: data, isLoading: false })
      return data
    } catch (error) {
      set({ isLoading: false })
    }
  },

  createProject: async (title, style, platform) => {
    if (TEST_MODE) {
      const newProject = {
        id: genId(),
        user_id: 1,
        title,
        style,
        platform,
        status: 'INIT',
        title_options: null,
        selected_title_index: null,
        outline_data: null,
        content_blocks: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }
      const projects = [newProject, ...get().projects]
      localStorage.setItem('mockProjects', JSON.stringify(projects))
      set({ projects })
      return newProject
    }
    const { data } = await projectsApi.create({ title, style, platform })
    set((state) => ({ projects: [data, ...state.projects] }))
    return data
  },

  updateProject: async (id, updates) => {
    if (TEST_MODE) {
      const projects = get().projects.map(p => p.id === id ? { ...p, ...updates } : p)
      localStorage.setItem('mockProjects', JSON.stringify(projects))
      const updated = projects.find(p => p.id === id)
      set({ projects, currentProject: updated })
      return updated
    }
    const { data } = await projectsApi.update(id, updates)
    set((state) => ({
      projects: state.projects.map((p) => (p.id === id ? data : p)),
      currentProject: state.currentProject?.id === id ? data : state.currentProject,
    }))
    return data
  },

  deleteProject: async (id) => {
    if (TEST_MODE) {
      const projects = get().projects.filter(p => p.id !== id)
      localStorage.setItem('mockProjects', JSON.stringify(projects))
      set({ projects })
      return
    }
    await projectsApi.delete(id)
    set((state) => ({
      projects: state.projects.filter((p) => p.id !== id),
    }))
  },

  generateTitles: async (id) => {
    if (TEST_MODE) {
      const mockTitles = [
        { mainTitle: "AI时代，这5个习惯让你的效率翻倍", subTitle: "告别加班，让AI成为你的超级助理" },
        { mainTitle: "揭秘：AI如何改变你的工作方式", subTitle: "从繁琐到高效，只差一个AI工具" },
        { mainTitle: "职场人必看！AI助力效率提升实战分享", subTitle: "3分钟学会，用AI完成一天的工作" },
      ]
      const project = get().currentProject
      const updated = { ...project, title_options: mockTitles, status: 'TITLE_GENERATED' }
      const projects = get().projects.map(p => p.id === id ? updated : p)
      localStorage.setItem('mockProjects', JSON.stringify(projects))
      set({ currentProject: updated, projects })
      return updated
    }
    const { data } = await projectsApi.generateTitles(id)
    set((state) => ({
      currentProject: state.currentProject?.id === id ? data : state.currentProject,
    }))
    return data
  },

  selectTitle: async (id, index) => {
    if (TEST_MODE) {
      const project = get().currentProject
      const updated = { ...project, selected_title_index: index, status: 'TITLE_SELECTED' }
      const projects = get().projects.map(p => p.id === id ? updated : p)
      localStorage.setItem('mockProjects', JSON.stringify(projects))
      set({ currentProject: updated, projects })
      return updated
    }
    const { data } = await projectsApi.selectTitle(id, index)
    set((state) => ({
      currentProject: state.currentProject?.id === id ? data : state.currentProject,
    }))
    return data
  },

  generateOutline: async (id) => {
    if (TEST_MODE) {
      const mockOutline = {
        sections: [
          { section: 1, title: "为什么AI能提升效率", points: ["AI处理重复性任务", "AI加速决策过程", "AI释放创造力"] },
          { section: 2, title: "5个高效AI使用习惯", points: ["晨间AI规划", "会议AI记录", "文档AI起草", "邮件AI回复", "下班AI整理"] },
          { section: 3, title: "如何培养AI思维", points: ["从小事开始", "持续迭代优化", "善用AI反馈"] },
        ]
      }
      const project = get().currentProject
      const updated = { ...project, outline_data: mockOutline, status: 'OUTLINE_EDITED' }
      const projects = get().projects.map(p => p.id === id ? updated : p)
      localStorage.setItem('mockProjects', JSON.stringify(projects))
      set({ currentProject: updated, projects })
      return updated
    }
    const { data } = await projectsApi.generateOutline(id)
    set({ currentProject: data })
    return data
  },

  updateOutline: async (id, outline) => {
    if (TEST_MODE) {
      const project = get().currentProject
      const updated = { ...project, outline_data: outline, status: 'OUTLINE_EDITED' }
      const projects = get().projects.map(p => p.id === id ? updated : p)
      localStorage.setItem('mockProjects', JSON.stringify(projects))
      set({ currentProject: updated, projects })
      return updated
    }
    const { data } = await projectsApi.updateOutline(id, outline)
    set((state) => ({
      currentProject: state.currentProject?.id === id ? data : state.currentProject,
    }))
    return data
  },

  generateArticle: async (id) => {
    if (TEST_MODE) {
      const mockContent = {
        blocks: [
          { id: "1", type: "heading", content: "为什么AI能提升效率" },
          { id: "2", type: "paragraph", content: "在当今快节奏的工作环境中，时间就是一切。AI技术的出现，为我们提供了一个强大的助手，能够显著提升工作效率..." },
          { id: "3", type: "heading", content: "5个高效AI使用习惯" },
          { id: "4", type: "paragraph", content: "1. 晨间AI规划：用AI制定每日计划，明确优先级\n2. 会议AI记录：自动转录会议内容\n3. 文档AI起草：快速生成初稿" },
        ]
      }
      const project = get().currentProject
      const updated = { ...project, content_blocks: mockContent, status: 'CONTENT_GENERATED' }
      const projects = get().projects.map(p => p.id === id ? updated : p)
      localStorage.setItem('mockProjects', JSON.stringify(projects))
      set({ currentProject: updated, projects })
      return updated
    }
    const { data } = await projectsApi.generateArticle(id)
    set({ currentProject: data })
    return data
  },

  generateImages: async (id) => {
    if (TEST_MODE) {
      const project = get().currentProject
      const updated = { ...project, status: 'IMAGE_ANALYZED' }
      const projects = get().projects.map(p => p.id === id ? updated : p)
      localStorage.setItem('mockProjects', JSON.stringify(projects))
      set({ currentProject: updated, projects })
      return updated
    }
    const { data } = await projectsApi.generateImages(id)
    set((state) => ({
      currentProject: state.currentProject?.id === id ? data : state.currentProject,
    }))
    return data
  },

  processImages: async (id) => {
    if (TEST_MODE) {
      const project = get().currentProject
      const updated = { ...project, status: 'IMAGE_ANALYZED' }
      const projects = get().projects.map(p => p.id === id ? updated : p)
      localStorage.setItem('mockProjects', JSON.stringify(projects))
      set({ currentProject: updated, projects })
      return updated
    }
    const { data } = await projectsApi.processImages(id)
    set({ currentProject: data })
    return data
  },
}))