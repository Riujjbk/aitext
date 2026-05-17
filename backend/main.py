import os
import logging
from dotenv import load_dotenv

# 配置日志
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)

# 找到 .env 文件路径（相对于当前文件位置）
env_path = os.path.join(os.path.dirname(__file__), '.env')
load_dotenv(env_path)  # 加载 .env 文件

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.config import settings
from backend.database import engine, Base
from backend.models import User, Project, Task  # 导入模型以创建表

# 验证 API Key 是否加载成功
print(f"[DEBUG] DEEPSEEK_API_KEY loaded: {settings.DEEPSEEK_API_KEY[:10] if settings.DEEPSEEK_API_KEY else 'EMPTY'}...")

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

from backend.routers import auth_router, projects_router, tasks_router
from backend.routers.prompts import router as prompts_router
from backend.routers.workflow_api import router as workflow_api_router
# SSE 暂时禁用 (v0.2.0 问题修复中)
# from backend.routers import events_router

app.include_router(auth_router, prefix="/api/auth", tags=["auth"])
app.include_router(projects_router, prefix="/api/projects", tags=["projects"])
app.include_router(tasks_router, prefix="/api/tasks", tags=["tasks"])
app.include_router(prompts_router)
app.include_router(workflow_api_router)
# app.include_router(events_router, prefix="/api/projects", tags=["events"])
