import os
import django
import random
import json

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'reversehire.settings')
django.setup()

from api.models import RecruiterProfile, CandidateProfile, JobPosting, CandidateShortlist, InterviewInvitation, JobOffer

recruiters = list(RecruiterProfile.objects.all())
candidates = list(CandidateProfile.objects.all())

if not candidates:
    print("No candidates found. Please seed candidates first.")
    exit(1)

if not recruiters:
    print("No recruiters found. Please seed recruiters first.")
    exit(1)

job_titles = ["Frontend Engineer", "Backend Developer", "Full Stack Developer", "Data Scientist", "Cloud Architect", "DevOps Engineer", "Machine Learning Engineer"]
statuses = ['open', 'open', 'open', 'draft', 'archived'] # weighted towards open
locations = ["Bengaluru, India", "Remote", "Hyderabad, India", "Pune, India"]
folders = ['Frontend', 'Backend', 'AI', 'Cloud']

print(f"Found {len(recruiters)} recruiters and {len(candidates)} candidates.")

# 1. Create Jobs
for recruiter in recruiters:
    num_jobs = random.randint(3, 8)
    for _ in range(num_jobs):
        JobPosting.objects.create(
            recruiter=recruiter,
            title=random.choice(job_titles),
            description="We are looking for a highly skilled engineer to join our team...",
            status=random.choice(statuses),
            location=random.choice(locations),
            salary_range="₹100k - ₹150k"
        )
print("Jobs seeded.")

# 2. Create Shortlists
for recruiter in recruiters:
    recruiter_jobs = list(JobPosting.objects.filter(recruiter=recruiter, status='open'))
    if not recruiter_jobs:
        recruiter_jobs = list(JobPosting.objects.filter(recruiter=recruiter))
        
    num_shortlists = random.randint(5, min(15, len(candidates)))
    sampled_candidates = random.sample(candidates, num_shortlists)
    
    for cand in sampled_candidates:
        # Create shortlist
        job = random.choice(recruiter_jobs) if recruiter_jobs else None
        
        # Determine category and favorite
        folder = random.choice(folders)
        is_favorite = random.choice([True, False])
        
        notes_dict = {
            "folder": folder,
            "is_favorite": is_favorite
        }
        
        CandidateShortlist.objects.get_or_create(
            recruiter=recruiter,
            candidate=cand,
            job_posting=job,
            defaults={
                "stage": random.choice(['shortlisted', 'assessment', 'interview', 'offer']),
                "notes": json.dumps(notes_dict)
            }
        )
print("Shortlists seeded.")

# 3. Create Invitations and Offers
for recruiter in recruiters:
    shortlisted_cands = [s.candidate for s in CandidateShortlist.objects.filter(recruiter=recruiter)]
    if not shortlisted_cands:
        continue
    
    # Invitations
    num_invites = random.randint(1, min(5, len(shortlisted_cands)))
    invite_cands = random.sample(shortlisted_cands, num_invites)
    
    recruiter_jobs = list(JobPosting.objects.filter(recruiter=recruiter))
    
    for cand in invite_cands:
        job = random.choice(recruiter_jobs) if recruiter_jobs else None
        InterviewInvitation.objects.get_or_create(
            recruiter=recruiter,
            candidate=cand,
            defaults={
                "job_posting": job,
                "message": f"Hi {cand.user.first_name}, we'd love to invite you for an interview for the {job.title if job else 'open'} role.",
                "status": random.choice(['sent', 'accepted', 'declined'])
            }
        )
        
    # Offers
    num_offers = random.randint(0, min(3, len(shortlisted_cands)))
    if num_offers > 0:
        offer_cands = random.sample(shortlisted_cands, num_offers)
        for cand in offer_cands:
            job = random.choice(recruiter_jobs) if recruiter_jobs else None
            JobOffer.objects.get_or_create(
                recruiter=recruiter,
                candidate=cand,
                defaults={
                    "job_posting": job,
                    "offer_letter_text": f"Congratulations {cand.user.first_name}! We are offering you the role of {job.title if job else 'Engineer'}.",
                    "status": random.choice(['pending', 'accepted'])
                }
            )

print("Invitations and Offers seeded.")
print("Demo data population complete!")
