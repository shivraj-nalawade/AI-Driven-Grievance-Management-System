import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'grievanceflow.settings')
django.setup()

from django.core.mail import send_mail
from django.conf import settings

print(f"Email Host: {settings.EMAIL_HOST}")
print(f"Email User: {settings.EMAIL_HOST_USER}")
print(f"Email Password Set: {'Yes' if settings.EMAIL_HOST_PASSWORD else 'No'}")

try:
    send_mail(
        'Test Email from GMS',
        'This is a test email to verify SMTP configuration.',
        settings.DEFAULT_FROM_EMAIL,
        ['priteshpurkar.17@gmail.com'],  # Send to yourself
        fail_silently=False,
    )
    print("✅ Email sent successfully!")
except Exception as e:
    print(f"❌ Email failed: {e}")
    