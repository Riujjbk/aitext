# v0.1.0 MVP 后端实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建后端基础结构、4个Agent、API路由，为前端提供完整的REST API

**Architecture:** FastAPI + SQLAlchemy + JWT + Celery，Agent层与Workflow层分离，通过Pydantic进行输入输出校验

**Tech Stack:** FastAPI, SQLAlchemy, Pydantic, PyJWT, Celery, Redis, DeepSeek API

---

## 文件结构

```
backend/
├── main.py              # FastAPI 入口，include routers
├── config.py            # 环境变量配置
├── database.py          # SQLAlchemy engine + session
├── models.py            # User, Project, Task 模型
├── schemas.py           # Pydantic schemas (请求/响应)
├── auth.py              # JWT 工具函数
├── prompts.py           # Prompt 模板常量
├── agents/
│   ├── __init__.py
│   ├── base.py          # BaseAgent 抽象类
│   ├── title_agent.py   # TitleAgent
│   ├── outline_agent.py # OutlineAgent
│   ├── content_agent.py # ContentAgent
│   └── media_agent.py   # MediaAgent
├── workflow/
│   ├── __init__.py
│   └── article_workflow.py  # 状态机
├── services/
│   ├── __init__.py
│   ├── deepseek.py     # DeepSeek API 客户端
│   ├── pexels.py       # Pexels API 客户端
│   └── cos.py          # 腾讯云 COS 客户端
├── tasks/
│   ├── __init__.py
│   ├── title_task.py   # Celery task
│   ├── outline_task.py
│   ├── content_task.py
│   └── image_task.py
└── routers/
    ├── __init__.py
    ├── auth.py          # /api/auth/*
    ├── projects.py      # /api/projects/*
    └── tasks.py         # /api/tasks/*
```

---

## Task 1: 后端基础结构

**Files:**
- Create: `backend/__init__.py`
- Create: `backend/main.py`
- Create: `backend/config.py`
- Create: `backend/database.py`

- [ ] **Step 1: 创建 backend/__init__.py**

```python
# backend/__init__.py
"""AI Article Backend"""
__version__ = "0.1.0"
```

- [ ] **Step 2: 创建 backend/config.py**

```python
# backend/config.py
import os
from typing import Optional

class Settings:
    """应用配置"""
    # 数据库
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./data/aiarticle.db")
    
    # JWT
    SECRET_KEY: str = os.getenv("SECRET_KEY", "your-secret-key-change-in-production")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 24小时
    
    # DeepSeek
    DEEPSEEK_API_KEY: str = os.getenv("DEEPSEEK_API_KEY", "")
    DEEPSEEK_BASE_URL: str = os.getenv("DEEPSEEK_BASE_URL", "https://api.deepseek.com")
    DEEPSEEK_MODEL: str = os.getenv("DEEPSEEK_MODEL", "deepseek-chat")
    
    # Pexels
    PEXELS_API_KEY: str = os.getenv("PEXELS_API_KEY", "")
    
    # 腾讯云 COS
    COS_SECRET_ID: str = os.getenv("COS_SECRET_ID", "")
    COS_SECRET_KEY: str = os.getenv("COS_SECRET_KEY", "")
    COS_BUCKET: str = os.getenv("COS_BUCKET", "")
    COS_REGION: str = os.getenv("COS_REGION", "ap-guangzhou")
    
    # Redis (Celery)
    REDIS_URL: str = os.getenv("REDIS_URL", "redis://localhost:6379/0")

settings = Settings()
```

- [ ] **Step 3: 创建 backend/database.py**

```python
# backend/database.py
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session
from backend.config import settings

engine = create_engine(
    settings.DATABASE_URL,
    connect_args={"check_same_thread": False} if "sqlite" in settings.DATABASE_URL else {}
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def get_db() -> Session:
    """依赖注入：获取数据库会话"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
```

- [ ] **Step 4: 创建 backend/main.py**

```python
# backend/main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.config import settings
from backend.database import engine, Base

# 创建表
Base.metadata.create_all(bind=engine)

app = FastAPI(title="AI Article API", version="0.1.0")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/health")
def health_check():
    return {"status": "ok", "version": "0.1.0"}

# TODO: 后续添加 routers
# from backend.routers import auth, projects, tasks
# app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
# app.include_router(projects.router, prefix="/api/projects", tags=["projects"])
# app.include_router(tasks.router, prefix="/api/tasks", tags=["tasks"])
```

- [ ] **Step 5: 运行测试**

Run: `cd backend && python -c "from main import app; print('OK')"`
Expected: OK (无报错)

- [ ] **Step 6: Commit**

```bash
git add backend/
git commit -m "feat: 后端基础结构 - FastAPI + SQLAlchemy"
```

---

## Task 2: 数据模型

**Files:**
- Create: `backend/models.py`
- Create: `backend/schemas.py`

- [ ] **Step 1: 创建 backend/models.py**

