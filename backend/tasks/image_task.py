import json
import traceback
import logging
from backend.database import SessionLocal
from backend.models import Project, ProjectStatus
from backend.agents.media_agent import MediaAgent

logger = logging.getLogger(__name__)

def process_images_sync(project_id: int) -> dict:
    """同步处理配图"""
    db = SessionLocal()
    project = None
    try:
        logger.info(f"[ImageTask] Starting process for project_id={project_id}")
        project = db.query(Project).filter(Project.id == project_id).first()
        if not project:
            logger.warning(f"[ImageTask] Project not found: {project_id}")
            return {"error": "Project not found"}

        logger.info(f"[ImageTask] Project status: {project.status}")

        # 检查正文是否已生成（CONTENT_GENERATED 或 IMAGE_ANALYZED 或 IMAGE_FETCHED 都可重新触发）
        if project.status not in (
            ProjectStatus.CONTENT_GENERATED.value,
            ProjectStatus.IMAGE_ANALYZED.value,
            ProjectStatus.IMAGE_FETCHED.value,
        ):
            return {"error": "Must generate content first"}

        project.status = ProjectStatus.IMAGE_ANALYZING.value
        db.commit()

        # 获取正文 blocks（content_blocks 是 {"blocks": [...]} 格式）
        logger.info(f"[ImageTask] content_blocks length: {len(project.content_blocks) if project.content_blocks else 0}")
        raw_blocks = json.loads(project.content_blocks)
        content_blocks = raw_blocks.get("blocks", raw_blocks)  # 兼容两种格式
        logger.info(f"[ImageTask] Loaded {len(content_blocks)} blocks")

        # 调用 MediaAgent 处理配图
        agent = MediaAgent()
        logger.info(f"[ImageTask] Calling MediaAgent.process_blocks")
        processed_blocks = agent.process_blocks(content_blocks)
        logger.info(f"[ImageTask] MediaAgent returned {len(processed_blocks)} blocks")

        project.status = ProjectStatus.IMAGE_FETCHING.value
        db.commit()

        # 从 processed_blocks 中提取所有 cloud_url
        images = []
        for block in processed_blocks:
            if block.get("type") == "image" and block.get("image", {}).get("cloud_url"):
                images.append(block["image"]["cloud_url"])
            elif block.get("image_url") and block.get("image_url") != "":
                images.append(block["image_url"])

        project.content_blocks = json.dumps({"blocks": processed_blocks, "images": images}, ensure_ascii=False)
        project.status = ProjectStatus.IMAGE_FETCHED.value
        db.commit()

        logger.info(f"[ImageTask] Success for project_id={project_id}")
        return {"status": "ok", "blocks": processed_blocks, "message": "配图处理完成"}
    except json.JSONDecodeError as e:
        logger.error(f"[ImageTask] JSON decode error: {e}, content_blocks={project.content_blocks[:500] if project and project.content_blocks else 'None'}")
        traceback.print_exc()
        if project:
            project.status = ProjectStatus.CONTENT_GENERATED.value
            db.commit()
        return {"error": f"JSON decode error: {str(e)}"}
    except Exception as e:
        logger.error(f"[ImageTask] Unexpected error: {e}")
        traceback.print_exc()
        if project:
            project.status = ProjectStatus.CONTENT_GENERATED.value
            db.commit()
        return {"error": str(e)}
    finally:
        db.close()
