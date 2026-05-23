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
from backend.tasks.title_task import generate_titles_sync
from backend.tasks.outline_task import generate_outline_sync
from backend.tasks.content_task import generate_content_sync
from backend.tasks.image_task import process_images_sync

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
        status=ProjectStatus.TITLE_GENERATING.value
    )
    db.add(project)
    db.commit()
    db.refresh(project)

    # 在后台线程中生成标题（避免阻塞请求）
    import threading
    def generate_titles_in_background():
        from backend.tasks.title_task import generate_titles_sync
        result = generate_titles_sync(project.id)
        if "error" in result:
            print(f"[ERROR] Title generation failed: {result['error']}")

    thread = threading.Thread(target=generate_titles_in_background)
    thread.daemon = True
    thread.start()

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

@router.post("/{project_id}/titles/confirm", response_model=ProjectResponse)
def confirm_title(
    project_id: int,
    req: TitleSelectRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """确认标题并开始生成大纲"""
    project = db.query(Project).filter(
        Project.id == project_id,
        Project.user_id == current_user.id
    ).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    # 如果是自定义标题（index == -1），先添加到 title_options
    if req.index == -1:
        if not req.mainTitle:
            raise HTTPException(status_code=400, detail="自定义标题需要提供 mainTitle")
        title_options = json.loads(project.title_options) if project.title_options else []
        new_title = {"mainTitle": req.mainTitle, "subTitle": req.subTitle or ""}
        title_options.append(new_title)
        project.title_options = json.dumps(title_options, ensure_ascii=False)
        project.selected_title_index = len(title_options) - 1  # 新添加的标题索引
    else:
        project.selected_title_index = req.index

    project.status = ProjectStatus.TITLE_SELECTED.value
    db.commit()
    db.refresh(project)

    # 开始生成大纲
    result = generate_outline_sync(project_id)
    if "error" in result:
        raise HTTPException(status_code=500, detail=result["error"])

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

@router.post("/{project_id}/outline/confirm", response_model=ProjectResponse)
def confirm_outline(
    project_id: int,
    outline: OutlineData,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """确认大纲并开始生成正文"""
    project = db.query(Project).filter(
        Project.id == project_id,
        Project.user_id == current_user.id
    ).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    # 保存大纲
    project.outline_data = outline.model_dump_json()
    project.status = ProjectStatus.OUTLINE_EDITED.value
    db.commit()
    db.refresh(project)

    # 开始生成正文
    result = generate_content_sync(project_id)
    if "error" in result:
        raise HTTPException(status_code=500, detail=result["error"])

    return project_to_response(project)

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

    # 调用同步版本（后续改用 Celery 异步）
    result = generate_titles_sync(project_id)
    if "error" in result:
        raise HTTPException(status_code=500, detail=result["error"])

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

    # 调用同步版本生成大纲
    result = generate_outline_sync(project_id)
    if "error" in result:
        raise HTTPException(status_code=500, detail=result["error"])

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

    # 调用同步版本生成正文
    result = generate_content_sync(project_id)
    if "error" in result:
        raise HTTPException(status_code=500, detail=result["error"])

    return project_to_response(project)

@router.post("/{project_id}/images", response_model=ProjectResponse)
def start_process_images(
    project_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """开始处理配图"""
    project = db.query(Project).filter(
        Project.id == project_id,
        Project.user_id == current_user.id
    ).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    if project.status not in (
        ProjectStatus.CONTENT_GENERATED.value,
        ProjectStatus.IMAGE_ANALYZED.value,
        ProjectStatus.IMAGE_FETCHED.value,  # 允许重新生成配图
    ):
        raise HTTPException(status_code=400, detail="Must generate content first")

    # 调用同步版本处理配图
    result = process_images_sync(project_id)
    if "error" in result:
        raise HTTPException(status_code=500, detail=result["error"])

    return project_to_response(project)

@router.post("/{project_id}/publish", response_model=ProjectResponse)
def publish_project(
    project_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """发布文章"""
    project = db.query(Project).filter(
        Project.id == project_id,
        Project.user_id == current_user.id
    ).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    if project.status not in (ProjectStatus.CONTENT_GENERATED.value, ProjectStatus.IMAGE_FETCHED.value):
        raise HTTPException(status_code=400, detail="Must complete content and images first")

    project.status = ProjectStatus.PUBLISHED.value
    db.commit()
    db.refresh(project)

    return project_to_response(project)
