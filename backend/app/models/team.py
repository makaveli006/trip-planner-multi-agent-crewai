import json
from datetime import datetime
from sqlalchemy import Integer, String, Text, DateTime, ForeignKey, func
from sqlalchemy.orm import Mapped, mapped_column
from app.database import Base


class Team(Base):
    __tablename__ = "teams"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    team_lead_id: Mapped[int | None] = mapped_column(Integer, ForeignKey("agents.id"), nullable=True)
    agent_ids_json: Mapped[str] = mapped_column(Text, default="[]")
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    @property
    def agent_ids(self) -> list[int]:
        return json.loads(self.agent_ids_json)

    @agent_ids.setter
    def agent_ids(self, value: list[int]):
        self.agent_ids_json = json.dumps(value)
