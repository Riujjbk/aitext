import json
import re
from abc import ABC, abstractmethod
from string import Template
from typing import Dict, Any, Optional
from backend.services.doubao import doubao_client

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
        self.client = client or doubao_client

    def render_prompt(self, **kwargs) -> str:
        """渲染 Prompt 模板"""
        return Template(self.prompt_template).substitute(**kwargs)

    def extract_json(self, text: str) -> str:
        """从文本中提取 JSON"""
        import logging
        logger = logging.getLogger(__name__)
        if not text:
            raise JSONRepairError("Empty text received")

        # 尝试找到 ```json ... ``` 包裹的 JSON
        match = re.search(r'```(?:json)?\s*([\s\S]*?)\s*```', text)
        if match:
            extracted = match.group(1).strip()
            logger.info(f"[BaseAgent] extract_json: matched fenced code, len={len(extracted)}")
            return extracted

        # 尝试找最外层的 JSON 数组或对象
        # 优先找数组（因为多数 LLM 返回数组格式）
        for start_char, end_char in [('[', ']'), ('{', '}')]:
            start_idx = text.find(start_char)
            if start_idx == -1:
                continue
            # 找到最外层的闭合括号（通过括号匹配）
            depth = 0
            result = []
            for i, ch in enumerate(text[start_idx:]):
                if ch == start_char:
                    depth += 1
                elif ch == end_char:
                    depth -= 1
                result.append(ch)
                if depth == 0:
                    extracted = ''.join(result)
                    # 替换双花括号为单花括号
                    extracted = extracted.replace('{{', '{').replace('}}', '}')
                    logger.info(f"[BaseAgent] extract_json: bracket match start_char={start_char}, len={len(extracted)}, preview={extracted[:100]}")
                    return extracted

        logger.warning(f"[BaseAgent] extract_json: no JSON found, returning text[:200]={text.strip()[:200]}")
        return text.strip()

    def parse_json(self, text: str) -> Dict[str, Any]:
        """解析 JSON，支持修复"""
        import logging
        logger = logging.getLogger(__name__)
        json_str = self.extract_json(text)
        logger.info(f"[BaseAgent] parse_json: json_str len={len(json_str)}, preview={json_str[:150]}")

        # 尝试直接解析
        try:
            result = json.loads(json_str)
            logger.info(f"[BaseAgent] parse_json: parsed type={type(result).__name__}")
            return result
        except json.JSONDecodeError as e:
            logger.warning(f"[BaseAgent] parse_json: direct parse failed: {e}")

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
                result = json.loads(json_str)
                logger.info(f"[BaseAgent] parse_json: repaired and parsed, type={type(result).__name__}")
                return result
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
