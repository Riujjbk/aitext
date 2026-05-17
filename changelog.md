# Changelog

所有重要变更必须记录。

格式：

```text
版本
时间
变更内容
影响范围
风险
```

------

# v0.1.0

## 时间

2026-05

## 变更内容

### 文档统一

| 变更项 | 说明 |
|--------|------|
| 状态机统一 | 将原本 7/9/14 状态不统一的设计统一为 14 状态详细版本 |
| Agent 数量统一 | 确认 4 个 Agent 方案（TitleAgent/OutlineAgent/ContentAgent/MediaAgent） |
| 目录结构统一 | 统一采用 `backend/` 下结构 |
| 前端页面设计文档废弃 | 标注为废弃，引用 specs/ 文档 |

### 前端设计更新

| 变更项 | 说明 |
|--------|------|
| 设计理念 | 采用"深空星舰"美学，深色背景 + 青绿强调色 |
| 色彩系统 | 定义完整的主色/状态色/文字色系统 |
| 字体系统 | Outfit + Source Sans 3 + JetBrains Mono |
| 动效系统 | pulse-glow / breathe / fade-in-up / shimmer |
| 三栏布局 | 280px左侧 + 弹性中间 + 320px右侧 |
| 页面设计 | 登录页/首页/创作工作台/文章详情/用户设置 |

### 影响范围

- `修改.md` - 状态机和 Agent 定义更新
- `architecture.md` - 状态机更新
- `需求.md` - Agent 数量更新
- `Claude.md` - 删除重复内容，新增统一核心定义
- `前端页面设计文档.md` - 全新设计（深空星舰美学）
- `docs/superpowers/specs/2026-05-15-aiarticle-design.md` - 前端设计部分更新

### 风险

- 前端页面设计文档与 specs/ 存在部分重复，建议后续合并

------

# v0.1.1

## 时间

2026-05-17

## 变更内容

### 后端实现

| 模块 | 文件 | 说明 |
|------|------|------|
| 基础结构 | main.py, config.py, database.py | FastAPI + SQLAlchemy + CORS |
| 数据模型 | models.py, schemas.py | User, Project, Task 模型 + Pydantic schemas |
| JWT 认证 | auth.py, routers/auth.py | 注册/登录/JWT + bcrypt 密码加密 |
| Projects API | routers/projects.py | CRUD + title select + outline update |
| Agent 基类 | agents/base.py, services/deepseek.py | 抽象基类 + JSON 解析修复 + DeepSeek 客户端 |
| TitleAgent | agents/title_agent.py, prompts.py | 爆款标题生成 |
| OutlineAgent | agents/outline_agent.py | 结构化大纲生成 |
| ContentAgent | agents/content_agent.py | Block JSON 正文生成 |
| MediaAgent | agents/media_agent.py | Pexels 图片搜索 + COS 上传 |
| Workflow | workflow/article_workflow.py | 14状态状态机 + 状态转换验证 |
| Tasks API | routers/tasks.py | 任务状态查询 |

### 前端实现

| 模块 | 文件 | 说明 |
|------|------|------|
| 基础结构 | package.json, vite.config.js, tailwind.config.js | React + Vite + TailwindCSS |
| 状态管理 | stores/authStore.js, stores/projectStore.js | Zustand stores |
| API 客户端 | api/client.js | axios + JWT 拦截器 |
| 登录页 | pages/Login.jsx, components/ui/Button.jsx, Input.jsx | 注册/登录表单 |
| 首页 | pages/Home.jsx, components/ui/Card.jsx, Modal.jsx | 项目列表 + 新建项目 |
| 创作工作台 | pages/Project.jsx, WorkflowPanel, AIPanel | 三栏布局 + 状态显示 |
| Profile | pages/Profile.jsx | 用户设置 |

### 实施计划

| 文档 | 说明 |
|------|------|
| docs/superpowers/plans/2026-05-17-mvp-implementation-plan.md | 总体方案（4周计划） |
| docs/superpowers/plans/2026-05-17-mvp-backend-plan.md | 后端详细实施计划 |
| docs/superpowers/plans/2026-05-17-mvp-frontend-plan.md | 前端详细实施计划 |

### 依赖安装

- 后端: requirements.txt + .env 配置
- 前端: npm install (160 packages)

### Bug 修复

| 问题 | 解决方案 |
|------|----------|
| bcrypt 兼容性问题 | 降级至 bcrypt==4.0.1 |
| 模型未导入导致表创建失败 | main.py 添加 `from backend.models import User, Project, Task` |
| routers/auth.py 缺少 get_current_user 导入 | 添加 import |
| 前端 border-border-subtle 不存在 | 删除 index.css 中错误的 @apply |

### 影响范围

- `backend/` - 完整后端结构
- `frontend/src/` - 完整前端结构
- `docs/superpowers/plans/` - 实施计划文档

### 风险

- Celery 异步任务尚未实现（当前为同步 stub）
- SSE 流式输出尚未实现
- 真实 AI Agent 调用尚未测试
- 前后端联调待验证

------
