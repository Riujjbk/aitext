import logging
from typing import Dict, Any
from backend.agents.base import BaseAgent, OutputValidationError
from backend.prompts import OUTLINE_PROMPT

logger = logging.getLogger(__name__)

class OutlineAgent(BaseAgent):
    """大纲生成 Agent"""

    prompt_template = OUTLINE_PROMPT
    output_schema = {
        "type": "object",
        "properties": {
            "sections": {
                "type": "array",
                "items": {
                    "type": "object",
                    "properties": {
                        "section": {"type": "integer"},
                        "title": {"type": "string"},
                        "points": {
                            "type": "array",
                            "items": {"type": "string"}
                        }
                    },
                    "required": ["section", "title", "points"]
                }
            }
        },
        "required": ["sections"]
    }

    def validate_output(self, data: Dict[str, Any]) -> None:
        """校验输出"""
        logger.info(f"[OutlineAgent] validate_output: type={type(data).__name__}, data={str(data)[:200]}")
        # 兼容 LLM 返回数组 [...} 或对象 {"sections": [...]} 两种格式
        if isinstance(data, list):
            # 直接返回数组，外层调用包装成 {"sections": data}
            return
        if not isinstance(data, dict):
            raise OutputValidationError(f"Output must be an object, got {type(data).__name__}")
        if "sections" not in data:
            raise OutputValidationError("Missing 'sections' field")
        if not isinstance(data["sections"], list):
            raise OutputValidationError("'sections' must be a list")
        for section in data["sections"]:
            if not all(k in section for k in ["section", "title", "points"]):
                raise OutputValidationError("Each section must have section, title, points")

    def execute(self, mainTitle: str, subTitle: str) -> Dict[str, Any]:
        """生成大纲"""
        result = super().execute(mainTitle=mainTitle, subTitle=subTitle)
        # 兼容 LLM 返回数组格式，将数组包装成 {"sections": [...]} 对象
        if isinstance(result, list):
            return {"sections": result}
        return result