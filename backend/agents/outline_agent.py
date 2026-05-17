from typing import Dict, Any
from backend.agents.base import BaseAgent, OutputValidationError
from backend.prompts import OUTLINE_PROMPT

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
        if not isinstance(data, dict):
            raise OutputValidationError("Output must be an object")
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
        return result