```python
# backend/models.py
from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Enum
from sqlalchemy.orm import relationship
from datetime import datetime
import enum
from backend.database import Base

class ProjectStatus(str, enum.Enum):
    INIT = "INIT"
    TITLE_GENERATING = "TITLE_GENERATING"
    TITLE_GENERATED = "TITLE_GENERATED"
    TITLE_SELECTED = "TITLE_SELECTED"
    OUTLINE_GENERATING = "OUTLINE_GENERATING"
    OUTLINE_GENERATED = "OUTLINE_GENERATED"
    OUTLINE_EDITED = "OUTLINE_EDITED"
    CONTENT_GENERATING = "CONTENT_GENERATING"
    CONTENT_GENERATED = "CONTENT_GENERATED"
    IMAGE_ANALYZING = "IMAGE_ANALYZING"
    IMAGE_ANALYZED = "IMAGE_ANALYZED"
    IMAGE_FETCHING = "IMAGE_FETCHING"
    IMAGE_FETCHED = "IMAGE_FETCHED"
    PUBLISHED = "PUBLISHED"

class TaskStatus(str, enum.Enum):
    PENDING = "pending"
    RUNNING = "running"
    SUCCESS = "success"
    FAILED = "failed"

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, index=True, nullable=False)
    email = Column(String(100), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    projects = relationship("Project", back_populates="owner")

class Project(Base):
    __tablename__ = "projects"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    title = Column(String(200))                    # 主题
    style = Column(String(50))                     # 风格
    platform = Column(String(50))                 # 平台
    status = Column(String(50), default=ProjectStatus.INIT.value)
    
    # 生成的内容
    title_options = Column(Text)                  # JSON: [{"mainTitle": "", "subTitle": ""}]
    selected_title_index = Column(Integer)         # 用户选择的标题索引
    outline_data = Column(Text)                  # JSON: {"sections": [...]}
    content_blocks = Column(Text)                 # JSON: {"blocks": [...]}
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    owner = relationship("User", back_populates="projects")
    tasks = relationship("Task", back_populates="project")

class Task(Base):
    __tablename__ = "tasks"
    
    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False)
    type = Column(String(20))                      # title, outline, content, image
    status = Column(String(20), default=TaskStatus.PENDING.value)
    result = Column(Text)                         # JSON
    error = Column(Text)
    celery_task_id = Column(String(100))
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    project = relationship("Project", back_populates="tasks")
```

- [ ] **Step 2: 创建 backend/schemas.py**

```python
# backend/schemas.py
from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime

# === User ===
class UserCreate(BaseModel):
    username: str = Field(..., min_length=3, max_length=50)
    email: EmailStr
    password: str = Field(..., min_length=6)

class UserLogin(BaseModel):
    username: str
    password: str

class UserResponse(BaseModel):
    id: int
    username: str
    email: str
    created_at: datetime
    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"

# === Project ===
class ProjectCreate(BaseModel):
    title: str = Field(..., description="文章主题")
    style: Optional[str] = Field(None, description="风格: 专业/轻松/幽默")
    platform: Optional[str] = Field(None, description="平台: xiaohongshu/zhihu/juejin")

class ProjectUpdate(BaseModel):
    title: Optional[str] = None
    style: Optional[str] = None
    platform: Optional[str] = None

class TitleOption(BaseModel):
    mainTitle: str
    subTitle: str

class TitleSelectRequest(BaseModel):
    index: int = Field(..., description="选择的标题索引")

class OutlineSection(BaseModel):
    section: int
    title: str
    points: List[str]

class OutlineData(BaseModel):
    sections: List[OutlineSection]

class BlockContent(BaseModel):
    id: str
    type: str  # paragraph, heading, image, quote, list
    content: str = ""
    image: Optional[dict] = None

class ContentData(BaseModel):
    blocks: List[BlockContent]

class ProjectResponse(BaseModel):
    id: int
    user_id: int
    title: Optional[str]
    style: Optional[str]
    platform: Optional[str]
    status: str
    title_options: Optional[List[TitleOption]] = None
    selected_title_index: Optional[int] = None
    outline_data: Optional[OutlineData] = None
    content_blocks: Optional[ContentData] = None
    created_at: datetime
    updated_at: datetime
    class Config:
        from_attributes = True

# === Task ===
class TaskResponse(BaseModel):
    id: int
    project_id: int
    type: str
    status: str
    result: Optional[dict] = None
    error: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    class Config:
        from_attributes = True
```

- [ ] **Step 3: 验证 models**

Run: `cd backend && python -c "from models import User, Project, Task; print('OK')"`
Expected: OK

- [ ] **Step 4: Commit**

```bash
git add backend/models.py backend/schemas.py
git commit -m "feat: 数据模型 - User, Project, Task"
```

---

## Task 3: JWT 认证

**Files:**
- Create: `backend/auth.py`
- Modify: `backend/routers/__init__.py`
- Create: `backend/routers/auth.py`
- Modify: `backend/main.py`

- [ ] **Step 1: 创建 backend/auth.py**

```python
# backend/auth.py
from datetime import datetime, timedelta
from typing import Optional
from jose import JWTError, jwt
from passlib.context import CryptContext
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from backend.config import settings
from backend.database import get_db
from backend.models import User

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    to_encode = data.copy()
    expire = datetime.utcnow() + (expires_delta or timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)

def decode_token(token: str) -> Optional[dict]:
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        return payload
    except JWTError:
        return None

def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
) -> User:
    token = credentials.credentials
    payload = decode_token(token)
    if payload is None:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    user_id = payload.get("sub")
    if user_id is None:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    user = db.query(User).filter(User.id == int(user_id)).first()
    if user is None:
        raise HTTPException(status_code=401, detail="User not found")
    
    return user
```

- [ ] **Step 2: 创建 backend/routers/__init__.py**

```python
# backend/routers/__init__.py
from backend.routers.auth import router as auth_router
from backend.routers.projects import router as projects_router
from backend.routers.tasks import router as tasks_router

__all__ = ["auth_router", "projects_router", "tasks_router"]
```

- [ ] **Step 3: 创建 backend/routers/auth.py**

