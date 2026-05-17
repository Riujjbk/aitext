# architecture

# 系统架构文档

## 5.1 架构目标

本系统目标：

构建一个：

“可控、多阶段、多 Agent 协作的 AI 内容创作系统”

核心思想：

- Workflow 驱动
- Agent 单职责
- Prompt 可管理
- 数据可回滚
- 状态可恢复

------

## 5.2 整体架构

```text
Frontend (React)
    ↓
API Gateway (FastAPI)
    ↓
Workflow Engine (LangGraph)
    ↓
Task Queue (Redis + Celery)
    ↓
Agents Layer
    ├── TitleAgent
    ├── OutlineAgent
    ├── ContentAgent
    └── MediaAgent
    ↓
External Services
    ├── DeepSeek API
    ├── Pexels API
    ├── Bing Search API
    └── Tencent COS
    ↓
Storage Layer
    ├── PostgreSQL
    ├── Redis
    └── Object Storage
```

------

## 5.3 核心架构原则

### 原则 1：Workflow 控制系统

Workflow 负责：

- 状态流转
- Agent 调度
- 错误恢复
- 回滚控制

Workflow 不负责：

- 内容生成
- Prompt 拼接
- 数据库复杂逻辑

------

### 原则 2：Agent 必须单职责

每个 Agent：

- 只做一件事
- 只接收固定输入
- 只返回固定输出

禁止：

- 自主修改系统
- 调用未知工具
- 修改其他模块

------

### 原则 3：所有 AI 输出必须结构化

禁止：

- 返回纯文本
- 非结构化输出

必须：

- JSON Schema
- 类型校验
- 输出修复

------

## 5.4 模块划分

### frontend/

负责：

- UI
- Block 编辑器
- Workflow 状态显示
- SSE 实时更新

------

### backend/

负责：

- API
- 鉴权
- Workflow 调度
- 数据管理

------

### workflow/

负责：

- 状态机
- Agent 执行顺序
- Retry
- Rollback

------

### agents/

负责：

- AI 内容生成
- 图片处理
- Prompt 执行

------

### prompts/

负责：

- Prompt 模板
- Prompt 版本管理
- 平台 Prompt 变体

------

## 5.5 Workflow 状态机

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

支持：

- Retry (任意失败状态可重试)
- Rollback (大纲/正文可回滚)
- Resume (中断状态可恢复)
- Partial Regenerate (支持阶段重生成)

------

## 5.6 Agent 通信方式

Agent 之间：

禁止直接通信。

必须通过：

```text
Workflow State
```

传递数据。

------

## 5.7 数据流

```text
User Input
↓
Project
↓
Title Options
↓
Outline Version
↓
Article Version
↓
Image Assets
↓
Export
```

------

## 5.8 错误恢复机制

### Retry

- API 超时自动重试
- 图片服务自动降级

------

### Rollback

支持：

- 大纲版本回滚
- 正文版本回滚
- Prompt 回滚

------

### Resume

任务中断后：

- 从最后状态恢复
- 避免全量重跑

------

## 5.9 长期架构演进

### V2

- 多用户协作
- Workflow Builder
- AI Chat Assistant

------

### V3

- 视频生成
- AI 配音
- 小说动画 Pipeline
- 多模态 Agent