import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'reversehire.settings')
django.setup()

from django.contrib.auth import get_user_model
from api.models import Company, RecruiterProfile

User = get_user_model()

companies = [
    {"name": "Amazon", "industry": "E-Commerce & Cloud Computing"},
    {"name": "Google", "industry": "Internet Services & Technology"},
    {"name": "Microsoft", "industry": "Software & Hardware"},
    {"name": "Apple", "industry": "Consumer Electronics & Software"},
    {"name": "Meta", "industry": "Social Media & Metaverse"},
    {"name": "Netflix", "industry": "Entertainment & Streaming"},
    {"name": "Tesla", "industry": "Automotive & Clean Energy"},
    {"name": "IBM", "industry": "Information Technology"},
    {"name": "Oracle", "industry": "Enterprise Software"},
    {"name": "Adobe", "industry": "Multimedia & Creativity Software"},
]

address = "Bengaluru, Karnataka, India"

for i, comp_data in enumerate(companies):
    company_name = comp_data['name']
    
    # 1. Create or get Company
    company, _ = Company.objects.get_or_create(
        name=company_name,
        defaults={
            "description": f"A global leader in {comp_data['industry'].lower()}.",
            "industry": comp_data['industry'],
            "size": "10000+",
            "headquarters": address,
            "website": f"https://www.{company_name.lower()}.com",
            "is_verified": True
        }
    )
    # Ensure headquarters is an Indian address if it was created previously
    if company.headquarters != address:
        company.headquarters = address
        company.save()

    # 2. Create User
    email = f"recruiter@{company_name.lower()}.com"
    first_name = "Recruiter"
    last_name = company_name

    user, created = User.objects.get_or_create(
        email=email,
        defaults={
            "username": email,
            "first_name": first_name,
            "last_name": last_name,
            "role": "recruiter",
            "is_verified": True
        }
    )
    if created:
        user.set_password("Password@123")
        user.save()
    else:
        # Reset password to requested one if user already exists
        user.set_password("Password@123")
        user.save()

    # 3. Create Recruiter Profile
    RecruiterProfile.objects.get_or_create(
        user=user,
        defaults={
            "company": company,
            "company_role": "admin",
            "position": f"Head of Technical Recruiting, {company_name} India"
        }
    )

print("Successfully created 10 recruiter profiles with Indian addresses!")
