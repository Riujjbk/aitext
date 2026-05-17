# backend/routers/events.py
import json
import time
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from backend.database import get_db
from backend.models import User, Project
from backend.auth import get_current_user

router = APIRouter()

STATUS_MESSAGES = {
    "INIT": "等待开始",
    "TITLE_GENERATING": "正在生成标题...",
    "TITLE_GENERATED": "标题生成完成",
    "TITLE_SELECTED": "已选择标题",
    "OUTLINE_GENERATING": "正在生成大纲...",
    "OUTLINE_GENERATED": "大纲生成完成",
    "OUTLINE_EDITED": "大纲已编辑",
    "CONTENT_GENERATING": "正在生成正文...",
    "CONTENT_GENERATED": "正文生成完成",
    "IMAGE_ANALYZING": "正在分析配图需求...",
    "IMAGE_ANALYZED": "配图需求分析完成",
    "IMAGE_FETCHING": "正在获取配图...",
    "IMAGE_FETCHED": "配图获取完成",
    "PUBLISHED": "文章已完成",
    "ERROR": "处理失败",
}

MAX_POLL_ITERATIONS = 300  # 最多轮询5分钟 (300秒)
POLL_INTERVAL = 1  # 每秒轮询

@router.get("/{project_id}/events")
async def project_events(
    project_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """SSE 端点，轮询数据库状态变化并推送事件"""

    def generate():
        last_status = None
        last_message = None
        iterations = 0

        try:
            while iterations < MAX_POLL_ITERATIONS:
                iterations += 1

                project = db.query(Project).filter(
                    Project.id == project_id,
                    Project.user_id == current_user.id
                ).first()

                if not project:
                    yield f"data: {json.dumps({'type': 'error', 'message': '项目不存在'})}\n\n"
                    break

                current_status = project.status
                current_message = STATUS_MESSAGES.get(current_status, current_status)

                # 动态填充 TITLE_GENERATED 的数量
                if current_status == "TITLE_GENERATED" and project.title_options:
                    try:
                        titles = json.loads(project.title_options)
                        count = len(titles) if isinstance(titles, list) else 0
                        current_message = f"标题生成完成，共 {count} 个方案"
                    except Exception:
                        current_message = "标题生成完成"

                # 状态或消息变化时推送
                if current_status != last_status or current_message != last_message:
                    last_status = current_status
                    last_message = current_message

                    event_type = "complete" if current_status in ["PUBLISHED", "ERROR"] else "status"
                    data = {
                        "type": event_type,
                        "status": current_status,
                        "message": current_message
                    }
                    yield f"data: {json.dumps(data, ensure_ascii=False)}\n\n"

                # 任务完成或失败时关闭
                if current_status in ["PUBLISHED", "ERROR"]:
                    break

                time.sleep(POLL_INTERVAL)

        except Exception as e:
            yield f"data: {json.dumps({'type': 'error', 'message': f'SSE error: {str(e)}'})}\n\n"

    return StreamingResponse(
        generate(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        }
    )
