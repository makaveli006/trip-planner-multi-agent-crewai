import json
import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from typing import List

from fastapi import APIRouter, Depends, HTTPException, WebSocket, WebSocketDisconnect
from pydantic import BaseModel, EmailStr
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.config import get_settings
from app.database import get_db
from app.models.trip import Trip
from app.schemas.trip import TripCreate, TripResponse

router = APIRouter()


@router.get("/", response_model=list[TripResponse])
async def list_trips(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Trip).order_by(Trip.created_at.desc()))
    return result.scalars().all()


@router.post("/", response_model=TripResponse, status_code=201)
async def create_trip(payload: TripCreate, db: AsyncSession = Depends(get_db)):
    trip = Trip(
        team_id=payload.team_id,
        destination=payload.destination,
        start_date=payload.start_date,
        end_date=payload.end_date,
        requirements=payload.requirements,
    )
    db.add(trip)
    await db.commit()
    await db.refresh(trip)
    return trip


@router.get("/{trip_id}", response_model=TripResponse)
async def get_trip(trip_id: int, db: AsyncSession = Depends(get_db)):
    trip = await db.get(Trip, trip_id)
    if not trip:
        raise HTTPException(status_code=404, detail="Trip not found")
    return trip


@router.delete("/{trip_id}", status_code=204)
async def delete_trip(trip_id: int, db: AsyncSession = Depends(get_db)):
    trip = await db.get(Trip, trip_id)
    if not trip:
        raise HTTPException(status_code=404, detail="Trip not found")
    await db.delete(trip)
    await db.commit()


@router.patch("/{trip_id}/retry", response_model=TripResponse)
async def retry_trip(trip_id: int, db: AsyncSession = Depends(get_db)):
    trip = await db.get(Trip, trip_id)
    if not trip:
        raise HTTPException(status_code=404, detail="Trip not found")
    trip.status = "pending"
    trip.supplier_results = None
    trip.itinerary_results = None
    trip.email_results = None
    await db.commit()
    await db.refresh(trip)
    return trip


@router.websocket("/{trip_id}/stream")
async def stream_trip(websocket: WebSocket, trip_id: int):
    await websocket.accept()
    try:
        from app.services.trip_service import run_trip_crew
        async for message in run_trip_crew(trip_id):
            await websocket.send_json(message)
        await websocket.close()
    except WebSocketDisconnect:
        pass
    except Exception as e:
        await websocket.send_json({"agent": "system", "type": "error", "content": str(e)})
        await websocket.close(code=1011)


class ReportEmailPayload(BaseModel):
    recipients: List[EmailStr]


def _extract(raw) -> str:
    if not raw:
        return ""
    try:
        parsed = json.loads(raw) if isinstance(raw, str) else raw
        return parsed.get("content", "") if isinstance(parsed, dict) else str(parsed)
    except Exception:
        return str(raw)


