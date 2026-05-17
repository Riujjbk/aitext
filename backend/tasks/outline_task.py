import json
import traceback
from backend.database import SessionLocal
from backend.models import Project, ProjectStatus
from backend.agents.outline_agent import OutlineAgent

def generate_outline_sync(project_id: int) -> dict:
    """同步生成大纲"""
    db = SessionLocal()
    try:
        project = db.query(Project).filter(Project.id == project_id).first()
        if not project:
            return {"error": "Project not found"}

        project.status = ProjectStatus.OUTLINE_GENERATING.value
        db.commit()

        # 获取选中的标题
        if not project.title_options or project.selected_title_index is None:
            return {"error": "No title selected"}

        title_options = json.loads(project.title_options)
        selected = title_options[project.selected_title_index]

        # 调用 OutlineAgent 生成大纲
        agent = OutlineAgent()
        outline = agent.execute(
            mainTitle=selected["mainTitle"],
            subTitle=selected["subTitle"]
        )

        # 保存大纲到数据库
        project.outline_data = json.dumps(outline, ensure_ascii=False)
        project.status = ProjectStatus.OUTLINE_GENERATED.value
        db.commit()

        return {"status": "ok", "outline": outline, "message": "大纲生成完成"}
    except Exception as e:
        print(f"[DEBUG] Error generating outline: {e}")
        traceback.print_exc()
        if project:
            project.status = ProjectStatus.TITLE_SELECTED.value
            db.commit()
        return {"error": str(e)}
    finally:
        db.close()
