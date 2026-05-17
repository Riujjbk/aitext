import json
import re
from abc import ABC, abstractmethod
from typing import Dict, Any, Optional
from backend.services.deepseek import deepseek_client

class JSONRepairError(Exception):
    """JSON 解析失败"""
    pass

class OutputValidationError(Exception):
    """输出校验失败"""
    pass

class AgentExecutionError(Exception):
    """Agent 执行失败"""
    pass

class BaseAgent(ABC):
    """Agent 基类"""

    # 子类必须定义
    prompt_template: str = ""
    output_schema: Dict[str, Any] = {}

    # 重试配置
    MAX_RETRIES: int = 3
    RETRY_DELAY: float = 1.0

    def __init__(self, client=None):
        self.client = client or deepseek_client

    def render_prompt(self, **kwargs) -> str:
        """渲染 Prompt 模板"""
        return self.prompt_template.format(**kwargs)

    def extract_json(self, text: str) -> str:
        """从文本中提取 JSON"""
        if not text:
            raise JSONRepairError("Empty text received")

        # 尝试找到 ```json ... ``` 包裹的 JSON
        match = re.search(r'```(?:json)?\s*([\s\S]*?)\s*```', text)
        if match:
            return match.group(1).strip()

        # 尝试找到 { ... } 或 [ ... ]
        # 处理双花括号 {{ }}
        match = re.search(r'(\[\{[\s\S]*\}\]|\{\{[\s\S]*\}\}|\{[\s\S]*\})', text)
        if match:
            result = match.group(1).strip()
            # 替换双花括号为单花括号
            result = result.replace('{{', '{').replace('}}', '}')
            return result

        return text.strip()

    def parse_json(self, text: str) -> Dict[str, Any]:
        """解析 JSON，支持修复"""
        json_str = self.extract_json(text)

        # 尝试直接解析
        try:
            return json.loads(json_str)
        except json.JSONDecodeError:
            pass

        # 尝试修复常见问题
        repair_count = 0
        while repair_count < 3:
            try:
                repair_count += 1
                # 修复尾部逗号
                json_str = re.sub(r',(\s*[}\]])', r'\1', json_str)
                # 修复单引号
                json_str = json_str.replace("'", '"')
                # 修复 bare keys (如 {key: "value"})
                json_str = re.sub(r'(\s*)(\w+)(\s*):', r'\1"\2"\3:', json_str)
                return json.loads(json_str)
            except json.JSONDecodeError:
                if repair_count >= 3:
                    raise JSONRepairError(f"Cannot parse JSON after 3 repair attempts. Original: {text[:200]}")
                continue

        raise JSONRepairError(f"Cannot parse JSON. Original: {text[:200]}")

    def validate_output(self, data: Dict[str, Any]) -> None:
        """校验输出是否符合 schema（子类可override）"""
        pass

    def execute_with_retry(self, **kwargs) -> Dict[str, Any]:
        """带重试的执行"""
        last_error = None

        for attempt in range(self.MAX_RETRIES):
            try:
                return self.execute(**kwargs)
            except (JSONRepairError, OutputValidationError) as e:
                last_error = e
                if attempt < self.MAX_RETRIES - 1:
                    import time
                    time.sleep(self.RETRY_DELAY * (attempt + 1))
                continue
            except Exception as e:
                last_error = AgentExecutionError(str(e))
                break

        raise last_error or AgentExecutionError("Unknown error after retries")

    def execute(self, **kwargs) -> Dict[str, Any]:
        """执行 Agent"""
        # 1. 渲染 Prompt
        user_content = self.render_prompt(**kwargs)

        # 2. 调用 LLM
        response = self.client.structured_output(
            messages=[
                {"role": "user", "content": user_content}
            ],
            response_format=self.output_schema
        )

        # 3. 解析 JSON
        result = self.parse_json(response)

        # 4. 校验
        self.validate_output(result)

        return result
