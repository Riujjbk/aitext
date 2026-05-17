import httpx
from typing import Optional, List, Dict, Any
from backend.config import settings

class DoubaoClient:
    """豆包 API 客户端"""

    def __init__(self, api_key: Optional[str] = None, base_url: Optional[str] = None):
        self.api_key = api_key or settings.DOUBAO_API_KEY
        self.base_url = base_url or settings.DOUBAO_BASE_URL
        self.model = settings.DOUBAO_MODEL

    def chat(
        self,
        messages: List[Dict[str, str]],
        temperature: float = 0.7,
        max_tokens: int = 2000
    ) -> str:
        """发送对话请求"""
        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json"
        }

        payload = {
            "model": self.model,
            "messages": messages,
            "temperature": temperature,
            "max_tokens": max_tokens
        }

        url = f"{self.base_url}/chat/completions"
        print(f"[DEBUG] Doubao request: {url}")
        print(f"[DEBUG] Model: {self.model}")
        print(f"[DEBUG] API Key prefix: {self.api_key[:10]}...")

        with httpx.Client(timeout=120.0) as client:
            response = client.post(url, headers=headers, json=payload)
            print(f"[DEBUG] Response status: {response.status_code}")
            print(f"[DEBUG] Response body: {response.text[:500]}")
            response.raise_for_status()
            data = response.json()
            return data["choices"][0]["message"]["content"]

    def structured_output(
        self,
        messages: List[Dict[str, str]],
        response_format: Dict[str, Any],
        temperature: float = 0.3
    ) -> str:
        """获取结构化输出（JSON）"""
        system_msg = messages[0] if messages else {"role": "system", "content": ""}
        user_msg = messages[-1] if len(messages) > 1 else {"role": "user", "content": ""}

        prompt = f"""{system_msg['content']}

请直接返回 JSON 格式，不要有其他内容：
{user_msg['content']}

JSON 格式要求：
{response_format}"""

        messages = [
            {"role": "system", "content": "You are a helpful assistant that outputs JSON."},
            {"role": "user", "content": prompt}
        ]

        return self.chat(messages, temperature=temperature)

doubao_client = DoubaoClient()