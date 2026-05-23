import json
import time
from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from backend.database import get_db
from backend.models import Project

router = APIRouter()

# SSE 消息类型映射
STATUS_TO_MESSAGE_TYPE = {
    "INIT": "AGENT1_COMPLETE",
    "TITLE_GENERATING": "AGENT1_COMPLETE",
    "TITLE_GENERATED": "TITLES_GENERATED",
    "TITLE_SELECTED": "OUTLINE_GENERATING",
    "OUTLINE_GENERATING": "AGENT2_STREAMING",
    "OUTLINE_GENERATED": "OUTLINE_GENERATED",
    "OUTLINE_EDITED": "CONTENT_GENERATING",
    "CONTENT_GENERATING": "AGENT3_STREAMING",
    "CONTENT_GENERATED": "AGENT3_COMPLETE",
    "IMAGE_ANALYZING": "AGENT4_COMPLETE",
    "IMAGE_ANALYZED": "IMAGE_COMPLETE",
    "IMAGE_FETCHING": "AGENT5_STREAMING",
    "IMAGE_FETCHED": "AGENT5_COMPLETE",
    "PUBLISHED": "ALL_COMPLETE",
    "ERROR": "ERROR",
}

MAX_POLL_ITERATIONS = 300  # 最多轮询5分钟 (300秒)
POLL_INTERVAL = 0.5  # 每0.5秒轮询

@router.get("/{project_id}/events")
async def project_events(
    project_id: int,
    db: Session = Depends(get_db)
):
    """SSE 端点，轮询数据库状态变化并推送事件"""

    # 为SSE轮询创建独立的session
    from backend.database import SessionLocal as SSE_SessionLocal

    def generate():
        last_status = None
        iterations = 0
        print(f"[SSE] Starting SSE for project {project_id}")

        try:
            while iterations < MAX_POLL_ITERATIONS:
                iterations += 1

                # 为每次轮询创建完全独立的session，避免SQLite缓存问题
                with SSE_SessionLocal() as temp_db:
                    project = temp_db.query(Project).filter(Project.id == project_id).first()
                    if not project:
                        yield f"data: {json.dumps({'type': 'ERROR', 'message': '项目不存在'})}\n\n"
                        break
                    current_status = project.status

                    # 状态变化时发送消息
                    if current_status != last_status:
                        print(f"[SSE] Status changed: {last_status} -> {current_status}, title_options={'Yes' if project.title_options else 'None'}")
                        last_status = current_status
                        msg_type = STATUS_TO_MESSAGE_TYPE.get(current_status, current_status)

                        # 构建消息数据
                        data = {"type": msg_type, "status": current_status}

                        # 根据状态添加相关数据
                        if current_status == "TITLE_GENERATED" and project.title_options:
                            try:
                                title_options = json.loads(project.title_options)
                                data["titleOptions"] = title_options
                                print(f"[SSE] TITLE_GENERATED - titleOptions count: {len(title_options)}")
                            except Exception as e:
                                print(f"[SSE] Error parsing title_options: {e}")
                                pass

                        elif current_status == "OUTLINE_GENERATED" and project.outline_data:
                            try:
                                outline_data = json.loads(project.outline_data)
                                data["outline"] = outline_data.get("sections", outline_data)
                            except:
                                pass

                        elif current_status == "CONTENT_GENERATED" and project.content_blocks:
                            try:
                                content_data = json.loads(project.content_blocks)
                                data["content"] = content_data
                            except:
                                pass

                        elif current_status == "IMAGE_ANALYZED":
                            data["imageRequirements"] = ["image_1", "image_2", "image_3", "image_4", "image_5"]

                        elif current_status == "IMAGE_FETCHED" and project.content_blocks:
                            try:
                                content_data = json.loads(project.content_blocks)
                                images = content_data.get("images", [])
                                data["images"] = images
                            except:
                                pass

                        elif current_status == "PUBLISHED":
                            try:
                                title_options = json.loads(project.title_options) if project.title_options else []
                                outline_data = json.loads(project.outline_data) if project.outline_data else {}
                                content_data = json.loads(project.content_blocks) if project.content_blocks else {}
                                data["titleOptions"] = title_options
                                data["outline"] = outline_data
                                data["content"] = content_data
                                data["images"] = content_data.get("images", [])
                            except:
                                pass

                        elif current_status == "ERROR":
                            data["message"] = "处理失败，请重试"

                        print(f"[SSE] Sending message: {json.dumps(data, ensure_ascii=False)}")
                        yield f"data: {json.dumps(data, ensure_ascii=False)}\n\n"

                        # 完成状态关闭连接
                        if current_status in ["PUBLISHED", "ERROR"]:
                            print(f"[SSE] Final status reached, closing connection")
                            break

                    # 定期心跳日志（每100次轮询打印一次）
                    if iterations % 100 == 0:
                        print(f"[SSE] Still polling... iteration={iterations}, current_status={current_status}")

                time.sleep(POLL_INTERVAL)

        except Exception as e:
            yield f"data: {json.dumps({'type': 'ERROR', 'message': f'SSE error: {str(e)}'})}\n\n"

    return StreamingResponse(
        generate(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        }
    )
