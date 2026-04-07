import json
from datetime import datetime, date
from sqlalchemy import Integer, String, Text, Date, DateTime, ForeignKey, func
from sqlalchemy.orm import Mapped, mapped_column
from app.database import Base


class Trip(Base):
    __tablename__ = "trips"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    team_id: Mapped[int] = mapped_column(Integer, ForeignKey("teams.id"), nullable=False)
    destination: Mapped[str] = mapped_column(String(200), nullable=False)
    start_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    end_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    requirements: Mapped[str] = mapped_column(Text, default="")
    status: Mapped[str] = mapped_column(String(20), default="pending")  # pending, running, completed, failed
    supplier_results: Mapped[str | None] = mapped_column(Text, nullable=True, default=None)
    itinerary_results: Mapped[str | None] = mapped_column(Text, nullable=True, default=None)
    email_results: Mapped[str | None] = mapped_column(Text, nullable=True, default=None)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    def get_supplier_results(self) -> dict:
        return json.loads(self.supplier_results)

    def get_itinerary_results(self) -> dict:
        return json.loads(self.itinerary_results)

    def get_email_results(self) -> dict:
        return json.loads(self.email_results)
