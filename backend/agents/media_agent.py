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

    def analyze_positions(self, blocks: List[Dict]) -> List[Dict]:
        """分析正文内容，确定配图插入位置

        Args:
            blocks: 正文 blocks（不含 image 类型）

        Returns:
            分析后的 blocks，包含插入位置的 Image 块
            每隔 2-3 个段落插入一个配图位置
        """
        import uuid
        result_blocks = []
        paragraph_count = 0
        image_index = 0

        for block in blocks:
            result_blocks.append(block)

            # 只对段落生成配图
            if block.get("type") == "paragraph":
                paragraph_count += 1

                # 每2个段落后插入一个配图
                if paragraph_count % 2 == 0:
                    image_index += 1
                    content = block.get("content", "")

                    # 生成搜索关键词
                    keyword = self._generate_keyword_from_content(content)
                    context = content[:100] if len(content) > 100 else content

                    # 构建 image 块
                    image_block = {
                        "id": f"block-img-{image_index}",
                        "type": "image",
                        "content": "",
                        "image": {
                            "keyword": keyword,
                            "context": context,
                            "sectionTitle": self._get_current_section_title(blocks, block)
                        }
                    }
                    result_blocks.append(image_block)

        return result_blocks

    def _generate_keyword_from_content(self, content: str) -> str:
        """从段落内容生成英文搜索关键词"""
        import re
        chinese_chars = re.findall(r'[一-鿿]+', content)
        if not chinese_chars:
            return "modern office workspace"

        topic = chinese_chars[0][:4]

        keyword_map = {
            "工作": "modern office workspace",
            "学习": "studying library books",
            "生活": "daily life cozy",
            "科技": "technology futuristic",
            "AI": "artificial intelligence modern",
            "电脑": "laptop computer office",
            "手机": "smartphone mobile device",
            "数据": "data analytics charts",
            "网络": "internet network digital",
            "创意": "creative design inspiration",
        }

        for cn, en in keyword_map.items():
            if cn in topic:
                return en

        return f"{topic} modern"

    def _get_current_section_title(self, blocks: List[Dict], current_block: Dict) -> str:
        """获取当前段落所属的章节标题"""
        section_title = ""
        for block in blocks:
            if block.get("type") == "heading":
                section_title = block.get("content", "")
            if block == current_block:
                break
        return section_title

    def find_image(self, keyword: str) -> str:
        """兼容旧接口"""
        return self.find_best_image([keyword])

    def process_blocks(self, blocks: List[Dict]) -> List[Dict]:
        """处理 blocks 中的图片块"""
        logger.info(f"[MediaAgent] process_blocks called with {len(blocks)} blocks")

        # 第一步：分析位置，插入 image 块
        blocks = self.analyze_positions(blocks)
        logger.info(f"[MediaAgent] After analyze_positions: {len(blocks)} blocks")

        # 第二步：为 image 块获取图片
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