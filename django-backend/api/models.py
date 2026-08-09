from django.db import models
from django.contrib.auth.models import AbstractUser
from django.conf import settings

class User(AbstractUser):
    ROLE_CHOICES = (
        ('candidate', 'Candidate'),
        ('recruiter', 'Recruiter'),
        ('admin', 'Admin'),
    )
    email = models.EmailField(unique=True)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='candidate')
    is_verified = models.BooleanField(default=True)
    
    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username']

    def __str__(self):
        return f"{self.email} ({self.role})"

class OAuthAccount(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='oauth_accounts')
    provider = models.CharField(max_length=50) # 'google', 'github'
    provider_account_id = models.CharField(max_length=255)
    avatar_url = models.URLField(max_length=500, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('provider', 'provider_account_id')

    def __str__(self):
        return f"{self.provider} - {self.user.email}"

class CandidateProfile(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='candidate_profile')
    # Basic Info
    title = models.CharField(max_length=200, default='AI Software Engineer', blank=True)
    bio = models.TextField(default='Passionate AI and scalable distributed systems architect.', blank=True)
    phone = models.CharField(max_length=20, blank=True)
    dob = models.DateField(null=True, blank=True)
    gender = models.CharField(max_length=50, blank=True)
    
    # Location
    country = models.CharField(max_length=100, blank=True)
    state = models.CharField(max_length=100, blank=True)
    city = models.CharField(max_length=100, blank=True)
    location = models.CharField(max_length=100, blank=True)

    def save(self, *args, **kwargs):
        parts = [p for p in [self.city, self.country] if p]
        if parts:
            self.location = ', '.join(parts)
        elif not self.location:
            self.location = 'San Francisco, CA (Remote)'
        super().save(*args, **kwargs)

    
    # Career Preferences
    desired_job_role = models.CharField(max_length=100, blank=True)
    preferred_domain = models.CharField(max_length=100, blank=True)
    experience_level = models.CharField(max_length=50, blank=True)
    employment_type = models.CharField(max_length=50, blank=True)
    work_model = models.CharField(max_length=50, blank=True)
    salary_expectation = models.CharField(max_length=100, default='₹140k - ₹185k', blank=True)
    notice_period = models.CharField(max_length=50, blank=True)
    open_to_work = models.BooleanField(default=True)
    
    # Onboarding State
    onboarding_completed = models.BooleanField(default=False)
    current_onboarding_step = models.IntegerField(default=1)
    resume_file = models.FileField(upload_to='resumes/', null=True, blank=True)
    profile_picture = models.ImageField(upload_to='profile_pictures/', null=True, blank=True)
    
    # AI Scores
    languages_spoken = models.JSONField(default=list, blank=True)
    ats_score = models.IntegerField(default=0)
    career_intelligence_score = models.IntegerField(default=0)
    skills = models.JSONField(default=list)
    resume_text = models.TextField(blank=True)
    resume_category = models.CharField(max_length=100, blank=True)
    placement_readiness = models.IntegerField(default=0)
    career_health_score = models.IntegerField(default=0)
    profile_views = models.IntegerField(default=0)
    interview_questions = models.JSONField(default=dict, blank=True)
    linkedin_url = models.URLField(max_length=500, blank=True)
    github_url = models.URLField(max_length=500, blank=True, default='https://github.com/reversehire-ai')
    portfolio_url = models.URLField(max_length=500, blank=True, default='https://reversehire.ai')
    github_stars = models.IntegerField(default=0)
    github_repos = models.IntegerField(default=0)
    github_languages = models.JSONField(default=list)
    ai_recommendations = models.JSONField(default=dict, blank=True)
    discoverable = models.BooleanField(default=True)
    match_score = models.IntegerField(default=0)
    updated_at = models.DateTimeField(auto_now=True)

    def save(self, *args, **kwargs):
        # Calculate a baseline match score for the candidate's profile based on their stats
        if self.ats_score > 0 or self.placement_readiness > 0 or getattr(self, 'career_intelligence_score', 0) > 0:
            scores = [s for s in (self.ats_score, self.placement_readiness, getattr(self, 'career_intelligence_score', 0)) if s > 0]
            if scores:
                avg_score = sum(scores) / len(scores)
                # Ensure the match score is a realistic percentage
                calculated_match = int(min(99, max(60, avg_score)))
                # Only update if it's currently 0 or we want it continuously refreshed
                self.match_score = calculated_match
        super().save(*args, **kwargs)

    def __str__(self):
        return f"Candidate: {self.user.email} - {self.title}"

class Company(models.Model):
    name = models.CharField(max_length=200)
    logo = models.ImageField(upload_to='company_logos/', blank=True, null=True)
    cover_banner = models.URLField(max_length=500, blank=True, null=True)
    description = models.TextField(blank=True)
    industry = models.CharField(max_length=100, blank=True)
    size = models.CharField(max_length=50, blank=True, default='11-50')
    founded_year = models.IntegerField(null=True, blank=True)
    website = models.URLField(max_length=500, blank=True)
    linkedin_page = models.URLField(max_length=500, blank=True)
    headquarters = models.CharField(max_length=200, blank=True)
    
    # Verifications
    email_verified = models.BooleanField(default=False)
    website_verified = models.BooleanField(default=False)
    gst_verified = models.BooleanField(default=False)
    gst_number = models.CharField(max_length=100, blank=True)
    is_verified = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name

class RecruiterProfile(models.Model):
    ROLE_CHOICES = (
        ('admin', 'Admin'),
        ('hr_manager', 'HR Manager'),
        ('hiring_manager', 'Hiring Manager'),
        ('recruiter', 'Recruiter')
    )
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='recruiter_profile')
    company = models.ForeignKey(Company, on_delete=models.CASCADE, related_name='recruiters', null=True, blank=True)
    company_role = models.CharField(max_length=50, choices=ROLE_CHOICES, default='admin')
    position = models.CharField(max_length=100, default='Head of Technical Recruiting')
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        company_name = self.company.name if self.company else "No Company"
        return f"Recruiter: {self.user.email} - {company_name}"

