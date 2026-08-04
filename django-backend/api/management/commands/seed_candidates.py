import random
import json
from datetime import date
from faker import Faker
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from django.db import transaction
from api.models import CandidateProfile, CandidateEducation, CandidateCertification

User = get_user_model()
fake = Faker('en_IN')

class Command(BaseCommand):
    help = 'Automatically inserts 25 realistic CandidateProfile records into the database'

    def handle(self, *args, **kwargs):
        # Configuration Lists
        titles = [
            "Python Developer", "Django Developer", "Full Stack Developer", "AI Engineer",
            "Machine Learning Engineer", "Backend Developer", "Frontend Developer",
            "Software Engineer", "Data Scientist", "DevOps Engineer", "Cloud Engineer",
            "Mobile App Developer", "React Developer"
        ]

        locations = [
            "Ahmedabad", "Surat", "Vadodara", "Rajkot", "Mumbai", "Pune", "Bangalore",
            "Hyderabad", "Delhi", "Noida", "Gurgaon", "Jaipur", "Chennai", "Indore",
            "Kolkata", "Lucknow", "Bhopal", "Nagpur", "Kochi", "Mysore"
        ]

        state_map = {
            "Ahmedabad": "Gujarat", "Surat": "Gujarat", "Vadodara": "Gujarat", "Rajkot": "Gujarat",
            "Mumbai": "Maharashtra", "Pune": "Maharashtra", "Nagpur": "Maharashtra",
            "Bangalore": "Karnataka", "Mysore": "Karnataka",
            "Hyderabad": "Telangana",
            "Delhi": "Delhi", "Noida": "Uttar Pradesh", "Gurgaon": "Haryana",
            "Jaipur": "Rajasthan",
            "Chennai": "Tamil Nadu",
            "Indore": "Madhya Pradesh", "Bhopal": "Madhya Pradesh",
            "Kolkata": "West Bengal",
            "Lucknow": "Uttar Pradesh",
            "Kochi": "Kerala"
        }

        job_roles = [
            "Python Developer", "Software Engineer", "AI Engineer",
            "Machine Learning Engineer", "Backend Developer", "Frontend Developer",
            "Cloud Engineer", "Data Engineer", "Django Developer", "React Developer"
        ]

        domains = [
            "Artificial Intelligence", "FinTech", "Healthcare", "Cloud Computing",
            "Cyber Security", "EdTech", "E-Commerce", "Data Science", "Software Development"
        ]

        exp_levels = ["Fresher", "0-1 Years", "1-2 Years", "2-3 Years"]
        emp_types = ["Full Time", "Internship", "Contract"]
        work_models = ["Remote", "Hybrid", "Onsite"]
        salary_exp = ["₹4 LPA - ₹6 LPA", "₹6 LPA - ₹8 LPA", "₹8 LPA - ₹12 LPA", "₹12 LPA+"]
        notice_periods = ["Immediate", "15 Days", "30 Days"]
        resume_categories = [
            "Software Development", "Artificial Intelligence", "Machine Learning",
            "Backend Development", "Frontend Development", "Cloud Computing",
            "Cyber Security", "Data Science"
        ]
        
        all_skills = [
            "Python", "Django", "FastAPI", "Flask", "React", "Next.js", "JavaScript",
            "TypeScript", "Node.js", "Express.js", "Java", "Spring Boot", "MongoDB",
            "MySQL", "PostgreSQL", "SQLite", "Redis", "Docker", "Kubernetes", "Git",
            "GitHub", "AWS", "Azure", "Linux", "REST API", "GraphQL", "Tailwind CSS",
            "Bootstrap", "HTML", "CSS", "TensorFlow", "PyTorch", "Pandas", "NumPy",
            "Scikit-learn", "OpenCV", "C++", "C", "Go", "Rust"
        ]

        ai_recommendations_list = [
            "Improve DSA", "Practice SQL", "Contribute to Open Source",
            "Build More Full Stack Projects", "Learn Docker", "Learn Kubernetes",
            "Improve Communication Skills", "Improve Resume", "Deploy Projects",
            "Participate in Hackathons", "Improve System Design", "Practice Coding Interviews"
        ]

        questions = [
            {"question": "Explain REST APIs.", "answer": "REST stands for REpresentational State Transfer..."},
            {"question": "Difference between Django and Flask?", "answer": "Django is a high-level Python web framework..."},
            {"question": "What is Docker?", "answer": "Docker is a platform designed to help developers build..."},
            {"question": "Explain the concept of CI/CD.", "answer": "CI/CD bridges the gaps between development and operation..."},
            {"question": "What is Kubernetes?", "answer": "Kubernetes is an open-source container orchestration platform..."},
            {"question": "How does React work?", "answer": "React creates a VIRTUAL DOM in memory..."},
            {"question": "What is a database index?", "answer": "A database index is a data structure that improves the speed..."}
        ]
        
        degrees = ["B.Tech", "M.Tech", "B.Sc Computer Science", "BCA", "MCA"]
        colleges = ["IIT Bombay", "NIT Trichy", "BITS Pilani", "Delhi University", "Anna University", "VIT Vellore", "SRM University", "Manipal Institute of Technology"]
        certifications_list = ["AWS Certified Solutions Architect", "Google Cloud Professional Data Engineer", "Certified Kubernetes Administrator", "Microsoft Certified: Azure Developer Associate", "Oracle Certified Professional"]
        spoken_languages = ["English", "Hindi", "Gujarati", "Marathi", "Tamil", "Telugu", "Kannada", "Bengali", "French", "German", "Spanish"]

        def get_email_from_name(name):
            return f"{name.lower().replace(' ', '.')}@gmail.com"

        created_count = 0
        target_count = 25

        with transaction.atomic():
            while created_count < target_count:
                name = fake.first_name() + " " + fake.last_name()
                email = get_email_from_name(name)
                
                if User.objects.filter(email=email).exists():
                    continue

                username = email.split('@')[0]
                user = User.objects.create_user(
                    username=username,
                    email=email,
                    password='Password@123',
                    role='candidate',
                    first_name=name.split()[0],
                    last_name=name.split()[-1] if len(name.split()) > 1 else ''
                )

                city = random.choice(locations)
                state = state_map[city]
                
                num_skills = random.randint(6, 12)
                candidate_skills = random.sample(all_skills, num_skills)

                num_recs = random.randint(3, 5)
                candidate_recs = random.sample(ai_recommendations_list, num_recs)
                
                num_questions = random.randint(3, 5)
                candidate_questions = {"questions": random.sample(questions, num_questions)}

                github_langs = random.sample([
                    "Python", "JavaScript", "TypeScript", "Java", "C++", "Go", "Rust", "HTML", "CSS"
                ], random.randint(2, 5))

                cp = CandidateProfile.objects.create(
                    user=user,
                    title=random.choice(titles),
                    bio=f"A passionate {random.choice(titles)} with experience in {', '.join(candidate_skills[:3])}. Strong problem-solving abilities and experience building scalable web applications.",
                    phone=fake.phone_number(),
                    dob=date(random.randint(1998, 2004), random.randint(1, 12), random.randint(1, 28)),
                    gender=random.choice(["Male", "Female"]),
                    country="India",
                    state=state,
                    city=city,
                    location=f"{city}, {state}",
                    desired_job_role=random.choice(job_roles),
                    preferred_domain=random.choice(domains),
                    experience_level=random.choice(exp_levels),
                    employment_type=random.choice(emp_types),
                    work_model=random.choice(work_models),
                    salary_expectation=random.choice(salary_exp),
                    notice_period=random.choice(notice_periods),
                    open_to_work=random.choice([True, False]),
                    onboarding_completed=True,
                    current_onboarding_step=5,
                    resume_category=random.choice(resume_categories),
                    skills=candidate_skills,
                    ats_score=random.randint(60, 98),
                    career_intelligence_score=random.randint(70, 99),
                    placement_readiness=random.randint(55, 100),
                    career_health_score=random.randint(60, 100),
                    match_score=random.randint(70, 99),
                    profile_views=random.randint(0, 500),
                    interview_questions=candidate_questions,
                    linkedin_url=f"https://linkedin.com/in/{username}",
                    github_url=f"https://github.com/{username}",
                    portfolio_url=f"https://{username}.dev",
                    github_stars=random.randint(0, 500),
                    github_repos=random.randint(5, 80),
                    github_languages=github_langs,
                    languages_spoken=random.sample(spoken_languages, random.randint(1, 4)),
                    ai_recommendations={"recommendations": candidate_recs},
                    discoverable=True
                )
                
                # Add Education
                CandidateEducation.objects.create(
                    candidate=cp,
                    college_name=random.choice(colleges),
                    degree=random.choice(degrees),
                    branch="Computer Science",
                    graduation_year=str(random.randint(2018, 2025))
                )
                
                # Add Certifications
                for _ in range(random.randint(0, 2)):
                    CandidateCertification.objects.create(
                        candidate=cp,
                        name=random.choice(certifications_list),
                        organization="Tech Certification Board"
                    )
                
                created_count += 1

        self.stdout.write(self.style.SUCCESS('===================================='))
        self.stdout.write(self.style.SUCCESS(f'Successfully created {target_count} candidate profiles.'))
        self.stdout.write(self.style.SUCCESS('===================================='))
