import json
import traceback
from backend.database import SessionLocal
from backend.models import Project, ProjectStatus
from backend.agents.content_agent import ContentAgent

def generate_content_sync(project_id: int) -> dict:
    """同步生成正文"""
    db = SessionLocal()
    try:
        project = db.query(Project).filter(Project.id == project_id).first()
        if not project:
            return {"error": "Project not found"}

        project.status = ProjectStatus.CONTENT_GENERATING.value
        db.commit()

        # 获取选中的标题和大纲
        if not project.title_options or project.selected_title_index is None:
            return {"error": "No title selected"}
        if not project.outline_data:
            return {"error": "No outline generated"}

        title_options = json.loads(project.title_options)
        selected = title_options[project.selected_title_index]
        outline_data = json.loads(project.outline_data)

        # 调用 ContentAgent 生成正文
        agent = ContentAgent()
        content = agent.execute(
            mainTitle=selected["mainTitle"],
            subTitle=selected["subTitle"],
            outline=outline_data
        )

        # 保存正文到数据库
        project.content_blocks = json.dumps(content, ensure_ascii=False)
        project.status = ProjectStatus.CONTENT_GENERATED.value
        db.commit()

        return {"status": "ok", "content": content, "message": "正文生成完成"}
    except Exception as e:
        print(f"[DEBUG] Error generating content: {e}")
        traceback.print_exc()
        if project:
            project.status = ProjectStatus.OUTLINE_EDITED.value
            db.commit()
        return {"error": str(e)}
    finally:
        db.close()
