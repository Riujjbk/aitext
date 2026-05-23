import logging
from typing import Dict, Any, List, Optional
from backend.agents.base import BaseAgent, OutputValidationError
from backend.services.pexels import pexels_client

logger = logging.getLogger(__name__)

class MediaAgent(BaseAgent):
    """配图 Agent"""

    def build_search_queries(self, image_data: Dict) -> List[str]:
        """构建多个搜索查询词，提高找到相关图片的概率"""
        section_title = image_data.get("sectionTitle", "")
        keyword = image_data.get("keyword", "")
        context = image_data.get("context", "")

        queries = []

        # 优先使用 keyword（通常是具体描述）
        if keyword:
            queries.append(keyword)
            # 如果 keyword 比较短，尝试组合更多词
            if len(keyword.split()) <= 2 and context:
                queries.append(f"{keyword} {context[:30]}")
            # 组合 section title
            if section_title:
                queries.append(f"{keyword} {section_title}")

        # 使用 context 生成搜索词
        if context:
            # 取关键名词构建搜索词
            words = context.replace(",", " ").replace(".", " ").split()[:5]
            if words:
                queries.append(" ".join(words))

        # 使用 section title
        if section_title:
            queries.append(section_title)

        # 去重，保持顺序
        seen = set()
        unique_queries = []
        for q in queries:
            q_lower = q.lower()
            if q_lower not in seen and len(q) > 3:
                seen.add(q_lower)
                unique_queries.append(q)

        return unique_queries[:3]  # 最多3个查询词

    def find_best_image(self, queries: List[str]) -> str:
        """尝试多个查询词，返回找到的第一个有效图片"""
        for query in queries:
            try:
                logger.info(f"[MediaAgent] Searching Pexels with query: {query}")
                photos = pexels_client.search(query.strip(), per_page=5)
                logger.info(f"[MediaAgent] Pexels returned {len(photos)} photos for query: {query}")
                if photos:
                    # 返回第一张质量足够的图片
                    url = pexels_client.get_url(photos[0])
                    logger.info(f"[MediaAgent] Selected URL: {url}")
                    return url
            except Exception as e:
                logger.error(f"[MediaAgent] Search query '{query}' failed: {e}")
                continue
        logger.warning(f"[MediaAgent] No image found for queries: {queries}")
        return ""

    def find_image(self, keyword: str) -> str:
        """兼容旧接口"""
        return self.find_best_image([keyword])

    def process_blocks(self, blocks: List[Dict]) -> List[Dict]:
        """处理 blocks 中的图片块"""
        logger.info(f"[MediaAgent] process_blocks called with {len(blocks)} blocks")
        for block in blocks:
            if block.get("type") == "image" and block.get("image"):
                image_data = block["image"]
                keyword = image_data.get("keyword", "")

                if not keyword:
                    logger.info(f"[MediaAgent] Skipping block - no keyword")
                    continue

                # 构建多个搜索查询
                queries = self.build_search_queries(image_data)
                logger.info(f"[MediaAgent] Searching with queries: {queries}")

                # 多查询词备选搜索
                cloud_url = self.find_best_image(queries)
                block["image"]["cloud_url"] = cloud_url
                block["image"]["search_queries"] = queries
        return blocks

    def execute(self, blocks: List[Dict]) -> List[Dict]:
        """处理配图"""
        return self.process_blocks(blocks)