def _build_html(trip: Trip) -> str:
    suppliers = _extract(trip.supplier_results)
    itinerary = _extract(trip.itinerary_results)
    emails_sent = _extract(trip.email_results)

    def md_section(title: str, body: str, color: str) -> str:
        if not body:
            return ""
        rows = ""
        for line in body.splitlines():
            line = line.strip()
            if not line:
                rows += "<tr><td colspan='2' style='padding:4px 0;'></td></tr>"
            elif line.startswith("###"):
                rows += f"<tr><td colspan='2' style='padding:10px 0 4px; font-size:15px; font-weight:700; color:#1e293b;'>{line.lstrip('#').strip()}</td></tr>"
            elif line.startswith("##"):
                rows += f"<tr><td colspan='2' style='padding:14px 0 4px; font-size:16px; font-weight:700; color:#1e293b;'>{line.lstrip('#').strip()}</td></tr>"
            elif line.startswith("**") and line.endswith("**"):
                rows += f"<tr><td colspan='2' style='padding:6px 0 2px; font-weight:700; color:#334155;'>{line.strip('*')}</td></tr>"
            elif line.startswith("- ") or line.startswith("* "):
                rows += f"<tr><td style='width:16px; vertical-align:top; padding:3px 8px 3px 0; color:{color};'>•</td><td style='padding:3px 0; color:#475569; font-size:14px; line-height:1.6;'>{line[2:]}</td></tr>"
            elif "|" in line and not line.startswith("|---"):
                cells = [c.strip() for c in line.strip("|").split("|")]
                tds = "".join(f"<td style='padding:6px 12px; border:1px solid #e2e8f0; font-size:13px; color:#475569;'>{c}</td>" for c in cells)
                rows += f"<tr>{tds}</tr>"
            else:
                rows += f"<tr><td colspan='2' style='padding:3px 0; color:#475569; font-size:14px; line-height:1.6;'>{line}</td></tr>"
        return f"""
        <div style='margin-bottom:32px;'>
          <div style='display:flex; align-items:center; gap:10px; margin-bottom:16px;'>
            <div style='width:4px; height:28px; background:{color}; border-radius:2px;'></div>
            <h2 style='margin:0; font-size:18px; font-weight:700; color:#1e293b;'>{title}</h2>
          </div>
          <div style='background:#f8fafc; border:1px solid #e2e8f0; border-radius:12px; padding:20px;'>
            <table style='width:100%; border-collapse:collapse;'><tbody>{rows}</tbody></table>
          </div>
        </div>"""

    sections = (
        md_section("🏭 Supplier Research — Blake", suppliers, "#10b981")
        + md_section("🗺️ Trip Itinerary — Leo", itinerary, "#3b82f6")
        + md_section("📬 Emails Dispatched — Mia", emails_sent, "#8b5cf6")
    )

    return f"""<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0; padding:0; background:#f1f5f9; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f1f5f9; padding:40px 16px;">
    <tr><td align="center">
      <table width="640" cellpadding="0" cellspacing="0" style="max-width:640px; width:100%; background:#ffffff; border-radius:16px; overflow:hidden; box-shadow:0 4px 24px rgba(0,0,0,0.08);">

        <!-- Header -->
        <tr>
          <td style="background:linear-gradient(135deg,#0f172a 0%,#1e3a5f 60%,#10b981 100%); padding:36px 40px;">
            <p style="margin:0 0 6px; font-size:12px; font-weight:600; letter-spacing:2px; color:#6ee7b7; text-transform:uppercase;">Trip Planning Report</p>
            <h1 style="margin:0 0 8px; font-size:28px; font-weight:800; color:#ffffff;">{trip.destination}</h1>
            <p style="margin:0; font-size:14px; color:#94a3b8;">{trip.start_date} &nbsp;→&nbsp; {trip.end_date}</p>
          </td>
        </tr>

        <!-- Requirements badge -->
        {'<tr><td style="padding:0 40px;"><div style="background:#ecfdf5; border-left:4px solid #10b981; border-radius:0 8px 8px 0; padding:14px 18px; margin-top:28px;"><p style="margin:0; font-size:13px; color:#065f46; line-height:1.6;"><strong>Requirements:</strong> ' + trip.requirements + '</p></div></td></tr>' if trip.requirements else ''}

        <!-- Body -->
        <tr><td style="padding:32px 40px 8px;">{sections}</td></tr>

        <!-- Footer -->
        <tr>
          <td style="padding:24px 40px 36px; border-top:1px solid #e2e8f0;">
            <p style="margin:0; font-size:12px; color:#94a3b8; text-align:center;">
              Generated by <strong style="color:#10b981;">Trip Planner AI</strong> &nbsp;·&nbsp; Powered by Blake, Leo &amp; Mia
            </p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>"""


@router.post("/{trip_id}/send-report")
async def send_report(
    trip_id: int,
    payload: ReportEmailPayload,
    db: AsyncSession = Depends(get_db),
):
    trip = await db.get(Trip, trip_id)
    if not trip:
        raise HTTPException(status_code=404, detail="Trip not found")

    settings = get_settings()
    html_body = _build_html(trip)
    subject = f"Trip Report: {trip.destination} ({trip.start_date} – {trip.end_date})"
    results = []

    for recipient in payload.recipients:
        if not settings.SMTP_HOST or not settings.SMTP_USER:
            results.append({"email": recipient, "status": "draft", "note": "SMTP not configured"})
            continue
        try:
            msg = MIMEMultipart("alternative")
            msg["From"] = settings.SMTP_USER
            msg["To"] = recipient
            msg["Subject"] = subject
            msg.attach(MIMEText(html_body, "html"))
            with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT) as server:
                server.starttls()
                server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
                server.send_message(msg)
            results.append({"email": recipient, "status": "sent"})
        except Exception as e:
            results.append({"email": recipient, "status": "failed", "note": str(e)})

    return {"results": results}
