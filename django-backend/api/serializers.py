from rest_framework import serializers
from django.contrib.auth import get_user_model
from datetime import datetime
from django.db import transaction
from .models import (
    CandidateProfile, RecruiterProfile, OAuthAccount, ResumeAnalysis, InterviewInvitation,
    CandidateEducation, CandidateProject, CandidateCertification
)

User = get_user_model()

class UserSerializer(serializers.ModelSerializer):
    onboarding_completed = serializers.SerializerMethodField()
    current_onboarding_step = serializers.SerializerMethodField()
    
    class Meta:
        model = User
        fields = ('id', 'email', 'first_name', 'last_name', 'role', 'is_verified', 'date_joined', 'onboarding_completed', 'current_onboarding_step')
        read_only_fields = ('id', 'date_joined')

    def get_onboarding_completed(self, obj):
        if obj.role == 'candidate':
            if hasattr(obj, 'candidate_profile'):
                return obj.candidate_profile.onboarding_completed
            return False
        return True

    def get_current_onboarding_step(self, obj):
        if obj.role == 'candidate':
            if hasattr(obj, 'candidate_profile'):
                return obj.candidate_profile.current_onboarding_step
            return 1
        return 9

class CandidateEducationSerializer(serializers.ModelSerializer):
    class Meta:
        model = CandidateEducation
        exclude = ('candidate',)

class CandidateProjectSerializer(serializers.ModelSerializer):
    class Meta:
        model = CandidateProject
        exclude = ('candidate',)

class CandidateCertificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = CandidateCertification
        exclude = ('candidate',)

class CandidateProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    educations = CandidateEducationSerializer(many=True, read_only=True)
    projects = CandidateProjectSerializer(many=True, read_only=True)
    certifications = CandidateCertificationSerializer(many=True, read_only=True)
    # Expose these directly so frontend doesn't need to dig into nested user object
    first_name = serializers.SerializerMethodField()
    last_name = serializers.SerializerMethodField()
    email = serializers.SerializerMethodField()
    avatar_url = serializers.SerializerMethodField()
    
    class Meta:
        model = CandidateProfile
        fields = '__all__'

    def get_first_name(self, obj):
        return obj.user.first_name
    
    def get_last_name(self, obj):
        return obj.user.last_name
    
    def get_email(self, obj):
        return obj.user.email
    
    def get_avatar_url(self, obj):
        # Try to get avatar from OAuthAccount
        oauth = obj.user.oauth_accounts.first()
        if oauth:
            return oauth.avatar_url
        return None

class OnboardingSaveSerializer(serializers.Serializer):
    step = serializers.IntegerField(required=True)
    profile_data = serializers.DictField(required=False)
    skills = serializers.ListField(child=serializers.CharField(), required=False)
    educations = serializers.ListField(child=serializers.DictField(), required=False)
    projects = serializers.ListField(child=serializers.DictField(), required=False)
    certifications = serializers.ListField(child=serializers.DictField(), required=False)

    @transaction.atomic
    def save_step(self, user):
        step = self.validated_data.get('step')
        profile_data = self.validated_data.get('profile_data', {})
        skills = self.validated_data.get('skills', [])
        educations = self.validated_data.get('educations', [])
        projects = self.validated_data.get('projects', [])
        certifications = self.validated_data.get('certifications', [])
        
        profile, created = CandidateProfile.objects.get_or_create(user=user)
        
        # Update scalar fields on profile (skip 'skills' - handle separately below)

        for attr, value in profile_data.items():
            if attr == "skills":
                continue

            if hasattr(profile, attr):

                # Handle DOB safely
                if attr == "dob":
                    if value in ["", None]:
                        value = None
                    else:
                        try:
                            value = datetime.strptime(value, "%Y-%m-%d").date()
                        except ValueError:
                            value = None

                setattr(profile, attr, value)
        # Update user fields
        if 'first_name' in profile_data:
            user.first_name = profile_data['first_name']
        if 'last_name' in profile_data:
            user.last_name = profile_data['last_name']
        
        # Save skills from top-level skills array (takes precedence)
        if skills:
            profile.skills = skills
        elif 'skills' in profile_data and isinstance(profile_data['skills'], list):
            profile.skills = profile_data['skills']
            
        profile.current_onboarding_step = step
        if step == 9:
            profile.onboarding_completed = True
            
        user.save()
        profile.save()
        
        # Replace collections (simple overwrite for onboarding)
        if educations:
            profile.educations.all().delete()
            for ed in educations:
                ed.setdefault('college_name', '')
                ed.setdefault('degree', '')
                ed.setdefault('branch', '')
                ed.setdefault('graduation_year', '')
                CandidateEducation.objects.create(candidate=profile, **ed)
                
        if projects:
            profile.projects.all().delete()
            for pr in projects:
                pr.setdefault('project_name', '')
                pr.setdefault('description', '')
                CandidateProject.objects.create(candidate=profile, **pr)
                
        if certifications:
            profile.certifications.all().delete()
            for cert in certifications:
                cert.setdefault('name', '')
                cert.setdefault('organization', '')
                CandidateCertification.objects.create(candidate=profile, **cert)
                
        return profile

