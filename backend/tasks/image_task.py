import json
import traceback
from backend.database import SessionLocal
from backend.models import Project, ProjectStatus
from backend.agents.media_agent import MediaAgent

def process_images_sync(project_id: int) -> dict:
    """同步处理配图"""
    db = SessionLocal()
    try:
        project = db.query(Project).filter(Project.id == project_id).first()
        if not project:
            return {"error": "Project not found"}

        # 检查正文是否已生成
        if project.status != ProjectStatus.CONTENT_GENERATED.value:
            return {"error": "Must generate content first"}

        project.status = ProjectStatus.IMAGE_ANALYZING.value
        db.commit()

        # 获取正文 blocks
        content_blocks = json.loads(project.content_blocks)

        # 调用 MediaAgent 处理配图
        agent = MediaAgent()
        processed_blocks = agent.process_blocks(content_blocks)

        project.status = ProjectStatus.IMAGE_FETCHING.value
        db.commit()

        project.content_blocks = json.dumps(processed_blocks, ensure_ascii=False)
        project.status = ProjectStatus.IMAGE_FETCHED.value
        db.commit()

        return {"status": "ok", "blocks": processed_blocks, "message": "配图处理完成"}
    except Exception as e:
        print(f"[DEBUG] Error processing images: {e}")
        traceback.print_exc()
        if project:
            project.status = ProjectStatus.CONTENT_GENERATED.value
            db.commit()
        return {"error": str(e)}
    finally:
        db.close()
