from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from backend.database import get_db
from backend.models import Task, User, Project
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
