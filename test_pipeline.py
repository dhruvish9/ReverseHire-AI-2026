import sys
import os
import traceback

os.chdir(r"c:\Users\DELL\SEM-4\reversehire-ai\django-backend")
sys.path.insert(0, os.getcwd())
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
import django
django.setup()

from ai_service.pipeline import run_full_pipeline
from api.models import CandidateProfile

try:
    profile = CandidateProfile.objects.first()
    if profile:
        print("Found profile:", profile)
        res = run_full_pipeline("This is a test resume.", profile)
        print("Pipeline result:", res)
    else:
        print("No CandidateProfile found.")
except Exception as e:
    traceback.print_exc()
