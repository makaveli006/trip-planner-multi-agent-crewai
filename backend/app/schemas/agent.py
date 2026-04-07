from pydantic import BaseModel
from datetime import datetime


class AgentCreate(BaseModel):
    name: str
    role: str
    goal: str
    backstory: str
    vibe: str = "Professional"
    avatar_style: str = "Robot"
    tools: list[str] = []


class AgentUpdate(BaseModel):
    name: str | None = None
    role: str | None = None
    goal: str | None = None
    backstory: str | None = None
    vibe: str | None = None
    avatar_style: str | None = None
    tools: list[str] | None = None


class AgentResponse(BaseModel):
    id: int
    name: str
    role: str
    goal: str
    backstory: str
    vibe: str
    avatar_style: str
    tools: list[str]
    created_at: datetime

    model_config = {"from_attributes": True}
