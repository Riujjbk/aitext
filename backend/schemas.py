from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime


# === User ===
class UserCreate(BaseModel):
    username: str = Field(..., min_length=3, max_length=50)
    email: EmailStr
    password: str = Field(..., min_length=6)


class UserLogin(BaseModel):
    username: str
    password: str


class UserResponse(BaseModel):
    id: int
    username: str
    email: str
    created_at: datetime

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


# === Project ===
class ProjectCreate(BaseModel):
    title: str = Field(..., description="文章主题")
    style: Optional[str] = Field(None, description="风格: 专业/轻松/幽默")
    platform: Optional[str] = Field(None, description="平台: xiaohongshu/zhihu/juejin")


class ProjectUpdate(BaseModel):
    title: Optional[str] = None
    style: Optional[str] = None
    platform: Optional[str] = None


class TitleOption(BaseModel):
    mainTitle: str
    subTitle: str


class TitleSelectRequest(BaseModel):
    index: int = Field(..., description="选择的标题索引，-1表示自定义标题")
    mainTitle: Optional[str] = Field(None, description="自定义主标题")
    subTitle: Optional[str] = Field(None, description="自定义副标题")
    userDescription: Optional[str] = Field(None, description="用户补充描述")


class OutlineSection(BaseModel):
    section: int
    title: str
    points: List[str]


class OutlineData(BaseModel):
    sections: List[OutlineSection]


class BlockContent(BaseModel):
    id: str
    type: str  # paragraph, heading, image, quote, list
    content: str = ""
    image: Optional[dict] = None


class ContentData(BaseModel):
    blocks: List[BlockContent]


class ProjectResponse(BaseModel):
    id: int
    user_id: int
    title: Optional[str]
    style: Optional[str]
    platform: Optional[str]
    status: str
    title_options: Optional[List[TitleOption]] = None
    selected_title_index: Optional[int] = None
    outline_data: Optional[OutlineData] = None
    content_blocks: Optional[ContentData] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# === Task ===
class TaskResponse(BaseModel):
    id: int
    project_id: int
    type: str
    status: str
    result: Optional[dict] = None
    error: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
