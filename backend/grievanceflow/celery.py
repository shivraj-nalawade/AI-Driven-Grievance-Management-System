import os
from celery import Celery
from celery.schedules import crontab

# Set the default Django settings module for the 'celery' program.
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'grievanceflow.settings')

app = Celery('grievanceflow')

# Load task config from Django settings, using the 'CELERY' namespace.
app.config_from_object('django.conf:settings', namespace='CELERY')

# Look for 'tasks.py' inside all installed apps (like 'core').
app.autodiscover_tasks()

# ============= NEW: BEAT SCHEDULE CONFIGURATION =============
app.conf.beat_schedule = {
    # Run auto_closure_task every day at 2:00 AM
    'auto-close-grievances-daily': {
        'task': 'core.tasks.auto_closure_task',
        'schedule': crontab(hour=2, minute=0),  # Runs at 2:00 AM every day
        'options': {
            'expires': 3600,  # Task expires after 1 hour if not started
        }
    },
    
    # Optional: Send feedback reminders every Monday at 10:00 AM
    'send-feedback-reminders-weekly': {
        'task': 'core.tasks.send_feedback_reminder_task',
        'schedule': crontab(day_of_week=1, hour=10, minute=0),  # Monday 10:00 AM
        'args': (),  # This will need specific grievance IDs - you might want to modify
        'options': {
            'expires': 7200,
        }
    },
}

# Optional: Schedule to run immediately for testing (commented)
# app.conf.beat_schedule = {
#     'auto-close-test': {
#         'task': 'core.tasks.auto_closure_task',
#         'schedule': crontab(minute='*/5'),  # Every 5 minutes for testing
#     },
# }

@app.task(bind=True)
def debug_task(self):
    print(f'Request: {self.request!r}')