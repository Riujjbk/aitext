from fastapi import APIRouter, HTTPException
from backend.workflow_engine import workflow_engine
from backend.database import SessionLocal
from backend.models import Project

router = APIRouter()

@router.get("/api/workflow")
def list_workflow_records():
    """返回全局工作流执行记录（最近 20 条）"""
    records = workflow_engine.get_history()[-20:]
    return {"records": records}

@router.get("/api/workflow/{project_id}")
def get_project_workflow(project_id: int):
    """返回指定项目的执行历史"""
    with SessionLocal() as db:
        project = db.query(Project).filter(Project.id == project_id).first()
        if not project:
            raise HTTPException(status_code=404, detail="Project not found")
        status = project.status

    records = workflow_engine.get_history(project_id)
    last_error = workflow_engine.get_last_error(project_id)
    return {
        "project_id": project_id,
        "current_status": status,
        "records": records,
        "last_error": last_error,
    }