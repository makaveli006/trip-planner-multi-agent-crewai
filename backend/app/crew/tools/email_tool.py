import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from pydantic import BaseModel, Field
from crewai.tools import BaseTool
from app.config import get_settings


class EmailInput(BaseModel):
    recipient_email: str = Field(description="The recipient's email address")
    subject: str = Field(description="The email subject line")
    body: str = Field(description="The email body content in plain text")


class EmailSenderTool(BaseTool):
    name: str = "Email Sender"
    description: str = (
        "Sends a professional email to a recipient. "
        "Use this to send appointment requests and business communications."
    )
    args_schema: type[BaseModel] = EmailInput

    def _run(self, recipient_email: str, subject: str, body: str) -> str:
        settings = get_settings()
        if not settings.SMTP_HOST or not settings.SMTP_USER:
            return (
                f"[EMAIL DRAFT — SMTP not configured]\n"
                f"To: {recipient_email}\n"
                f"Subject: {subject}\n\n{body}"
            )

        msg = MIMEMultipart()
        msg["From"] = settings.SMTP_USER
        msg["To"] = recipient_email
        msg["Subject"] = subject
        msg.attach(MIMEText(body, "plain"))

        try:
            with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT) as server:
                server.starttls()
                server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
                server.send_message(msg)
            return f"Email sent successfully to {recipient_email}"
        except Exception as e:
            return f"Failed to send email to {recipient_email}: {e}"
