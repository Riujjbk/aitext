import json
import traceback
from backend.database import SessionLocal
from backend.models import Project, ProjectStatus
from backend.agents.title_agent import TitleAgent

def generate_titles_sync(project_id: int) -> dict:
    """同步生成标题（简化版，不使用 Celery）"""
    db = SessionLocal()
    try:
        project = db.query(Project).filter(Project.id == project_id).first()
        if not project:
            return {"error": "Project not found"}

        project.status = ProjectStatus.TITLE_GENERATING.value
        db.commit()

        # 调用 TitleAgent 生成标题
        agent = TitleAgent()
        print(f"[DEBUG] Calling TitleAgent with topic={project.title}, style={project.style}, platform={project.platform}")
        titles = agent.execute(
            topic=project.title or "",
            style=project.style or "专业",
            platform=project.platform or "xiaohongshu"
        )
        print(f"[DEBUG] titles type: {type(titles)}, value: {titles}")

        # 保存标题到数据库
        print(f"[DEBUG] Attempting to serialize titles...")
        titles_json = json.dumps(titles, ensure_ascii=False)
        print(f"[DEBUG] Serialization successful")
        project.title_options = titles_json
        project.status = ProjectStatus.TITLE_GENERATED.value
        print(f"[DEBUG] About to commit, project.status = {project.status}")
        db.commit()
        print(f"[DEBUG] Commit successful, project status = {project.status}")
        print(f"[DEBUG] title_options length = {len(project.title_options)}")

        return {"status": "ok", "titles": titles, "message": f"生成了 {len(titles)} 个标题方案"}
    except Exception as e:
        print(f"[DEBUG] Error: {e}")
        traceback.print_exc()
        if project:
            project.status = ProjectStatus.INIT.value
            db.commit()
        return {"error": str(e)}
    finally:
        db.close()
