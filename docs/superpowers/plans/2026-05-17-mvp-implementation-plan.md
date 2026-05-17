# v0.1.0 MVP 实施计划

> 版本：v0.1.0
> 日期：2026-05-17
> 状态：已确认

---

## 1. 目标

在 4 周内完成 MVP，验证"AI 内容创作 Workflow"的核心流程。

### 验收标准

```
输入主题 → 生成标题 → 选择标题 → 生成大纲 → 编辑大纲 → 生成正文 → 配图 → 获得完整文章
```

---

## 2. 开发策略

- **前后端并行开发**，通过 API 对接
- **Agent 采用规范架构**：单职责 + Prompt 模板 + JSON 校验
- **数据库**：SQLite（开发），PostgreSQL（生产）
- **文档**：保持现状，在 docs/superpowers/ 下补充统一规范

---

## 3. 目录结构

```
aiarticle/
├── backend/
│   ├── main.py              # FastAPI 入口
│   ├── config.py            # 配置
│   ├── database.py          # SQLAlchemy
│   ├── models.py            # 数据模型
│   ├── schemas.py           # Pydantic
│   ├── auth.py              # JWT
│   ├── prompts.py           # Prompt 模板
│   ├── agents/              # 4个 Agent
│   │   ├── base.py
│   │   ├── title_agent.py
│   │   ├── outline_agent.py
│   │   ├── content_agent.py
│   │   └── media_agent.py
│   ├── workflow/
│   │   └── article_workflow.py
│   ├── services/
│   │   ├── deepseek.py
│   │   ├── pexels.py
│   │   └── cos.py
│   ├── tasks/
│   │   ├── title_task.py
│   │   ├── outline_task.py
│   │   ├── content_task.py
│   │   └── image_task.py
│   └── routers/
│       ├── auth.py
│       ├── projects.py
│       ├── articles.py
│       └── tasks.py
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   ├── components/
│   │   ├── api/
│   │   ├── stores/
│   │   ├── hooks/
│   │   └── styles/
│   └── package.json
├── docs/superpowers/
│   ├── specs/
│   └── plans/
└── data/
```

---

## 4. 里程碑

### 第1周：基础架子

| 后端 | 前端 |
|------|------|
| FastAPI + Uvicorn | React + Vite + Tailwind |
| SQLAlchemy + SQLite | 路由配置 + 页面结构 |
| JWT 认证 | 登录页 + 首页 |
| User/Project 模型 | 项目列表页 |

### 第2周：核心流程

| 后端 | 前端 |
|------|------|
| TitleAgent（Prompt模板 + JSON校验） | 标题生成页 |
| OutlineAgent（Prompt模板 + JSON校验） | 大纲生成/编辑页 |
| API 路由完整实现 | AI Panel 组件 |
| | |

### 第3周：内容生成

| 后端 | 前端 |
|------|------|
| ContentAgent（Block JSON） | 创作工作台 |
| MediaAgent（配图分析） | Block 编辑器 |
| Pexels/COS 服务 | 配图显示 |
| | |

### 第4周：联调 + 收尾

| 后端 | 前端 |
|------|------|
| 状态机集成 | 状态可视化 |
| Celery 异步任务 | SSE 流式输出 |
| 单元测试 | 联调测试 |

---

## 5. API 设计

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/auth/register` | 注册 |
| POST | `/api/auth/login` | 登录 |
| GET | `/api/projects` | 项目列表 |
| POST | `/api/projects` | 创建项目 |
| GET | `/api/projects/{id}` | 项目详情 |
| DELETE | `/api/projects/{id}` | 删除项目 |
| POST | `/api/projects/{id}/titles` | 生成标题 |
| GET | `/api/projects/{id}/titles` | 获取标题列表 |
| POST | `/api/projects/{id}/titles/select` | 选择标题 |
| POST | `/api/projects/{id}/outline` | 生成大纲 |
| GET | `/api/projects/{id}/outline` | 获取大纲 |
| PUT | `/api/projects/{id}/outline` | 编辑大纲 |
| POST | `/api/projects/{id}/article` | 生成正文 |
| GET | `/api/projects/{id}/article` | 获取正文 |
| GET | `/api/tasks/{task_id}` | 任务状态 |

---

## 6. Agent 设计

### Agent 基类

```python
class BaseAgent:
    prompt_template: str      # Prompt 模板
    output_schema: dict       # 输出 JSON Schema
    model: str = "deepseek-chat"

    def execute(self, input_data: dict) -> dict:
        # 1. 渲染 Prompt
        # 2. 调用 DeepSeek
        # 3. 解析输出
        # 4. JSON 校验
        # 5. 返回结构化结果
```

### TitleAgent

- **输入**: topic, style, platform
- **输出**: `{"titles": [{"mainTitle": "", "subTitle": ""}]}`

### OutlineAgent

- **输入**: mainTitle, subTitle
- **输出**: `{"sections": [{"section": 1, "title": "", "points": []}]}`

### ContentAgent

- **输入**: outline, mainTitle, subTitle
- **输出**: Block JSON `{"blocks": [{"id": "", "type": "paragraph|heading|image|quote|list", "content": ""}]}`

### MediaAgent

- **输入**: Block JSON (含 image 块)
- **输出**: Block JSON (含 cloud_url)

---

## 7. 数据模型

### User

```python
class User(Base):
    id: int
    username: str
    email: str
    password_hash: str
    created_at: datetime
```

### Project

```python
class Project(Base):
    id: int
    user_id: int
    title: str           # 主题
    style: str           # 风格
    platform: str        # 平台
    status: str          # INIT, TITLE_GENERATING, ...
    outline_data: dict   # 大纲 JSON
    content_blocks: dict # Block JSON
    created_at: datetime
    updated_at: datetime
```

### Task

```python
class Task(Base):
    id: int
    project_id: int
    type: str            # title, outline, content, image
    status: str           # pending, running, success, failed
    result: dict
    error: str
    celery_task_id: str
    created_at: datetime
    updated_at: datetime
```

---

## 8. 禁止事项（v0.1.0 范围）

- 不做 Workflow Builder
- 不做多 Agent 自主协作
- 不做平台适配（多套 Prompt）
- 不做版本对比
- 不做 AI Rewrite
- 不做成本统计
- 不做后台管理

---

## 9. 下一步行动

1. 创建后端基础结构
2. 创建前端基础结构
3. 实现用户认证
4. 实现 TitleAgent + OutlineAgent
5. 实现 ContentAgent + MediaAgent
6. 前后端联调
7. 状态机 + SSE

---

*本文档为 v0.1.0 MVP 实施计划，基于 2026-05-17 确认版本*