```python
# backend/routers/auth.py
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from backend.database import get_db
from backend.models import User
from backend.schemas import UserCreate, UserLogin, UserResponse, Token
from backend.auth import get_password_hash, verify_password, create_access_token

router = APIRouter()

@router.post("/register", response_model=UserResponse)
def register(user_data: UserCreate, db: Session = Depends(get_db)):
    # 检查用户名
    if db.query(User).filter(User.username == user_data.username).first():
        raise HTTPException(status_code=400, detail="Username already registered")
    # 检查邮箱
    if db.query(User).filter(User.email == user_data.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user = User(
        username=user_data.username,
        email=user_data.email,
        password_hash=get_password_hash(user_data.password)
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user

@router.post("/login", response_model=Token)
def login(user_data: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.username == user_data.username).first()
    if not user or not verify_password(user_data.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    access_token = create_access_token(data={"sub": str(user.id)})
    return Token(access_token=access_token)

@router.get("/me", response_model=UserResponse)
def get_me(current_user: User = Depends(get_current_user)):
    return current_user
```

- [ ] **Step 4: 更新 backend/main.py**

```python
# backend/main.py
# ... (保留现有代码，添加 router import)
from backend.routers import auth_router, projects_router, tasks_router

app.include_router(auth_router, prefix="/api/auth", tags=["auth"])
app.include_router(projects_router, prefix="/api/projects", tags=["projects"])
app.include_router(tasks_router, prefix="/api/tasks", tags=["tasks"])
```

- [ ] **Step 5: 测试认证**

Run: `cd backend && python -c "
from auth import get_password_hash, verify_password
h = get_password_hash('test123')
assert verify_password('test123', h)
print('Password hash OK')
"`
Expected: Password hash OK

- [ ] **Step 6: Commit**

```bash
git add backend/auth.py backend/routers/
git commit -m "feat: JWT 认证系统"
```

---

## Task 4: Projects API

**Files:**
- Create: `backend/routers/projects.py`

- [ ] **Step 1: 创建 backend/routers/projects.py**

```python
# backend/routers/projects.py
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
import json
from backend.database import get_db
from backend.models import User, Project, ProjectStatus
from backend.schemas import (
    ProjectCreate, ProjectUpdate, ProjectResponse,
    TitleOption, TitleSelectRequest, OutlineData, ContentData
)
from backend.auth import get_current_user

router = APIRouter()

def project_to_response(project: Project) -> dict:
    """将 Project 模型转换为响应格式"""
    title_options = None
    if project.title_options:
        title_options = json.loads(project.title_options)
    
    outline_data = None
    if project.outline_data:
        outline_data = json.loads(project.outline_data)
    
    content_blocks = None
    if project.content_blocks:
        content_blocks = json.loads(project.content_blocks)
    
    return {
        "id": project.id,
        "user_id": project.user_id,
        "title": project.title,
        "style": project.style,
        "platform": project.platform,
        "status": project.status,
        "title_options": title_options,
        "selected_title_index": project.selected_title_index,
        "outline_data": outline_data,
        "content_blocks": content_blocks,
        "created_at": project.created_at,
        "updated_at": project.updated_at,
    }

@router.get("", response_model=List[ProjectResponse])
def list_projects(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    projects = db.query(Project).filter(Project.user_id == current_user.id).all()
    return [project_to_response(p) for p in projects]

@router.post("", response_model=ProjectResponse)
def create_project(
    project_data: ProjectCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    project = Project(
        user_id=current_user.id,
        title=project_data.title,
        style=project_data.style,
        platform=project_data.platform,
        status=ProjectStatus.INIT.value
    )
    db.add(project)
    db.commit()
    db.refresh(project)
    return project_to_response(project)

@router.get("/{project_id}", response_model=ProjectResponse)
def get_project(
    project_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    project = db.query(Project).filter(
        Project.id == project_id,
        Project.user_id == current_user.id
    ).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return project_to_response(project)

@router.delete("/{project_id}")
def delete_project(
    project_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    project = db.query(Project).filter(
        Project.id == project_id,
        Project.user_id == current_user.id
    ).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    db.delete(project)
    db.commit()
    return {"message": "Deleted"}

@router.put("/{project_id}", response_model=ProjectResponse)
def update_project(
    project_id: int,
    project_data: ProjectUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    project = db.query(Project).filter(
        Project.id == project_id,
        Project.user_id == current_user.id
    ).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    if project_data.title is not None:
        project.title = project_data.title
    if project_data.style is not None:
        project.style = project_data.style
    if project_data.platform is not None:
        project.platform = project_data.platform
    
    db.commit()
    db.refresh(project)
    return project_to_response(project)

@router.post("/{project_id}/titles/select", response_model=ProjectResponse)
def select_title(
    project_id: int,
    req: TitleSelectRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    project = db.query(Project).filter(
        Project.id == project_id,
        Project.user_id == current_user.id
    ).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    project.selected_title_index = req.index
    project.status = ProjectStatus.TITLE_SELECTED.value
    db.commit()
    db.refresh(project)
    return project_to_response(project)

@router.put("/{project_id}/outline", response_model=ProjectResponse)
def update_outline(
    project_id: int,
    outline: OutlineData,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    project = db.query(Project).filter(
        Project.id == project_id,
        Project.user_id == current_user.id
    ).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    project.outline_data = outline.model_dump_json()
    project.status = ProjectStatus.OUTLINE_EDITED.value
    db.commit()
    db.refresh(project)
    return project_to_response(project)
```

- [ ] **Step 2: Commit**

```bash
git add backend/routers/projects.py
git commit -m "feat: Projects API - CRUD + title select + outline update"
```

---

## Task 5: Agent 基类