class TeamInvitation(models.Model):
    STATUS_CHOICES = (
        ('pending', 'Pending'),
        ('accepted', 'Accepted')
    )
    email = models.EmailField()
    company = models.ForeignKey(Company, on_delete=models.CASCADE, related_name='invitations')
    role = models.CharField(max_length=50, choices=RecruiterProfile.ROLE_CHOICES, default='recruiter')
    token = models.CharField(max_length=100, unique=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('email', 'company', 'status')

    def __str__(self):
        return f"Invite: {self.email} -> {self.company.name}"

class ResumeAnalysis(models.Model):
    candidate = models.ForeignKey(CandidateProfile, on_delete=models.CASCADE, related_name='analyses', null=True, blank=True)
    raw_text = models.TextField()
    ats_score = models.IntegerField(default=0)
    extracted_skills = models.JSONField(default=list)
    suggestions = models.JSONField(default=list)
    skill_gaps = models.JSONField(default=dict)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Analysis {self.id} (Score: {self.ats_score})"

class InterviewInvitation(models.Model):
    STATUS_CHOICES = (
        ('sent', 'Sent'),
        ('accepted', 'Accepted'),
        ('declined', 'Declined'),
    )
    recruiter = models.ForeignKey(RecruiterProfile, on_delete=models.CASCADE, related_name='invitations')
    candidate = models.ForeignKey(CandidateProfile, on_delete=models.CASCADE, related_name='invitations')
    job_posting = models.ForeignKey('JobPosting', on_delete=models.SET_NULL, null=True, blank=True, related_name='interview_invitations')
    message = models.TextField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='sent')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        company_name = self.recruiter.company.name if self.recruiter.company else "Unknown Company"
        return f"Invite: {company_name} -> {self.candidate.user.email}"

class CandidateEducation(models.Model):
    candidate = models.ForeignKey(CandidateProfile, on_delete=models.CASCADE, related_name='educations')
    college_name = models.CharField(max_length=255)
    university = models.CharField(max_length=255, blank=True)
    degree = models.CharField(max_length=100)
    branch = models.CharField(max_length=100)
    semester = models.CharField(max_length=50, blank=True)
    graduation_year = models.CharField(max_length=10)
    cgpa = models.CharField(max_length=10, blank=True)
    academic_achievements = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

