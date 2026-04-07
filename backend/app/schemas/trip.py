import json
from pydantic import BaseModel, field_validator
from datetime import date, datetime


class TripCreate(BaseModel):
    team_id: int
    destination: str
    start_date: date
    end_date: date
    requirements: str


class TripResponse(BaseModel):
    id: int
    team_id: int
    destination: str
    start_date: date
    end_date: date
    requirements: str
    status: str
    supplier_results: dict | None = None
    itinerary_results: dict | None = None
    email_results: dict | None = None
    created_at: datetime

    model_config = {"from_attributes": True}

    @field_validator("supplier_results", "itinerary_results", "email_results", mode="before")
    @classmethod
    def parse_json_string(cls, v):
        if v is None:
            return None
        if isinstance(v, str):
            try:
                parsed = json.loads(v)
                return parsed if isinstance(parsed, dict) else None
            except (json.JSONDecodeError, ValueError):
                return None
        return v


class StreamMessage(BaseModel):
    agent: str
    type: str  # "thinking", "step", "result", "error"
    content: str
