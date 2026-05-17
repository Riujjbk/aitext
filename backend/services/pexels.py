import httpx
from typing import Optional, List, Dict
from backend.config import settings

class PexelsClient:
    """Pexels API 客户端"""

    BASE_URL = "https://api.pexels.com/v1"

    def __init__(self, api_key: Optional[str] = None):
        self.api_key = api_key or settings.PEXELS_API_KEY

    def search(
        self,
        query: str,
        per_page: int = 5,
        orientation: Optional[str] = None
    ) -> List[Dict]:
        """搜索图片"""
        headers = {"Authorization": self.api_key}
        params = {"query": query, "per_page": per_page}
        if orientation:
            params["orientation"] = orientation

        with httpx.Client(timeout=30.0) as client:
            response = client.get(
                f"{self.BASE_URL}/search",
                headers=headers,
                params=params
            )
            response.raise_for_status()
            data = response.json()
            return data.get("photos", [])

    def get_url(self, photo: Dict) -> str:
        """获取图片 URL"""
        return photo.get("src", {}).get("large") or photo.get("url", "")

pexels_client = PexelsClient()