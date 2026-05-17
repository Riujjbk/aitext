from typing import List, Dict, Any
from backend.agents.base import BaseAgent, OutputValidationError
from backend.prompts import TITLE_PROMPT

class TitleAgent(BaseAgent):
    """标题生成 Agent"""

    prompt_template = TITLE_PROMPT
    output_schema = {
        "type": "array",
        "items": {
            "type": "object",
            "properties": {
                "mainTitle": {"type": "string"},
                "subTitle": {"type": "string"}
            },
            "required": ["mainTitle", "subTitle"]
        }
    }

    def validate_output(self, data: List[Dict[str, Any]]) -> None:
        """校验输出"""
        if not isinstance(data, list):
            raise OutputValidationError("Output must be a list")
        for item in data:
            if not isinstance(item, dict):
                raise OutputValidationError("Each item must be an object")
            if "mainTitle" not in item or "subTitle" not in item:
                raise OutputValidationError("Each item must have mainTitle and subTitle")

    def execute(self, topic: str, style: str = "专业", platform: str = "xiaohongshu") -> List[Dict[str, str]]:
        """生成标题"""
        result = super().execute(topic=topic, style=style, platform=platform)
        return result