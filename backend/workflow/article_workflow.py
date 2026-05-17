from typing import Optional
from backend.models import ProjectStatus

class ArticleWorkflow:
    """文章创作工作流状态机"""

    # 允许的状态转换
    TRANSITIONS = {
        ProjectStatus.INIT: [ProjectStatus.TITLE_GENERATING],
        ProjectStatus.TITLE_GENERATING: [ProjectStatus.TITLE_GENERATED, ProjectStatus.INIT],
        ProjectStatus.TITLE_GENERATED: [ProjectStatus.TITLE_SELECTED, ProjectStatus.TITLE_GENERATING],
        ProjectStatus.TITLE_SELECTED: [ProjectStatus.OUTLINE_GENERATING],
        ProjectStatus.OUTLINE_GENERATING: [ProjectStatus.OUTLINE_GENERATED, ProjectStatus.OUTLINE_GENERATING],
        ProjectStatus.OUTLINE_GENERATED: [ProjectStatus.OUTLINE_EDITED, ProjectStatus.OUTLINE_GENERATING],
        ProjectStatus.OUTLINE_EDITED: [ProjectStatus.CONTENT_GENERATING],
        ProjectStatus.CONTENT_GENERATING: [ProjectStatus.CONTENT_GENERATED, ProjectStatus.CONTENT_GENERATING],
        ProjectStatus.CONTENT_GENERATED: [ProjectStatus.IMAGE_ANALYZING],
        ProjectStatus.IMAGE_ANALYZING: [ProjectStatus.IMAGE_ANALYZED],
        ProjectStatus.IMAGE_ANALYZED: [ProjectStatus.IMAGE_FETCHING],
        ProjectStatus.IMAGE_FETCHING: [ProjectStatus.IMAGE_FETCHED, ProjectStatus.IMAGE_ANALYZED],
        ProjectStatus.IMAGE_FETCHED: [ProjectStatus.PUBLISHED],
    }

    @classmethod
    def can_transition(cls, from_status: ProjectStatus, to_status: ProjectStatus) -> bool:
        """检查是否允许状态转换"""
        return to_status in cls.TRANSITIONS.get(from_status, [])

    @classmethod
    def get_next_on_error(cls, current_status: ProjectStatus) -> Optional[ProjectStatus]:
        """错误时返回可恢复的状态"""
        error_recovery = {
            ProjectStatus.TITLE_GENERATING: ProjectStatus.TITLE_GENERATED,
            ProjectStatus.OUTLINE_GENERATING: ProjectStatus.OUTLINE_GENERATED,
            ProjectStatus.CONTENT_GENERATING: ProjectStatus.CONTENT_GENERATED,
            ProjectStatus.IMAGE_FETCHING: ProjectStatus.IMAGE_ANALYZED,
        }
        return error_recovery.get(current_status)
