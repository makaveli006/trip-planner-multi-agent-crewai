from pydantic import BaseModel
from datetime import datetime


class TeamCreate(BaseModel):
    name: str
    team_lead_id: int
    agent_ids: list[int]


class TeamUpdate(BaseModel):
    name: str | None = None
    team_lead_id: int | None = None
    agent_ids: list[int] | None = None


class TeamResponse(BaseModel):
    id: int
    name: str
    team_lead_id: int
    agent_ids: list[int]
    created_at: datetime

    model_config = {"from_attributes": True}