**Files:**
- Create: `backend/agents/__init__.py`
- Create: `backend/agents/base.py`
- Create: `backend/services/deepseek.py`

- [ ] **Step 1: 创建 backend/agents/__init__.py**

```python
# backend/agents/__init__.py
from backend.agents.base import BaseAgent
from backend.agents.title_agent import TitleAgent
from backend.agents.outline_agent import OutlineAgent
from backend.agents.content_agent import ContentAgent
from backend.agents.media_agent import MediaAgent

__all__ = ["BaseAgent", "TitleAgent", "OutlineAgent", "ContentAgent", "MediaAgent"]
```

- [ ] **Step 2: 创建 backend/services/deepseek.py**

```python
# backend/services/deepseek.py
import httpx
from typing import Optional, List, Dict, Any
from backend.config import settings

class DeepSeekClient:
    """DeepSeek API 客户端"""
    
    def __init__(self, api_key: Optional[str] = None, base_url: Optional[str] = None):
        self.api_key = api_key or settings.DEEPSEEK_API_KEY
        self.base_url = base_url or settings.DEEPSEEK_BASE_URL
        self.model = settings.DEEPSEEK_MODEL
    
    def chat(
        self,
        messages: List[Dict[str, str]],
        temperature: float = 0.7,
        max_tokens: int = 2000
    ) -> str:
        """发送对话请求"""
        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json"
        }
        
        payload = {
            "model": self.model,
            "messages": messages,
            "temperature": temperature,
            "max_tokens": max_tokens
        }
        
        with httpx.Client(timeout=120.0) as client:
            response = client.post(
                f"{self.base_url}/chat/completions",
                headers=headers,
                json=payload
            )
            response.raise_for_status()
            data = response.json()
            return data["choices"][0]["message"]["content"]
    
    def structured_output(
        self,
        messages: List[Dict[str, str]],
        response_format: Dict[str, Any],
        temperature: float = 0.3
    ) -> str:
        """获取结构化输出（JSON）"""
        # 构造 Prompt 要求 JSON 输出
        system_msg = messages[0] if messages else {"role": "system", "content": ""}
        user_msg = messages[-1] if len(messages) > 1 else {"role": "user", "content": ""}
        
        prompt = f"""{system_msg['content']}

请直接返回 JSON 格式，不要有其他内容：
{user_msg['content']}

JSON 格式要求：
{response_format}"""
        
        messages = [
            {"role": "system", "content": "You are a helpful assistant that outputs JSON."},
            {"role": "user", "content": prompt}
        ]
        
        return self.chat(messages, temperature=temperature)

deepseek_client = DeepSeekClient()
```

- [ ] **Step 3: 创建 backend/agents/base.py**

```python
# backend/agents/base.py
import json
import re
from abc import ABC, abstractmethod
from typing import Dict, Any, Optional
from backend.services.deepseek import deepseek_client

class JSONRepairError(Exception):
    """JSON 解析失败"""
    pass

class OutputValidationError(Exception):
    """输出校验失败"""
    pass

class BaseAgent(ABC):
    """Agent 基类"""
    
    # 子类必须定义
    prompt_template: str = ""
    output_schema: Dict[str, Any] = {}
    
    def __init__(self, client=None):
        self.client = client or deepseek_client
    
    def render_prompt(self, **kwargs) -> str:
        """渲染 Prompt 模板"""
        return self.prompt_template.format(**kwargs)
    
    def extract_json(self, text: str) -> str:
        """从文本中提取 JSON"""
        # 尝试找到 ```json ... ``` 包裹的 JSON
        match = re.search(r'```(?:json)?\s*([\s\S]*?)\s*```', text)
        if match:
            return match.group(1).strip()
        
        # 尝试找到 { ... } 或 [ ... ]
        match = re.search(r'(\[\{[\s\S]*\}\]|\{[\s\S]*\})', text)
        if match:
            return match.group(1).strip()
        
        return text.strip()
    
    def parse_json(self, text: str) -> Dict[str, Any]:
        """解析 JSON，支持修复"""
        json_str = self.extract_json(text)
        
        # 尝试直接解析
        try:
            return json.loads(json_str)
        except json.JSONDecodeError:
            pass
        
        # 尝试修复常见问题
        try:
            # 修复尾部逗号
            json_str = re.sub(r',(\s*[}\]])', r'\1', json_str)
            # 修复单引号
            json_str = json_str.replace("'", '"')
            return json.loads(json_str)
        except json.JSONDecodeError as e:
            raise JSONRepairError(f"Cannot parse JSON: {e}\nOriginal: {text[:200]}")
    
    def validate_output(self, data: Dict[str, Any]) -> None:
        """校验输出是否符合 schema（子类可override）"""
        pass
    
    def execute(self, **kwargs) -> Dict[str, Any]:
        """执行 Agent"""
        # 1. 渲染 Prompt
        user_content = self.render_prompt(**kwargs)
        
        # 2. 调用 LLM
        response = self.client.structured_output(
            messages=[
                {"role": "user", "content": user_content}
            ],
            response_format=self.output_schema
        )
        
        # 3. 解析 JSON
        result = self.parse_json(response)
        
        # 4. 校验
        self.validate_output(result)
        
        return result
```

- [ ] **Step 4: Commit**

```bash
git add backend/agents/__init__.py backend/agents/base.py backend/services/deepseek.py
git commit -m "feat: Agent 基类 + DeepSeek 客户端"
```

---

## Task 6: TitleAgent + OutlineAgent

**Files:**
- Create: `backend/prompts.py`
- Create: `backend/agents/title_agent.py`
- Create: `backend/agents/outline_agent.py`

