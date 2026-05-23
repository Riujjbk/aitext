import json
import uuid
from typing import Dict, Any
from backend.agents.base import BaseAgent, OutputValidationError
from backend.prompts import CONTENT_PROMPT

class ContentAgent(BaseAgent):
    """正文生成 Agent"""

    prompt_template = CONTENT_PROMPT
    output_schema = {
        "type": "object",
        "properties": {
            "blocks": {
                "type": "array",
                "items": {
                    "type": "object",
                    "properties": {
                        "id": {"type": "string"},
                        "type": {"type": "string", "enum": ["heading", "paragraph", "image", "quote", "list"]},
                        "content": {"type": "string"},
                        "image": {
                            "type": "object",
                            "properties": {
                                "sectionTitle": {"type": "string"},
                                "keyword": {"type": "string"},
                                "context": {"type": "string"}
                            }
                        }
                    },
                    "required": ["id", "type", "content"]
                }
            }
        },
        "required": ["blocks"]
    }

    def validate_output(self, data: Dict[str, Any]) -> None:
        """校验输出"""
        # 兼容 LLM 返回数组 [...} 或对象 {"blocks": [...]} 两种格式
        if isinstance(data, list):
            # 直接返回数组，外层调用包装成 {"blocks": ...}
            return
        if not isinstance(data, dict) or "blocks" not in data:
            raise OutputValidationError("Output must have 'blocks' field")
        if not isinstance(data["blocks"], list):
            raise OutputValidationError("'blocks' must be a list")
        for block in data["blocks"]:
            if "id" not in block:
                block["id"] = f"block-{uuid.uuid4().hex[:8]}"
            if "type" not in block:
                raise OutputValidationError("Each block must have 'type'")

    def render_prompt(self, mainTitle: str, subTitle: str, outline: Dict) -> str:
        """渲染 Prompt"""
        from string import Template
        outline_str = json.dumps(outline, ensure_ascii=False, indent=2)
        return Template(self.prompt_template).substitute(
            mainTitle=mainTitle,
            subTitle=subTitle,
            outline=outline_str
        )

    def execute(self, mainTitle: str, subTitle: str, outline: Dict) -> Dict[str, Any]:
        """生成正文"""
        result = super().execute(mainTitle=mainTitle, subTitle=subTitle, outline=outline)
        # 兼容 LLM 返回数组格式，将数组包装成 {"blocks": [...]} 对象
        if isinstance(result, list):
            return {"blocks": result}
        return result