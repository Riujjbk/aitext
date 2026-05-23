from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from typing import List
from pydantic import BaseModel
from io import BytesIO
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
    min_chars_per_paragraph: int = 150,
    target_total_chars: int = 2000,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """开始生成正文

    Args:
        min_chars_per_paragraph: 每个段落最少字数（默认150）
        target_total_chars: 目标总字数（默认2000）
    """
    project = db.query(Project).filter(
        Project.id == project_id,
        Project.user_id == current_user.id
    ).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    if project.status != ProjectStatus.OUTLINE_EDITED.value:
        raise HTTPException(status_code=400, detail="Must edit outline first")

    # 调用同步版本生成正文，传递字数要求
    result = generate_content_sync(project_id, min_chars_per_paragraph, target_total_chars)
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


class ExportRequest(BaseModel):
    format: str = "markdown"  # "markdown" or "html"


@router.post("/{project_id}/export")
def export_project(
    project_id: int,
    req: ExportRequest = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """导出项目为 Markdown 或 HTML"""
    project = db.query(Project).filter(
        Project.id == project_id,
        Project.user_id == current_user.id
    ).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    if not project.content_blocks:
        raise HTTPException(status_code=400, detail="No content to export")

    content_blocks = json.loads(project.content_blocks)
    blocks = content_blocks.get("blocks", content_blocks)

    # 获取标题
    title = project.title or "未命名文章"
    sub_title = ""
    if project.selected_title_index is not None and project.title_options:
        title_options = json.loads(project.title_options)
        if 0 <= project.selected_title_index < len(title_options):
            sub_title = title_options[project.selected_title_index].get("subTitle", "")

    if req and req.format == "html":
        content = _generate_html(title, sub_title, blocks)
        filename = f"{title}.html"
        media_type = "text/html"
    else:
        content = _generate_markdown(title, sub_title, blocks)
        filename = f"{title}.md"
        media_type = "text/markdown"

    # 返回文件下载
    buffer = BytesIO(content.encode("utf-8"))
    return StreamingResponse(
        buffer,
        media_type=media_type,
        headers={"Content-Disposition": f"attachment; filename*=UTF-8''{filename}"}
    )


def _generate_markdown(title: str, sub_title: str, blocks: List[Dict]) -> str:
    """生成 Markdown 格式"""
    lines = [f"# {title}\n"]
    if sub_title:
        lines.append(f"**{sub_title}**\n")

    for block in blocks:
        btype = block.get("type")
        content = block.get("content", "")

        if btype == "heading":
            lines.append(f"\n## {content}\n")
        elif btype == "paragraph":
            lines.append(f"\n{content}\n")
        elif btype == "image":
            url = block.get("image", {}).get("cloud_url") or block.get("url", "")
            if url:
                lines.append(f"\n![{block.get('image', {}).get('context', '配图')}]({url})\n")

    return "\n".join(lines)


def _generate_html(title: str, sub_title: str, blocks: List[Dict]) -> str:
    """生成 HTML 格式"""
    body_parts = []

    # 标题
    body_parts.append(f'<h1 style="text-align:center;font-family:serif;">{title}</h1>')
    if sub_title:
        body_parts.append(f'<p style="text-align:center;color:#666;">{sub_title}</p>')

    for block in blocks:
        btype = block.get("type")
        content = block.get("content", "")

        if btype == "heading":
            body_parts.append(f'<h2 style="font-family:serif;margin-top:2em;">{content}</h2>')
        elif btype == "paragraph":
            body_parts.append(f'<p style="line-height:1.8;margin:1em 0;">{content}</p>')
        elif btype == "image":
            url = block.get("image", {}).get("cloud_url") or block.get("url", "")
            if url:
                context = block.get("image", {}).get("context", "")
                body_parts.append(f'<figure style="text-align:center;margin:2em 0;"><img src="{url}" alt="{context}" style="max-width:100%;border-radius:8px;"><figcaption style="color:#888;font-size:0.9em;">{context}</figcaption></figure>')

    html = f"""<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{title}</title>
    <style>
        body {{ font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; max-width: 800px; margin: 0 auto; padding: 2em; line-height: 1.6; }}
        h1 {{ font-family: Georgia, serif; }}
        h2 {{ font-family: Georgia, serif; border-bottom: 1px solid #eee; padding-bottom: 0.3em; }}
        figure {{ margin: 2em 0; }}
        img {{ max-width: 100%; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }}
        figcaption {{ color: #888; font-size: 0.9em; margin-top: 0.5em; }}
    </style>
</head>
<body>
    {''.join(body_parts)}
</body>
</html>"""
    return html