- [ ] **Step 1: 创建 backend/prompts.py**

```python
# backend/prompts.py
"""Prompt 模板"""

# === TitleAgent ===
TITLE_PROMPT = """你是一位爆款文章标题专家，擅长创作吸引人的标题。

根据以下选题，生成3-5个爆款文章标题（主标题 + 副标题）：
选题：{topic}
风格：{style}
平台：{platform}

要求：
1. 主标题要包含数字、情绪化词汇，吸引眼球
2. 副标题要补充说明，增强吸引力
3. 标题要简洁有力，不超过30字
4. 符合{platform}平台的风格

请直接返回 JSON 数组格式：
[
  {{"mainTitle": "主标题1", "subTitle": "副标题1"}},
  {{"mainTitle": "主标题2", "subTitle": "副标题2"}}
]"""

# === OutlineAgent ===
OUTLINE_PROMPT = """你是一位专业的文章策划师，擅长设计文章结构。

根据以下标题，生成文章大纲：
主标题：{mainTitle}
副标题：{subTitle}

要求：
1. 大纲要有清晰的逻辑结构
2. 包含开头引入、核心观点(3-5个)、结尾升华
3. 每个章节要有明确的标题和核心要点(2-3个)
4. 适合2000字左右的文章

请直接返回 JSON 格式：
{{
  "sections": [
    {{
      "section": 1,
      "title": "章节标题",
      "points": ["要点1", "要点2"]
    }}
  ]
}}"""

# === ContentAgent ===
CONTENT_PROMPT = """你是一位资深的内容创作者，擅长撰写优质文章。

根据以下大纲，创作文章正文：
主标题：{mainTitle}
副标题：{subTitle}
大纲：
{outline}

要求：
1. 内容要充实，每个章节300-400字
2. 语言流畅，富有感染力
3. 适当使用金句，增强可读性
4. 添加过渡句，确保逻辑连贯
5. 使用 Markdown 格式，章节使用 ## 标题

请直接返回 JSON 格式的正文内容：
{{
  "blocks": [
    {{"id": "block-1", "type": "heading", "content": "一级标题"}},
    {{"id": "block-2", "type": "paragraph", "content": "段落内容..."}},
    {{"id": "block-3", "type": "image", "content": "", "image": {{"keyword": "配图关键词"}}}},
    {{"id": "block-4", "type": "quote", "content": "引用内容"}},
    {{"id": "block-5", "type": "list", "content": "列表内容"}}
  ]
}}"""

# === MediaAgent ===
IMAGE_REQUIREMENTS_PROMPT = """你是一位专业的新媒体编辑，擅长为文章配图。

根据以下文章内容，分析配图需求：
主标题：{mainTitle}
正文：
{content}

要求：
1. 识别需要配图的位置（封面、关键章节等）
2. 建议配图数量: 3-5张
3. 为每个配图位置生成英文搜索关键词（适合 Pexels 图库检索）
4. 关键词要准确、具体，能检索到高质量图片
5. position=1 为封面图，sectionTitle 留空

请直接返回 JSON 格式：
[
  {{
    "position": 1,
    "type": "cover",
    "sectionTitle": "",
    "keywords": "AI technology office modern"
  }}
]"""
```

- [ ] **Step 2: 创建 backend/agents/title_agent.py**

```python
# backend/agents/title_agent.py
from typing import List, Dict, Any
from backend.agents.base import BaseAgent, OutputValidationError
from backend.prompts import TITLE_PROMPT

class TitleAgent(BaseAgent):
    """标题生成 Agent"""
    
    prompt_template = TITLE_PROMPT
    output_schema = {
        "type": "array",
        "items": {
            "type": "object",
            "properties": {
                "mainTitle": {"type": "string"},
                "subTitle": {"type": "string"}
            },
            "required": ["mainTitle", "subTitle"]
        }
    }
    
    def validate_output(self, data: List[Dict[str, Any]]) -> None:
        """校验输出"""
        if not isinstance(data, list):
            raise OutputValidationError("Output must be a list")
        for item in data:
            if not isinstance(item, dict):
                raise OutputValidationError("Each item must be an object")
            if "mainTitle" not in item or "subTitle" not in item:
                raise OutputValidationError("Each item must have mainTitle and subTitle")
    
    def execute(self, topic: str, style: str = "专业", platform: str = "xiaohongshu") -> List[Dict[str, str]]:
        """生成标题"""
        result = super().execute(topic=topic, style=style, platform=platform)
        return result
```

- [ ] **Step 3: 创建 backend/agents/outline_agent.py**

```python
# backend/agents/outline_agent.py
from typing import Dict, Any
from backend.agents.base import BaseAgent, OutputValidationError
from backend.prompts import OUTLINE_PROMPT

class OutlineAgent(BaseAgent):
    """大纲生成 Agent"""
    
    prompt_template = OUTLINE_PROMPT
    output_schema = {
        "type": "object",
        "properties": {
            "sections": {
                "type": "array",
                "items": {
                    "type": "object",
                    "properties": {
                        "section": {"type": "integer"},
                        "title": {"type": "string"},
                        "points": {
                            "type": "array",
                            "items": {"type": "string"}
                        }
                    },
                    "required": ["section", "title", "points"]
                }
            }
        },
        "required": ["sections"]
    }
    
    def validate_output(self, data: Dict[str, Any]) -> None:
        """校验输出"""
        if not isinstance(data, dict):
            raise OutputValidationError("Output must be an object")
        if "sections" not in data:
            raise OutputValidationError("Missing 'sections' field")
        if not isinstance(data["sections"], list):
            raise OutputValidationError("'sections' must be a list")
        for section in data["sections"]:
            if not all(k in section for k in ["section", "title", "points"]):
                raise OutputValidationError("Each section must have section, title, points")
    
    def execute(self, mainTitle: str, subTitle: str) -> Dict[str, Any]:
        """生成大纲"""
        result = super().execute(mainTitle=mainTitle, subTitle=subTitle)
        return result
```

