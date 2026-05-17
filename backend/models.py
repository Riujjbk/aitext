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
    platform = Column(String(50))                   # 平台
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