class CandidateProject(models.Model):
    candidate = models.ForeignKey(CandidateProfile, on_delete=models.CASCADE, related_name='projects')
    project_name = models.CharField(max_length=255)
    description = models.TextField()
    tech_stack = models.JSONField(default=list)
    github_url = models.URLField(max_length=500, blank=True)
    live_demo_url = models.URLField(max_length=500, blank=True)
    duration = models.CharField(max_length=100, blank=True)
    team_size = models.CharField(max_length=50, blank=True)
    role = models.CharField(max_length=100, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

class CandidateCertification(models.Model):
    candidate = models.ForeignKey(CandidateProfile, on_delete=models.CASCADE, related_name='certifications')
    name = models.CharField(max_length=255)
    organization = models.CharField(max_length=255)
    date_issued = models.DateField(null=True, blank=True)
    credential_url = models.URLField(max_length=500, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

class JobPosting(models.Model):
    STATUS_CHOICES = (
        ('draft', 'Draft'),
        ('open', 'Open'),
        ('closed', 'Closed'),
        ('archived', 'Archived')
    )
    WORKPLACE_CHOICES = (
        ('remote', 'Remote'),
        ('hybrid', 'Hybrid'),
        ('onsite', 'Onsite')
    )
    EXPERIENCE_CHOICES = (
        ('entry', 'Entry Level'),
        ('mid', 'Mid-Level'),
        ('senior', 'Senior'),
        ('lead', 'Lead/Manager')
    )
    recruiter = models.ForeignKey(RecruiterProfile, on_delete=models.CASCADE, related_name='job_postings')
    title = models.CharField(max_length=255)
    description = models.TextField()
    responsibilities = models.TextField(blank=True)
    requirements = models.TextField(blank=True)
    preferred_qualifications = models.TextField(blank=True)
    skills = models.JSONField(default=list, blank=True)
    
    location = models.CharField(max_length=100, blank=True)
    workplace_type = models.CharField(max_length=20, choices=WORKPLACE_CHOICES, default='remote')
    experience_level = models.CharField(max_length=20, choices=EXPERIENCE_CHOICES, default='mid')
    salary_range = models.CharField(max_length=100, blank=True)
    
    deadline = models.DateField(null=True, blank=True)
    applications_count = models.IntegerField(default=0)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='draft')
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.title} - {self.recruiter.company.name if self.recruiter.company else 'Recruiter'}"

class CandidateShortlist(models.Model):
    STAGE_CHOICES = (
        ('shortlisted', 'Shortlisted'),
        ('assessment', 'Assessment'),
        ('interview', 'Interview'),
        ('offer', 'Offer'),
        ('hired', 'Hired'),
        ('rejected', 'Rejected')
    )
    recruiter = models.ForeignKey(RecruiterProfile, on_delete=models.CASCADE, related_name='shortlists')
    candidate = models.ForeignKey(CandidateProfile, on_delete=models.CASCADE, related_name='shortlisted_by')
    job_posting = models.ForeignKey(JobPosting, on_delete=models.SET_NULL, null=True, blank=True, related_name='shortlisted_candidates')
    stage = models.CharField(max_length=20, choices=STAGE_CHOICES, default='shortlisted')
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('recruiter', 'candidate', 'job_posting')

    def __str__(self):
        return f"{self.candidate.user.email} -> {self.stage}"

class JobOffer(models.Model):
    STATUS_CHOICES = (
        ('pending', 'Pending'),
        ('accepted', 'Accepted'),
        ('declined', 'Declined')
    )
    recruiter = models.ForeignKey(RecruiterProfile, on_delete=models.CASCADE, related_name='sent_offers')
    candidate = models.ForeignKey(CandidateProfile, on_delete=models.CASCADE, related_name='received_offers')
    job_posting = models.ForeignKey(JobPosting, on_delete=models.SET_NULL, null=True, blank=True, related_name='offers')
    offer_letter_text = models.TextField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Offer: {self.candidate.user.email} for {self.job_posting.title if self.job_posting else 'General Role'} ({self.status})"

from django.db.models.signals import post_save
from django.dispatch import receiver

@receiver(post_save, sender=CandidateShortlist)
def update_job_applications_count_on_shortlist(sender, instance, created, **kwargs):
    if created and instance.job_posting:
        instance.job_posting.applications_count = CandidateShortlist.objects.filter(job_posting=instance.job_posting).count()
        instance.job_posting.save(update_fields=['applications_count'])

@receiver(post_save, sender=InterviewInvitation)
def update_job_applications_count_on_invite(sender, instance, created, **kwargs):
    if created and instance.job_posting:
        # Just ensure the count is up to date based on shortlists (or we could +1 here if it's independent)
        # Assuming shortlist is the primary source of 'applications_count'
        instance.job_posting.applications_count = CandidateShortlist.objects.filter(job_posting=instance.job_posting).count()
        instance.job_posting.save(update_fields=['applications_count'])