- [ ] **Step 4: 测试 TitleAgent**

Run: `cd backend && python -c "
from agents.title_agent import TitleAgent
# 注意：需要 DEEPSEEK_API_KEY 环境变量
import os
if os.getenv('DEEPSEEK_API_KEY'):
    agent = TitleAgent()
    result = agent.execute(topic='AI办公效率', style='专业', platform='知乎')
    print(f'Generated {len(result)} titles')
else:
    print('SKIP: No DEEPSEEK_API_KEY')
"`
Expected: SKIP 或 Generated N titles

- [ ] **Step 5: Commit**

```bash
git add backend/prompts.py backend/agents/title_agent.py backend/agents/outline_agent.py
git commit -m "feat: TitleAgent + OutlineAgent"
```

---

## Task 7: ContentAgent + MediaAgent

**Files:**
- Create: `backend/agents/content_agent.py`
- Create: `backend/agents/media_agent.py`
- Create: `backend/services/pexels.py`
- Create: `backend/services/cos.py`

- [ ] **Step 1: 创建 backend/services/pexels.py**

```python
# backend/services/pexels.py
import httpx
from typing import Optional, List, Dict
from backend.config import settings

class PexelsClient:
    """Pexels API 客户端"""
    
    BASE_URL = "https://api.pexels.com/v1"
    
    def __init__(self, api_key: Optional[str] = None):
        self.api_key = api_key or settings.PEXELS_API_KEY
    
    def search(
        self,
        query: str,
        per_page: int = 5,
        orientation: Optional[str] = None
    ) -> List[Dict]:
        """搜索图片"""
        headers = {"Authorization": self.api_key}
        params = {"query": query, "per_page": per_page}
        if orientation:
            params["orientation"] = orientation
        
        with httpx.Client(timeout=30.0) as client:
            response = client.get(
                f"{self.BASE_URL}/search",
                headers=headers,
                params=params
            )
            response.raise_for_status()
            data = response.json()
            return data.get("photos", [])
    
    def get_url(self, photo: Dict) -> str:
        """获取图片 URL"""
        return photo.get("src", {}).get("large") or photo.get("url", "")

pexels_client = PexelsClient()
```

- [ ] **Step 2: 创建 backend/services/cos.py**

```python
# backend/services/cos.py
from qcloud_cos import CosConfig, CosS3Client
from typing import Optional
import uuid
import os
from backend.config import settings

class COSClient:
    """腾讯云 COS 客户端"""
    
    def __init__(
        self,
        secret_id: Optional[str] = None,
        secret_key: Optional[str] = None,
        region: Optional[str] = None,
        bucket: Optional[str] = None
    ):
        self.secret_id = secret_id or settings.COS_SECRET_ID
        self.secret_key = secret_key or settings.COS_SECRET_KEY
        self.region = region or settings.COS_REGION
        self.bucket = bucket or settings.COS_BUCKET
        
        config = CosConfig(
            Region=self.region,
            SecretId=self.secret_id,
            SecretKey=self.secret_key
        )
        self.client = CosS3Client(config)
    
    def upload_file(
        self,
        local_path: str,
        remote_path: Optional[str] = None
    ) -> str:
        """上传文件到 COS"""
        if remote_path is None:
            ext = os.path.splitext(local_path)[1]
            remote_path = f"articles/{uuid.uuid4()}{ext}"
        
        with open(local_path, 'rb') as f:
            self.client.put_object(
                Bucket=self.bucket,
                Body=f,
                Key=remote_path,
                StorageClass='STANDARD'
            )
        
        return f"https://{self.bucket}.cos.{self.region}.myqcloud.com/{remote_path}"
    
    def download_file(self, remote_path: str, local_path: str) -> None:
        """从 COS 下载文件"""
        self.client.get_object(
            Bucket=self.bucket,
            Key=remote_path,
            DestPath=local_path
        )

cos_client = COSClient()
```

- [ ] **Step 3: 创建 backend/agents/content_agent.py**

```python
# backend/agents/content_agent.py
import json
import uuid
from typing import Dict, Any
from backend.agents.base import BaseAgent, OutputValidationError
from backend.prompts import CONTENT_PROMPT

class ContentAgent(BaseAgent):
    """正文生成 Agent"""
    
    prompt_template = CONTENT_PROMPT
    output_schema = {
        "type": "object",
        "properties": {
            "blocks": {
                "type": "array",
                "items": {
                    "type": "object",
                    "properties": {
                        "id": {"type": "string"},
                        "type": {"type": "string", "enum": ["heading", "paragraph", "image", "quote", "list"]},
                        "content": {"type": "string"},
                        "image": {
                            "type": "object",
                            "properties": {
                                "keyword": {"type": "string"}
                            }
                        }
                    },
                    "required": ["id", "type", "content"]
                }
            }
        },
        "required": ["blocks"]
    }
    
    def validate_output(self, data: Dict[str, Any]) -> None:
        """校验输出"""
        if not isinstance(data, dict) or "blocks" not in data:
            raise OutputValidationError("Output must have 'blocks' field")
        if not isinstance(data["blocks"], list):
            raise OutputValidationError("'blocks' must be a list")
        for block in data["blocks"]:
            if "id" not in block:
                block["id"] = f"block-{uuid.uuid4().hex[:8]}"
            if "type" not in block:
                raise OutputValidationError("Each block must have 'type'")
    
    def render_prompt(self, mainTitle: str, subTitle: str, outline: Dict) -> str:
        """渲染 Prompt"""
        outline_str = json.dumps(outline, ensure_ascii=False, indent=2)
        return self.prompt_template.format(
            mainTitle=mainTitle,
            subTitle=subTitle,
            outline=outline_str
        )
    
    def execute(self, mainTitle: str, subTitle: str, outline: Dict) -> Dict[str, Any]:
        """生成正文"""
        result = super().execute(mainTitle=mainTitle, subTitle=subTitle, outline=outline)
        return result
```

