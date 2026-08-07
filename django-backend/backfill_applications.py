import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'reversehire.settings')
django.setup()

from api.models import JobPosting, CandidateShortlist

jobs = JobPosting.objects.all()
updated_count = 0

for job in jobs:
    # Set applications_count to the number of shortlisted candidates for this job
    # This simulates candidates who have "applied" or are in the pipeline for this job
    count = CandidateShortlist.objects.filter(job_posting=job).count()
    if count > 0:
        job.applications_count = count
        job.save(update_fields=['applications_count'])
        updated_count += 1

print(f"Successfully backfilled applications_count for {updated_count} jobs.")
