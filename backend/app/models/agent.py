import json
from datetime import datetime
from sqlalchemy import Integer, String, Text, DateTime, func
from sqlalchemy.orm import Mapped, mapped_column
from app.database import Base


class Agent(Base):
    __tablename__ = "agents"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    role: Mapped[str] = mapped_column(String(200), nullable=False)
    goal: Mapped[str] = mapped_column(Text, nullable=False)
    backstory: Mapped[str] = mapped_column(Text, nullable=False)
    vibe: Mapped[str] = mapped_column(String(50), default="Professional")
    avatar_style: Mapped[str] = mapped_column(String(50), default="Robot")
    tools_json: Mapped[str] = mapped_column(Text, default="[]")
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    @property
    def tools(self) -> list[str]:
        return json.loads(self.tools_json)

    @tools.setter
    def tools(self, value: list[str]):
        self.tools_json = json.dumps(value)
