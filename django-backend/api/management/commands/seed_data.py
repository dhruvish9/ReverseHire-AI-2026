from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from api.models import CandidateProfile, RecruiterProfile, ResumeAnalysis

User = get_user_model()

class Command(BaseCommand):
    help = 'Seed realistic production data for ReverseHire AI platform'

    def handle(self, *args, **options):
        self.stdout.write('Seeding database with AI talent profiles and recruiter companies...')
        
        # 1. Create Candidates
        c1_data = {
            'email': 'alex.mercer@ai-talent.io',
            'name': 'Alex Mercer',
            'title': 'Principal AI & LLM Systems Architect',
            'bio': 'Former Tech Lead at DeepMind & Vercel. Spearheaded distributed training infrastructure and LangChain orchestration for 10M+ daily AI requests.',
            'location': 'San Francisco, CA (Remote)',
            'salary': '₹190k - ₹240k',
            'ats': 98,
            'career_intel': 99,
            'skills': ['Python', 'PyTorch', 'TypeScript', 'Next.js', 'LangChain', 'Docker', 'Kubernetes', 'AWS', 'Scikit-learn', 'PostgreSQL'],
            'github_url': 'https://github.com/alexmercer-ai',
            'stars': 420,
            'repos': 64,
            'match': 99
        }
        
        c2_data = {
            'email': 'elena.rostova@devpulse.com',
            'name': 'Elena Rostova',
            'title': 'Senior Full Stack AI Engineer',
            'bio': 'Passionate about building stunning interactive React interfaces powered by backend Python NLP pipelines. Contributor to Tailwind CSS & Framer Motion.',
            'location': 'New York, NY (Hybrid)',
            'salary': '₹160k - ₹195k',
            'ats': 94,
            'career_intel': 95,
            'skills': ['React', 'TypeScript', 'Node.js', 'Express.js', 'Python', 'Tailwind CSS', 'Framer Motion', 'MongoDB', 'GraphQL'],
            'github_url': 'https://github.com/elena-rostova',
            'stars': 280,
            'repos': 42,
            'match': 96
        }

        c3_data = {
            'email': 'marcus.vance@cloudai.org',
            'name': 'Marcus Vance',
            'title': 'Machine Learning Infrastructure Engineer',
            'bio': 'Optimizing GPU inference pipelines and deploying quantized Ollama / LLaMA models at scale. Specializing in high-throughput FastAPI and Django microservices.',
            'location': 'Austin, TX (Remote)',
            'salary': '₹175k - ₹210k',
            'ats': 91,
            'career_intel': 93,
            'skills': ['Python', 'Django', 'FastAPI', 'Ollama', 'TensorFlow', 'Docker', 'AWS', 'Redis', 'Linux', 'Go'],
            'github_url': 'https://github.com/marcusvance-ml',
            'stars': 310,
            'repos': 38,
            'match': 94
        }
        
        for c in [c1_data, c2_data, c3_data]:
            user, created = User.objects.get_or_create(email=c['email'], defaults={
                'username': c['email'],
                'role': 'candidate',
                'first_name': c['name'].split()[0],
                'last_name': c['name'].split()[1] if len(c['name'].split()) > 1 else ''
            })
            if created:
                user.set_password('ReverseHire2026!')
                user.save()
            
            Profile, _ = CandidateProfile.objects.update_or_create(user=user, defaults={
                'title': c['title'],
                'bio': c['bio'],
                'location': c['location'],
                'salary_expectation': c['salary'],
                'ats_score': c['ats'],
                'career_intelligence_score': c['career_intel'],
                'skills': c['skills'],
                'github_url': c['github_url'],
                'github_stars': c['stars'],
                'github_repos': c['repos'],
                'match_score': c['match'],
                'discoverable': True
            })
            
            # Seed a resume analysis
            ResumeAnalysis.objects.get_or_create(candidate=Profile, defaults={
                'raw_text': f"{c['title']}\n{c['bio']}\nTechnical Skills: {', '.join(c['skills'])}",
                'ats_score': c['ats'],
                'extracted_skills': c['skills'],
                'suggestions': ['Your resume is top 1% in technical keyword density and quantifiable metrics.'],
                'skill_gaps': {'target_role': 'AI Architect', 'match_percentage': 98, 'missing_skills': [], 'recommendation': 'You are fully qualified for Principal & Architect roles.'}
            })

        # 2. Create Recruiters
        r1_data = {
            'email': 'sarah.connor@openai-talent.com',
            'name': 'Sarah Connor',
            'company': 'OpenAI Talent Intelligence',
            'logo': 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=150&q=80',
            'industry': 'Generative AI & LLMs',
            'position': 'Head of Engineering Recruiting'
        }
        
        r2_data = {
            'email': 'david.kim@stripe.com',
            'name': 'David Kim',
            'company': 'Stripe AI & Financial Platforms',
            'logo': 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=150&q=80',
            'industry': 'FinTech & Machine Learning',
            'position': 'Principal Technical Talent Lead'
        }
        
        for r in [r1_data, r2_data]:
            user, created = User.objects.get_or_create(email=r['email'], defaults={
                'username': r['email'],
                'role': 'recruiter',
                'first_name': r['name'].split()[0],
                'last_name': r['name'].split()[1] if len(r['name'].split()) > 1 else ''
            })
            if created:
                user.set_password('ReverseHire2026!')
                user.save()
                
            RecruiterProfile.objects.update_or_create(user=user, defaults={
                'company_name': r['company'],
                'company_logo': r['logo'],
                'industry': r['industry'],
                'position': r['position'],
                'verified_company': True
            })

        self.stdout.write(self.style.SUCCESS('Successfully seeded database with top-tier AI candidates and recruiters!'))
