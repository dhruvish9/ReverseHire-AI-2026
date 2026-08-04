import random
import uuid
import sys
import os

# Add django setup to run as standalone
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__))))
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "core.settings")
import django
django.setup()

from django.contrib.auth import get_user_model
from api.models import CandidateProfile

User = get_user_model()

def run_seed():
    CandidateProfile.objects.filter(user__email__endswith='@demo.ai').delete()
    User.objects.filter(email__endswith='@demo.ai').delete()

    roles = [
        "Frontend Developer", "Backend Developer", "Full Stack Engineer", 
        "Data Scientist", "Machine Learning Engineer", "DevOps Engineer",
        "Cloud Architect", "Mobile Developer (iOS/Android)", "Product Manager",
        "UI/UX Designer"
    ]
    
    locations = [
        "San Francisco, CA", "New York, NY", "Austin, TX", "Seattle, WA", 
        "Remote", "London, UK", "Berlin, Germany", "Toronto, Canada",
        "Bangalore, India", "Singapore"
    ]

    skills_pool = [
        "React", "Node.js", "Python", "Django", "AWS", "Docker", "Kubernetes",
        "TypeScript", "GraphQL", "PostgreSQL", "MongoDB", "TensorFlow",
        "PyTorch", "Java", "Spring Boot", "C++", "Go", "Rust", "Figma",
        "Swift", "Kotlin", "Azure", "GCP", "Redis", "Elasticsearch", "SQL"
    ]

    names = ["Alex", "Jordan", "Taylor", "Casey", "Morgan", "Riley", "Jamie", "Skyler", "Cameron", "Drew"]
    last_names = ["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Rodriguez", "Martinez"]

    candidates = []
    
    for i in range(40):
        first = random.choice(names)
        last = random.choice(last_names)
        email = f"{first.lower()}.{last.lower()}.{i}_{uuid.uuid4().hex[:6]}@demo.ai"
        
        user = User.objects.create_user(
            username=email,
            email=email,
            password='password123',
            first_name=first,
            last_name=last,
            role='candidate'
        )
        
        num_skills = random.randint(3, 8)
        selected_skills = random.sample(skills_pool, num_skills)
        
        role = random.choice(roles)
        location = random.choice(locations)
        
        profile = CandidateProfile.objects.create(
            user=user,
            title=role,
            bio=f"Experienced {role} with a strong background in {selected_skills[0]} and {selected_skills[1]}.",
            location=location,
            desired_job_role=role,
            experience_level=random.choice(["Entry Level", "Mid-Level", "Senior", "Lead"]),
            employment_type=random.choice(["Full-time", "Contract"]),
            work_model=random.choice(["Remote", "Onsite", "Hybrid"]),
            skills=selected_skills,
            ats_score=random.randint(65, 98),
            career_intelligence_score=random.randint(70, 99),
            placement_readiness=random.randint(60, 95),
            match_score=random.randint(60, 100),
            github_repos=random.randint(5, 50),
            github_stars=random.randint(0, 1000),
            discoverable=True,
            onboarding_completed=True
        )
        candidates.append(profile)
        
    print(f"Seeded {len(candidates)} candidates successfully.")

if __name__ == '__main__':
    run_seed()
