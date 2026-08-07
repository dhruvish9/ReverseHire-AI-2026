import os
import django
import random
import json

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'reversehire.settings')
django.setup()

from api.models import User, CandidateProfile

NAMES_GENDERS = [
    ("Rahul Sharma", "Male"), ("Priya Patel", "Female"), ("Amit Singh", "Male"), 
    ("Neha Gupta", "Female"), ("Vikram Verma", "Male"), ("Anjali Desai", "Female"), 
    ("Ravi Kumar", "Male"), ("Pooja Reddy", "Female"), ("Karan Joshi", "Male"), 
    ("Sneha Iyer", "Female"), ("Suresh Nair", "Male"), ("Riya Mishra", "Female"), 
    ("Aakash Jain", "Male"), ("Kritika Agarwal", "Female"), ("Manish Tiwari", "Male"), 
    ("Divya Bhatia", "Female"), ("Rohan Das", "Male"), ("Nisha Menon", "Female"), 
    ("Sanjay Rao", "Male"), ("Meera Kulkarni", "Female"), ("Deepak Pillai", "Male"), 
    ("Swati Bansal", "Female"), ("Harish Chauhan", "Male"), ("Tanvi Sengupta", "Female"), 
    ("Vishal Chatterjee", "Male")
]

CITIES = ["Ahmedabad", "Mumbai", "Delhi", "Bangalore", "Pune", "Hyderabad", "Chennai", "Kolkata", "Noida", "Gurugram"]
TITLES = ["Software Engineer", "Data Scientist", "Frontend Developer", "Backend Engineer", "Full Stack Developer", "AI Engineer", "Machine Learning Engineer", "DevOps Engineer", "Cloud Architect"]
DOMAINS = ["FinTech", "HealthTech", "E-commerce", "SaaS", "AI/ML", "EdTech"]
EXP_LEVELS = ["Entry-level", "Mid-level", "Senior", "Lead", "Principal"]
EMPLOYMENT_TYPES = ["Full-time", "Contract"]
WORK_MODELS = ["Remote", "Hybrid", "On-site"]
SALARIES = ["₹12L - ₹18L", "₹15L - ₹25L", "₹20L - ₹35L", "₹30L - ₹50L", "₹40L - ₹80L"]
NOTICE_PERIODS = ["Immediate", "15 Days", "1 Month", "2 Months", "3 Months"]

SKILL_SETS = [
    ["Python", "Django", "React", "PostgreSQL", "Docker", "AWS"],
    ["JavaScript", "Node.js", "Express", "MongoDB", "React", "AWS"],
    ["Python", "TensorFlow", "PyTorch", "Pandas", "Scikit-Learn"],
    ["Java", "Spring Boot", "Microservices", "Kafka", "MySQL"],
    ["Go", "Kubernetes", "Docker", "GCP", "CI/CD", "Terraform"],
    ["C#", ".NET Core", "Azure", "SQL Server", "Angular"],
    ["HTML", "CSS", "TypeScript", "React", "Next.js", "Tailwind"]
]

print("Starting to seed 25 candidates with complete profiles...")

# Clean existing to ensure no duplicates from previous run
for name, gender in NAMES_GENDERS:
    first = name.split()[0].lower()
    last = name.split()[1].lower() if len(name.split()) > 1 else ""
    # We will use the index to ensure exact match with the previous logic if they existed
    email_pattern = f"{first}.{last}"
    User.objects.filter(email__startswith=email_pattern).delete()

for i, (name, gender) in enumerate(NAMES_GENDERS):
    first_name = name.split()[0]
    last_name = name.split()[1] if len(name.split()) > 1 else ""
    email = f"{first_name.lower()}.{last_name.lower()}{i}@gmail.com"
    
    # 1. User Account
    user = User.objects.create(
        username=email,
        email=email,
        first_name=first_name,
        last_name=last_name,
        role='candidate',
        is_verified=True
    )
    user.set_password("Password@123")
    user.save()
    
    # Randomly select candidate details
    city = random.choice(CITIES)
    title = random.choice(TITLES)
    domain = random.choice(DOMAINS)
    skills = random.choice(SKILL_SETS)
    
    ats_score = random.randint(65, 99)
    career_int_score = random.randint(75, 99)
    placement_readiness = random.randint(40, 90)
    career_health = random.randint(40, 99)
    views = random.randint(0, 7)
    match_score = random.randint(70, 99)
    
    github_stars = random.randint(0, 150)
    github_repos = random.randint(5, 50)
    
    # Phone number generator (Indian format)
    phone = f"+91 9{random.randint(100000000, 999999999)}"
    
    # Unique Resume Text
    resume_text = (
        f"{name.upper()}\n"
        f"📍 {city}, India | 📞 {phone} | ✉️ {email}\n"
        f"----------------------------------------------------\n"
        f"PROFESSIONAL SUMMARY:\n"
        f"Highly motivated {title} with expertise in {', '.join(skills[:3])}. "
        f"Dedicated to building scalable applications in the {domain} sector. "
        f"Known for solving complex problems and collaborating with cross-functional teams.\n\n"
        f"CORE SKILLS:\n"
        f"{', '.join(skills)}\n\n"
        f"PROFESSIONAL EXPERIENCE:\n"
        f"Lead {title} | Tech {domain} Solutions, {city}\n"
        f"2020 - Present\n"
        f"- Spearheaded the development of core infrastructure reducing latency by {random.randint(20, 50)}%.\n"
        f"- Mentored {random.randint(2, 5)} junior engineers and implemented CI/CD pipelines.\n\n"
        f"{title} | {city} Innovations Lab\n"
        f"2017 - 2020\n"
        f"- Developed {random.choice(skills)} based modules handling {random.randint(1, 10)}M+ daily requests.\n"
    )
    
    bio = f"Experienced {title} based in {city}. Passionate about {skills[0]} and {skills[1]}."

    # Create Candidate Profile
    profile = CandidateProfile.objects.create(
        user=user,
        # Basic Info
        title=title,
        bio=bio,
        phone=phone,
        gender=gender,
        # Location
        country="India",
        state="State",
        city=city,
        location=f"{city}, India",
        # Career Preferences
        desired_job_role=title,
        preferred_domain=domain,
        experience_level=random.choice(EXP_LEVELS),
        employment_type=random.choice(EMPLOYMENT_TYPES),
        work_model=random.choice(WORK_MODELS),
        salary_expectation=random.choice(SALARIES),
        notice_period=random.choice(NOTICE_PERIODS),
        open_to_work=True,
        # Metrics
        ats_score=ats_score,
        career_intelligence_score=career_int_score,
        placement_readiness=placement_readiness,
        career_health_score=career_health,
        profile_views=views,
        match_score=match_score,
        # Resume & Skills
        resume_text=resume_text,
        skills=skills,
        github_languages=[{"name": skills[0], "value": 60}, {"name": skills[1], "value": 40}],
        # GitHub stats
        github_stars=github_stars,
        github_repos=github_repos,
        github_url=f"https://github.com/{first_name.lower()}{random.randint(10,99)}",
        linkedin_url=f"https://linkedin.com/in/{first_name.lower()}-{last_name.lower()}-{random.randint(100,999)}",
        
        onboarding_completed=True,
        discoverable=True
    )
    
    print(f"[{i+1}/25] Added {name} - {city} | ATS: {ats_score}, CI: {career_int_score}, Match: {match_score}")

print("Successfully seeded 25 complete candidate profiles!")
