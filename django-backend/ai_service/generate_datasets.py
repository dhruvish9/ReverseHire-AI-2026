import os
import pandas as pd
import numpy as np

os.makedirs('datasets', exist_ok=True)
os.makedirs('models', exist_ok=True)

def generate_resume_categories(n_samples=3000):
    np.random.seed(42)
    categories = ["AI Engineer", "React Developer", "Backend Developer", "Data Scientist", "DevOps Engineer"]
    templates = {
        "AI Engineer": ["Built LLMs and neural networks using PyTorch", "Experienced with TensorFlow and NLP", "AI researcher with focus on deep learning"],
        "React Developer": ["Frontend developer with React and Redux", "TypeScript and Next.js expert", "UI/UX focused React engineer"],
        "Backend Developer": ["Python Django REST API developer", "Node.js and Express backend engineer", "Go and PostgreSQL systems engineer"],
        "Data Scientist": ["Pandas, Numpy, SQL and statistical modeling", "Data Analyst building predictive models", "Big data processing and A/B testing"],
        "DevOps Engineer": ["CI/CD pipelines with Jenkins and AWS", "Terraform and Docker infrastructure", "Kubernetes and Site Reliability Engineer"]
    }
    
    data = []
    for _ in range(n_samples):
        cat = np.random.choice(categories)
        base = np.random.choice(templates[cat])
        words = np.random.choice(["agile", "scrum", "git", "cloud", "aws", "optimization"], size=2, replace=False)
        data.append({
            'resume_text': f"{base}. Skilled in {' and '.join(words)}.",
            'category': cat
        })
        
    df = pd.DataFrame(data)
    df = df.sample(frac=1).reset_index(drop=True)
    df.to_csv('datasets/resume_categories_dataset.csv', index=False)
    print("Created resume_categories_dataset.csv")

def generate_placement_readiness(n_samples=5000):
    np.random.seed(42)
    roles = ["AI Engineer", "React Developer", "Backend Developer", "Data Scientist", "DevOps Engineer"]
    
    data = []
    for _ in range(n_samples):
        role = np.random.choice(roles)
        exp = round(np.random.uniform(0, 10), 1)
        cgpa = round(np.random.normal(3.2, 0.4), 2)
        cgpa = max(2.0, min(4.0, cgpa))
        projects = int(np.random.normal(3 + exp * 0.5, 2))
        projects = max(0, min(15, projects))
        github = int(np.random.normal(40 + exp * 4 + projects * 2, 15))
        github = max(0, min(100, github))
        ats = int(np.random.normal(50 + exp * 3, 10))
        ats = max(0, min(100, ats))
        
        readiness = (cgpa / 4.0 * 20) + (github * 0.2) + (ats * 0.2) + (projects * 2) + (exp * 2)
        readiness += np.random.normal(0, 5)
        readiness = int(max(0, min(100, readiness)))
        
        data.append({
            'role': role,
            'cgpa': cgpa,
            'github_score': github,
            'ats_score': ats,
            'projects_count': projects,
            'experience_years': exp,
            'readiness_percentage': readiness
        })
        
    df = pd.DataFrame(data)
    df.to_csv('datasets/placement_readiness_dataset.csv', index=False)
    print("Created placement_readiness_dataset.csv")

def generate_resume_ats_score(n_samples=2000):
    np.random.seed(42)
    data = []
    for _ in range(n_samples):
        exp = round(np.random.uniform(0, 10), 1)
        skills = int(np.random.uniform(3, 20))
        projects = int(np.random.uniform(0, 10))
        has_github = np.random.choice([0, 1], p=[0.3, 0.7])
        has_certs = np.random.choice([0, 1], p=[0.5, 0.5])
        keyword = int(np.random.uniform(0, 100))
        edu = np.random.randint(1, 5)
        
        ats = (exp * 2) + (skills * 1.5) + (projects * 2) + (has_github * 5) + (has_certs * 5) + (keyword * 0.4) + (edu * 2)
        ats += np.random.normal(0, 5)
        ats = int(max(0, min(100, ats)))
        
        data.append({
            'experience_years': exp,
            'num_skills': skills,
            'num_projects': projects,
            'has_github': has_github,
            'has_certifications': has_certs,
            'keyword_match_score': keyword,
            'education_level': edu,
            'ats_score': ats
        })
        
    df = pd.DataFrame(data)
    df.to_csv('datasets/resume_ats_score_dataset.csv', index=False)
    print("Created resume_ats_score_dataset.csv")

def generate_experience_level(n_samples=2000):
    np.random.seed(42)
    levels = ["Junior", "Mid-Level", "Senior"]
    templates = {
        "Junior": ["Recent graduate with academic projects in {tech}", "Entry-level developer skilled in {tech}", "Internship experience working with {tech}"],
        "Mid-Level": ["3 years of experience building {tech} applications", "Developed and maintained {tech} microservices", "Led small teams to deliver {tech} solutions"],
        "Senior": ["8+ years architecting enterprise {tech} systems", "Principal engineer driving {tech} adoption", "Managed scalable {tech} infrastructure for millions of users"]
    }
    technologies = ["Python", "Java", "React", "AWS", "Docker", "SQL"]
    
    data = []
    for _ in range(n_samples):
        level = np.random.choice(levels)
        base = np.random.choice(templates[level])
        tech = np.random.choice(technologies)
        text = base.format(tech=tech)
        
        # Add some noise words
        words = np.random.choice(["agile", "scrum", "git", "cloud", "optimization", "leadership"], size=2, replace=False)
        text += f". Experienced with {' and '.join(words)}."
        
        data.append({
            'resume_text': text,
            'experience_level': level
        })
        
    df = pd.DataFrame(data)
    df = df.sample(frac=1).reset_index(drop=True)
    df.to_csv('datasets/experience_level_dataset.csv', index=False)
    print("Created experience_level_dataset.csv")

if __name__ == '__main__':
    generate_resume_categories()
    generate_placement_readiness()
    generate_resume_ats_score()
    generate_experience_level()
    print("All datasets generated!")
