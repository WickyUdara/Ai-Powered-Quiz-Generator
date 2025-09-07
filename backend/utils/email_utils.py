import os
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from dotenv import load_dotenv

load_dotenv()

EMAIL_HOST = os.getenv("EMAIL_HOST")
EMAIL_PORT = int(os.getenv("EMAIL_PORT"))
EMAIL_USER = os.getenv("EMAIL_USER")
EMAIL_PASS = os.getenv("EMAIL_PASS")
FRONTEND_URL = os.getenv("FRONTEND_URL")

def send_reset_email(recipient_email: str, token: str):
    try:
        reset_link = f"{FRONTEND_URL}/reset-password/{token}"
        
        message = MIMEMultipart("alternative")
        message["Subject"] = "Reset your password"
        message["From"] = EMAIL_USER
        message["To"] = recipient_email

        html = f"""
        <html>
            <body>
                <p>Hi,<br>
                You requested a password reset.<br>
                Click the link below to reset your password:<br>
                <a href="{reset_link}">{reset_link}</a><br>
                If you did not request this, please ignore this email.
                </p>
            </body>
        </html>
        """

        part = MIMEText(html, "html")
        message.attach(part)

        with smtplib.SMTP_SSL(EMAIL_HOST, EMAIL_PORT) as server:
            server.login(EMAIL_USER, EMAIL_PASS)
            server.sendmail(EMAIL_USER, recipient_email, message.as_string())

    except Exception as e:
        print(f"Failed to send email: {e}")
        raise
