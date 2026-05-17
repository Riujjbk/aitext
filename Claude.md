# Claude（Claude Code 协作规范）

# 项目开发原则

本项目是一个：

“多 Agent AI 内容创作平台”

开发过程中必须遵守以下规则。

------

# 1. 架构原则

## 1.1 Agent 必须单职责

禁止：

- 一个 Agent 做多个任务
- Agent 自主调用其他 Agent
- Agent 修改 Workflow

允许：

- 单输入
- 单输出
- 单能力

------

## 1.2 Workflow 负责控制

Workflow 只负责：

- 状态流转
- Agent 调度
- 错误恢复
- 回滚

Workflow 不负责：

- 内容生成
- Prompt 拼接

------

## 1.3 Prompt 必须统一管理

禁止：

- Prompt 写死在代码
- 多处重复 Prompt

必须：

- 使用 PromptTemplate
- 支持版本管理

------

# 2. Claude Code 开发规则

## 2.1 禁止大范围修改

Claude 每次最多：

- 修改 3 个文件
- 不允许跨模块重构

------

## 2.2 修改前必须分析

每次修改前：

Claude 必须先输出：

```text
问题分析
影响范围
修改方案
风险分析
```

之后才能修改代码。

------

## 2.3 不允许自动循环修复

禁止：

- 无限 retry
- 自动全局修复
- AI 自主 debug

必须：

- Human Review
- 单问题修复
- 小步提交

------

## 2.4 强模块边界

禁止修改：

```text
/core
/workflow
/shared
```

除非明确说明。

------

# 3. 代码规范

## Backend

- FastAPI Router 分模块
- Service 不直接操作 Prompt
- Agent 不直接访问数据库
- Workflow 不直接调用第三方 API

------

## Frontend

- 页面与组件分离
- Zustand 管理全局状态
- API 请求统一封装
- Block 渲染组件化

------

# 4. 文件结构规范

```text
frontend/
backend/
docs/
prompts/
workflow/
```

禁止：

- utils 地狱
- 单文件超 500 行
- Prompt 散落项目

------

# 5. 数据规范

所有 AI 输出：

必须：

- JSON Schema 校验
- 类型安全
- 可回滚

------

# 6. Commit 规范

格式：

```text
feat:
fix:
refactor:
docs:
```

------

# 7. 开发优先级

优先级顺序：

1. Workflow 稳定性
2. 数据结构稳定
3. Agent 输出稳定
4. UI
5. 新功能

------

# 8. 最重要原则

本项目：

不是：

“让 AI 自主完成所有事情”

而是：

“构建一个可控的 AI 内容工作流系统”

------

# 4. 核心定义（统一）

## 4.1 Agent 定义（4个）

| Agent | 职责 | 输入 | 输出 |
|-------|------|------|------|
| TitleAgent | 生成标题 | topic/style/platform | 3-5个标题方案 |
| OutlineAgent | 生成大纲 | 已选标题 | Outline JSON |
| ContentAgent | 生成正文 | Outline JSON | Block JSON |
| MediaAgent | 处理配图 | Block JSON | 云端图片URL |

## 4.2 状态机（统一）

```text
INIT
  ↓
TITLE_GENERATING ──→ TITLE_GENERATED
  ↓
TITLE_SELECTED
  ↓
OUTLINE_GENERATING ──→ OUTLINE_GENERATED
  ↓
OUTLINE_EDITED
  ↓
CONTENT_GENERATING ──→ CONTENT_GENERATED
  ↓
IMAGE_ANALYZING ──→ IMAGE_ANALYZED
  ↓
IMAGE_FETCHING ──→ IMAGE_FETCHED
  ↓
PUBLISHED
```

## 4.3 目录结构（统一）

```text
backend/
├── main.py
├── config.py
├── database.py
├── models.py
├── schemas.py
├── auth.py
├── prompts.py
├── agents/          # 4个Agent
├── workflow/        # LangGraph
├── services/        # 外部服务
├── tasks/          # Celery
└── routers/        # API路由

frontend/
└── src/
    ├── pages/
    ├── components/
    ├── api/
    ├── stores/
    ├── hooks/
    └── context/
```

详细设计见: `docs/superpowers/specs/2026-05-15-aiarticle-design.md`