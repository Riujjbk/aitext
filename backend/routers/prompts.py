from fastapi import APIRouter, HTTPException
from backend.prompts_manager import PromptRegistry, PromptCallRecord

router = APIRouter()

@router.get("/api/prompts")
def list_prompts():
    """返回所有已注册的 Prompt 列表"""
    prompts = PromptRegistry.all_prompts()
    result = []
    for name, versions in prompts.items():
        for version in versions:
            p = PromptRegistry.get(name, version=version)
            result.append({
                "name": p.name,
                "version": p.version,
                "description": p.description,
                "variables": p.get_variables(),
            })
    return {"prompts": result}

@router.get("/api/prompts/{name}")
def get_prompt(name: str):
    """返回指定 Prompt 的完整内容"""
    if not name or len(name) > 128:
        raise HTTPException(status_code=400, detail="Invalid prompt name")
    p = PromptRegistry.get(name)
    if not p:
        raise HTTPException(status_code=404, detail="Prompt not found")
    stats = PromptCallRecord.get_stats(name)
    return {
        "name": p.name,
        "version": p.version,
        "description": p.description,
        "content": p.content,
        "variables": p.get_variables(),
        "stats": {
            "total": stats["total"],
            "success": stats.get("success", 0),
            "fail": stats.get("fail", 0),
            "success_rate": f"{stats['success_rate']}%",
        }
    }