- [ ] **Step 4: 创建 backend/agents/media_agent.py**

```python
# backend/agents/media_agent.py
from typing import Dict, Any, List
import httpx
import tempfile
import os
from backend.agents.base import BaseAgent, OutputValidationError
from backend.services.pexels import pexels_client
from backend.services.cos import cos_client

class MediaAgent(BaseAgent):
    """配图 Agent"""
    
    def find_image(self, keyword: str) -> str:
        """搜索并下载图片，返回 COS URL"""
        try:
            # 1. 搜索 Pexels
            photos = pexels_client.search(keyword, per_page=3)
            if not photos:
                return ""
            
            photo = photos[0]
            image_url = pexels_client.get_url(photo)
            
            # 2. 下载到临时文件
            response = httpx.get(image_url, timeout=30)
            response.raise_for_status()
            
            ext = os.path.splitext(photo.get("url", ""))[-1] or ".jpg"
            with tempfile.NamedTemporaryFile(delete=False, suffix=ext) as f:
                f.write(response.content)
                local_path = f.name
            
            # 3. 上传到 COS
            cos_url = cos_client.upload_file(local_path)
            
            # 4. 清理临时文件
            os.unlink(local_path)
            
            return cos_url
        except Exception as e:
            print(f"Image search failed: {e}")
            return ""
    
    def process_blocks(self, blocks: List[Dict]) -> List[Dict]:
        """处理 blocks 中的图片块"""
        for block in blocks:
            if block.get("type") == "image" and block.get("image", {}).get("keyword"):
                keyword = block["image"]["keyword"]
                cloud_url = self.find_image(keyword)
                block["image"]["cloud_url"] = cloud_url
        return blocks
    
    def execute(self, blocks: List[Dict]) -> List[Dict]:
        """处理配图"""
        return self.process_blocks(blocks)
```

- [ ] **Step 5: Commit**

```bash
git add backend/services/pexels.py backend/services/cos.py backend/agents/content_agent.py backend/agents/media_agent.py
git commit -m "feat: ContentAgent + MediaAgent + Pexels/COS 服务"
```

---

## Task 8: Tasks API + Workflow 状态机

**Files:**
- Create: `backend/routers/tasks.py`
- Create: `backend/workflow/article_workflow.py`
- Create: `backend/tasks/__init__.py`
- Create: `backend/tasks/title_task.py`

- [ ] **Step 1: 创建 backend/routers/tasks.py**

```python
# backend/routers/tasks.py
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from backend.database import get_db
from backend.models import Task, User
from backend.schemas import TaskResponse
from backend.auth import get_current_user
import json

router = APIRouter()

@router.get("/{task_id}", response_model=TaskResponse)
def get_task(
    task_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    task = db.query(Task).join(Project).filter(
        Task.id == task_id,
        Project.user_id == current_user.id
    ).first()
    
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    result = None
    if task.result:
        try:
            result = json.loads(task.result)
        except:
            pass
    
    return {
        "id": task.id,
        "project_id": task.project_id,
        "type": task.type,
        "status": task.status,
        "result": result,
        "error": task.error,
        "created_at": task.created_at,
        "updated_at": task.updated_at,
    }
```

- [ ] **Step 2: 创建 backend/workflow/article_workflow.py**

```python
# backend/workflow/article_workflow.py
from enum import Enum
from typing import Optional
from backend.models import ProjectStatus

class ArticleWorkflow:
    """文章创作工作流状态机"""
    
    # 允许的状态转换
    TRANSITIONS = {
        ProjectStatus.INIT: [ProjectStatus.TITLE_GENERATING],
        ProjectStatus.TITLE_GENERATING: [ProjectStatus.TITLE_GENERATED, ProjectStatus.INIT],
        ProjectStatus.TITLE_GENERATED: [ProjectStatus.TITLE_SELECTED, ProjectStatus.TITLE_GENERATING],
        ProjectStatus.TITLE_SELECTED: [ProjectStatus.OUTLINE_GENERATING],
        ProjectStatus.OUTLINE_GENERATING: [ProjectStatus.OUTLINE_GENERATED, ProjectStatus.OUTLINE_GENERATING],
        ProjectStatus.OUTLINE_GENERATED: [ProjectStatus.OUTLINE_EDITED, ProjectStatus.OUTLINE_GENERATING],
        ProjectStatus.OUTLINE_EDITED: [ProjectStatus.CONTENT_GENERATING],
        ProjectStatus.CONTENT_GENERATING: [ProjectStatus.CONTENT_GENERATED, ProjectStatus.CONTENT_GENERATING],
        ProjectStatus.CONTENT_GENERATED: [ProjectStatus.IMAGE_ANALYZING],
        ProjectStatus.IMAGE_ANALYZING: [ProjectStatus.IMAGE_ANALYZED],
        ProjectStatus.IMAGE_ANALYZED: [ProjectStatus.IMAGE_FETCHING],
        ProjectStatus.IMAGE_FETCHING: [ProjectStatus.IMAGE_FETCHED, ProjectStatus.IMAGE_ANALYZED],
        ProjectStatus.IMAGE_FETCHED: [ProjectStatus.PUBLISHED],
    }
    
    @classmethod
    def can_transition(cls, from_status: ProjectStatus, to_status: ProjectStatus) -> bool:
        """检查是否允许状态转换"""
        return to_status in cls.TRANSITIONS.get(from_status, [])
    
    @classmethod
    def get_next_on_error(cls, current_status: ProjectStatus) -> Optional[ProjectStatus]:
        """错误时返回可恢复的状态"""
        error_recovery = {
            ProjectStatus.TITLE_GENERATING: ProjectStatus.TITLE_GENERATED,
            ProjectStatus.OUTLINE_GENERATING: ProjectStatus.OUTLINE_GENERATED,
            ProjectStatus.CONTENT_GENERATING: ProjectStatus.CONTENT_GENERATED,
            ProjectStatus.IMAGE_FETCHING: ProjectStatus.IMAGE_ANALYZED,
        }
        return error_recovery.get(current_status)
```