class CompanySerializer(serializers.ModelSerializer):
    class Meta:
        model = __import__('api.models', fromlist=['Company']).Company
        fields = '__all__'
        extra_kwargs = {
            'website': {'allow_blank': True, 'required': False, 'allow_null': True},
            'linkedin_page': {'allow_blank': True, 'required': False, 'allow_null': True},
            'cover_banner': {'allow_blank': True, 'required': False, 'allow_null': True},
        }

class TeamInvitationSerializer(serializers.ModelSerializer):
    class Meta:
        model = __import__('api.models', fromlist=['TeamInvitation']).TeamInvitation
        fields = '__all__'

class RecruiterProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    company_details = CompanySerializer(source='company', read_only=True)
    
    class Meta:
        model = RecruiterProfile
        fields = (
            'id', 'user', 'company', 'company_details', 'company_role',
            'position', 'updated_at'
        )

class RegisterSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, min_length=6)
    role = serializers.ChoiceField(choices=[('candidate', 'Candidate'), ('recruiter', 'Recruiter')])
    name = serializers.CharField(max_length=150, required=False, default='')
    company_name = serializers.CharField(max_length=200, required=False, default='Stripe AI')
    title = serializers.CharField(max_length=200, required=False, default='AI Software Engineer')

    def validate_email(self, value):
        if User.objects.filter(email=value.lower()).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return value.lower()

    @transaction.atomic
    def create(self, validated_data):
        email = validated_data['email']
        password = validated_data['password']
        role = validated_data['role']
        name = validated_data.get('name', email.split('@')[0])
        
        user = User.objects.create_user(
            username=email,
            email=email,
            password=password,
            role=role,
            first_name=name
        )
        
        if role == 'candidate':
            CandidateProfile.objects.create(
                user=user,
                title=validated_data.get('title', 'AI Software Engineer'),
                bio=f"Passionate software engineer specializing in scalable architecture and AI.",
                skills=['Python', 'React', 'TypeScript', 'Node.js', 'Tailwind CSS', 'Docker', 'Scikit-learn']
            )
        else:
            RecruiterProfile.objects.create(
                user=user,
                company=None,
                company_role='admin',
                position='Recruiter'
            )
            
        return user

class ResumeAnalysisSerializer(serializers.ModelSerializer):
    class Meta:
        model = ResumeAnalysis
        fields = ('id', 'candidate', 'raw_text', 'ats_score', 'extracted_skills', 'suggestions', 'skill_gaps', 'created_at')
        read_only_fields = ('id', 'created_at')

class InterviewInvitationSerializer(serializers.ModelSerializer):
    recruiter_details = RecruiterProfileSerializer(source='recruiter', read_only=True)
    candidate_details = CandidateProfileSerializer(source='candidate', read_only=True)
    
    class Meta:
        model = InterviewInvitation
        fields = ('id', 'recruiter', 'recruiter_details', 'candidate', 'candidate_details', 'message', 'status', 'created_at')
        read_only_fields = ('id', 'recruiter', 'created_at')

class JobPostingSerializer(serializers.ModelSerializer):
    class Meta:
        model = __import__('api.models', fromlist=['JobPosting']).JobPosting
        fields = '__all__'
        read_only_fields = ('id', 'recruiter', 'created_at', 'updated_at')

class CandidateShortlistSerializer(serializers.ModelSerializer):
    candidate_details = CandidateProfileSerializer(source='candidate', read_only=True)
    
    class Meta:
        model = __import__('api.models', fromlist=['CandidateShortlist']).CandidateShortlist
        fields = ('id', 'recruiter', 'candidate', 'candidate_details', 'status', 'notes', 'created_at')
        read_only_fields = ('id', 'recruiter', 'created_at')

class JobOfferSerializer(serializers.ModelSerializer):
    recruiter_details = RecruiterProfileSerializer(source='recruiter', read_only=True)
    candidate_details = CandidateProfileSerializer(source='candidate', read_only=True)
    job_details = JobPostingSerializer(source='job_posting', read_only=True)

    class Meta:
        model = __import__('api.models', fromlist=['JobOffer']).JobOffer
        fields = ('id', 'recruiter', 'recruiter_details', 'candidate', 'candidate_details', 'job_posting', 'job_details', 'offer_letter_text', 'status', 'created_at')
        read_only_fields = ('id', 'recruiter', 'created_at')