- [ ] **Step 3: 创建 backend/tasks/__init__.py**

```python
# backend/tasks/__init__.py
from backend.tasks.title_task import generate_titles
from backend.tasks.outline_task import generate_outline
from backend.tasks.content_task import generate_content
from backend.tasks.image_task import fetch_images

__all__ = ["generate_titles", "generate_outline", "generate_content", "fetch_images"]
```

- [ ] **Step 4: 创建 backend/tasks/title_task.py**

```python
# backend/tasks/title_task.py
import json
from celery import Celery
from backend.config import settings
from backend.database import SessionLocal
from backend.models import Project, Task, TaskStatus, ProjectStatus
from backend.agents.title_agent import TitleAgent

celery_app = Celery(
    "title_task",
    broker=settings.REDIS_URL,
    backend=settings.REDIS_URL
)

@celery_app.task(bind=True)
def generate_titles(self, project_id: int):
    """生成标题任务"""
    db = SessionLocal()
    try:
        # 更新项目状态
        project = db.query(Project).filter(Project.id == project_id).first()
        if not project:
            return {"error": "Project not found"}
        
        project.status = ProjectStatus.TITLE_GENERATING.value
        db.commit()
        
        # 调用 TitleAgent
        agent = TitleAgent()
        titles = agent.execute(
            topic=project.title,
            style=project.style or "专业",
            platform=project.platform or "xiaohongshu"
        )
        
        # 保存结果
        project.title_options = json.dumps(titles, ensure_ascii=False)
        project.status = ProjectStatus.TITLE_GENERATED.value
        db.commit()
        
        return {"titles": titles}
    except Exception as e:
        project.status = ProjectStatus.INIT.value
        db.commit()
        return {"error": str(e)}
    finally:
        db.close()
```

- [ ] **Step 5: Commit**

```bash
git add backend/workflow/article_workflow.py backend/tasks/
git commit -m "feat: Workflow 状态机 + TitleTask"
```

---

## Task 9: Projects API 完善（添加生成标题/大纲/正文接口）

**Files:**
- Modify: `backend/routers/projects.py` (添加新接口)

- [ ] **Step 1: 更新 projects.py 添加生成接口**

在 `backend/routers/projects.py` 末尾添加：

```python
from backend.tasks.title_task import generate_titles
from backend.tasks.outline_task import generate_outline
from backend.tasks.content_task import generate_content

@router.post("/{project_id}/titles", response_model=ProjectResponse)
def start_generate_titles(
    project_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """开始生成标题"""
    project = db.query(Project).filter(
        Project.id == project_id,
        Project.user_id == current_user.id
    ).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    # 触发异步任务
    task = generate_titles.delay(project_id)
    
    return project_to_response(project)

@router.post("/{project_id}/outline", response_model=ProjectResponse)
def start_generate_outline(
    project_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """开始生成大纲"""
    project = db.query(Project).filter(
        Project.id == project_id,
        Project.user_id == current_user.id
    ).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    if project.status != ProjectStatus.TITLE_SELECTED.value:
        raise HTTPException(status_code=400, detail="Must select title first")
    
    task = generate_outline.delay(project_id)
    return project_to_response(project)

@router.post("/{project_id}/article", response_model=ProjectResponse)
def start_generate_content(
    project_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """开始生成正文"""
    project = db.query(Project).filter(
        Project.id == project_id,
        Project.user_id == current_user.id
    ).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    if project.status != ProjectStatus.OUTLINE_EDITED.value:
        raise HTTPException(status_code=400, detail="Must edit outline first")
    
    task = generate_content.delay(project_id)
    return project_to_response(project)
```

- [ ] **Step 2: Commit**

```bash
git add backend/routers/projects.py
git commit -m "feat: Projects API - 添加生成标题/大纲/正文接口"
```

---

## 实施总结

完成上述 Task 后，后端将具备：

1. **基础结构** - FastAPI + SQLAlchemy + JWT
2. **数据模型** - User, Project, Task
3. **认证系统** - 注册/登录/JWT
4. **4个Agent** - Title/Outline/Content/MediaAgent
5. **API路由** - Auth, Projects, Tasks
6. **Workflow状态机** - 14状态流转
7. **Celery异步任务** - TitleTask (OutlineTask/ContentTask 类似)

下一步可开始前端开发，通过 API 与后端对接。
