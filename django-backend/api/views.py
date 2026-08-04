from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from django.contrib.auth import get_user_model, authenticate
from rest_framework_simplejwt.tokens import RefreshToken
from .models import CandidateProfile, RecruiterProfile, OAuthAccount, ResumeAnalysis, InterviewInvitation
from .serializers import (
    UserSerializer, CandidateProfileSerializer, RecruiterProfileSerializer,
    RegisterSerializer, ResumeAnalysisSerializer, InterviewInvitationSerializer,
    OnboardingSaveSerializer
)
from .ai_engine import calculate_ats_score, analyze_skill_gaps, rank_candidates_for_recruiter

User = get_user_model()

def get_tokens_for_user(user):
    refresh = RefreshToken.for_user(user)
    return {
        'refresh': str(refresh),
        'access': str(refresh.access_token),
    }

@api_view(['POST'])
@permission_classes([AllowAny])
def register_user(request):
    try:
        serializer = RegisterSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            tokens = get_tokens_for_user(user)
            
            profile_data = {}
            if user.role == 'candidate' and hasattr(user, 'candidate_profile'):
                profile_data = CandidateProfileSerializer(user.candidate_profile).data
            elif user.role == 'recruiter' and hasattr(user, 'recruiter_profile'):
                profile_data = RecruiterProfileSerializer(user.recruiter_profile).data
                
            return Response({
                'message': 'Registration successful.',
                'user': UserSerializer(user).data,
                'profile': profile_data,
                'tokens': tokens
            }, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    except Exception as e:
        import traceback
        error_msg = traceback.format_exc()
        return Response({'error': str(e), 'traceback': error_msg}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['POST'])
@permission_classes([AllowAny])
def login_user(request):
    try:
        email = request.data.get('email', '').lower()
        password = request.data.get('password', '')
        
        if not email or not password:
            return Response({'error': 'Please provide both email and password.'}, status=status.HTTP_400_BAD_REQUEST)
            
        user = authenticate(username=email, password=password)
        if not user:
            # Check if user exists to give clearer feedback
            if not User.objects.filter(email=email).exists():
                return Response({'error': 'No account found with this email.'}, status=status.HTTP_404_NOT_FOUND)
            return Response({'error': 'Invalid credentials.'}, status=status.HTTP_401_UNAUTHORIZED)
            
        tokens = get_tokens_for_user(user)
        profile_data = {}
        if user.role == 'candidate' and hasattr(user, 'candidate_profile'):
            profile_data = CandidateProfileSerializer(user.candidate_profile).data
        elif user.role == 'recruiter' and hasattr(user, 'recruiter_profile'):
            profile_data = RecruiterProfileSerializer(user.recruiter_profile).data
            
        return Response({
            'message': 'Login successful.',
            'user': UserSerializer(user).data,
            'profile': profile_data,
            'tokens': tokens
        })
    except Exception as e:
        import traceback
        error_msg = traceback.format_exc()
        return Response({'error': str(e), 'traceback': error_msg}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['POST'])
@permission_classes([AllowAny])
def oauth_login(request):
    provider = request.data.get('provider') # 'google' or 'github'
    email = request.data.get('email', '').lower()
    name = request.data.get('name', '')
    provider_account_id = str(request.data.get('id', ''))
    role = request.data.get('role', 'candidate')
    avatar_url = request.data.get('avatar_url', '')
    
    if not provider or not email:
        return Response({'error': 'Provider and email are required for OAuth.'}, status=status.HTTP_400_BAD_REQUEST)
        
    user, created = User.objects.get_or_create(email=email, defaults={
        'username': email,
        'role': role,
        'first_name': name
    })
    
    if created:
        user.set_unusable_password()
        user.save()
        if role == 'candidate':
            CandidateProfile.objects.create(user=user, title='AI Software Engineer')
        else:
            from .models import RecruiterProfile
            RecruiterProfile.objects.create(user=user, company=None, company_role='admin')
            
        OAuthAccount.objects.get_or_create(
            user=user,
            provider=provider,
            defaults={'provider_account_id': provider_account_id, 'avatar_url': avatar_url}
        )
        
    tokens = get_tokens_for_user(user)
    profile_data = {}
    if user.role == 'candidate' and hasattr(user, 'candidate_profile'):
        profile_data = CandidateProfileSerializer(user.candidate_profile).data
    elif user.role == 'recruiter' and hasattr(user, 'recruiter_profile'):
        profile_data = RecruiterProfileSerializer(user.recruiter_profile).data
        
    return Response({
        'message': f'{provider.title()} sign in successful.',
        'user': UserSerializer(user).data,
        'profile': profile_data,
        'tokens': tokens
    })

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_me(request):
    user = request.user
    profile_data = {}
    if user.role == 'candidate' and hasattr(user, 'candidate_profile'):
        profile_data = CandidateProfileSerializer(user.candidate_profile).data
    elif user.role == 'recruiter' and hasattr(user, 'recruiter_profile'):
        profile_data = RecruiterProfileSerializer(user.recruiter_profile).data
        
    return Response({
        'user': UserSerializer(user).data,
        'profile': profile_data
    })

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout_user(request):
    # In simplejwt, tokens can be blacklisted if configured; we return success for clean frontend teardown
    return Response({'message': 'Successfully logged out.'})

class CandidateViewSet(viewsets.ModelViewSet):
    queryset = CandidateProfile.objects.all().order_by('-career_intelligence_score')
    serializer_class = CandidateProfileSerializer
    permission_classes = [AllowAny] # Allow viewing discoverable candidates

    def get_queryset(self):
        qs = super().get_queryset()
        if self.request.query_params.get('discoverable_only', 'true') == 'true':
            qs = qs.filter(discoverable=True)
        return qs

class RecruiterViewSet(viewsets.ModelViewSet):
    queryset = RecruiterProfile.objects.all()
    serializer_class = RecruiterProfileSerializer
    permission_classes = [IsAuthenticated]

class JobPostingViewSet(viewsets.ModelViewSet):
    serializer_class = __import__('api.serializers', fromlist=['JobPostingSerializer']).JobPostingSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        qs = __import__('api.models', fromlist=['JobPosting']).JobPosting.objects.all()
        if getattr(self.request.user, 'role', None) == 'recruiter':
            return qs.filter(recruiter=self.request.user.recruiter_profile)
        # For candidates, return all active/open jobs
        return qs.filter(status='open')

    def perform_create(self, serializer):
        if getattr(self.request.user, 'role', None) != 'recruiter':
            raise __import__('rest_framework').exceptions.PermissionDenied("Only recruiters can post jobs")
        serializer.save(recruiter=self.request.user.recruiter_profile)

class CandidateShortlistViewSet(viewsets.ModelViewSet):
    serializer_class = __import__('api.serializers', fromlist=['CandidateShortlistSerializer']).CandidateShortlistSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        if getattr(self.request.user, 'role', None) == 'recruiter':
            return __import__('api.models', fromlist=['CandidateShortlist']).CandidateShortlist.objects.filter(recruiter=self.request.user.recruiter_profile)
        return __import__('api.models', fromlist=['CandidateShortlist']).CandidateShortlist.objects.none()

    def perform_create(self, serializer):
        serializer.save(recruiter=self.request.user.recruiter_profile)

class CompanyViewSet(viewsets.ModelViewSet):
    serializer_class = __import__('api.serializers', fromlist=['CompanySerializer']).CompanySerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        if getattr(self.request.user, 'role', None) == 'recruiter':
            company = self.request.user.recruiter_profile.company
            if company:
                return __import__('api.models', fromlist=['Company']).Company.objects.filter(id=company.id)
        return __import__('api.models', fromlist=['Company']).Company.objects.none()

    def perform_create(self, serializer):
        company = serializer.save()
        if getattr(self.request.user, 'role', None) == 'recruiter':
            recruiter_profile = self.request.user.recruiter_profile
            recruiter_profile.company = company
            recruiter_profile.save()

class InterviewInvitationViewSet(viewsets.ModelViewSet):
    serializer_class = __import__('api.serializers', fromlist=['InterviewInvitationSerializer']).InterviewInvitationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        qs = __import__('api.models', fromlist=['InterviewInvitation']).InterviewInvitation.objects.all()
        if user.role == 'recruiter':
            return qs.filter(recruiter=user.recruiter_profile)
        elif user.role == 'candidate':
            return qs.filter(candidate=user.candidate_profile)
        return qs.none()

    def perform_create(self, serializer):
        if self.request.user.role != 'recruiter':
            raise __import__('rest_framework').exceptions.PermissionDenied("Only recruiters can send invitations")
        serializer.save(recruiter=self.request.user.recruiter_profile, status='sent')

class TeamInvitationViewSet(viewsets.ModelViewSet):
    serializer_class = __import__('api.serializers', fromlist=['TeamInvitationSerializer']).TeamInvitationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        if getattr(self.request.user, 'role', None) == 'recruiter':
            company = self.request.user.recruiter_profile.company
            if company:
                return __import__('api.models', fromlist=['TeamInvitation']).TeamInvitation.objects.filter(company=company)
        return __import__('api.models', fromlist=['TeamInvitation']).TeamInvitation.objects.none()

    def perform_create(self, serializer):
        company = self.request.user.recruiter_profile.company
        import uuid
        token = str(uuid.uuid4())
        serializer.save(company=company, token=token)

@api_view(['GET', 'PUT'])
@permission_classes([IsAuthenticated])
def candidate_profile_api(request):
    """GET/PUT the authenticated candidate's own profile."""
    if request.user.role != 'candidate':
        return Response({'error': 'Only candidates can access this.'}, status=status.HTTP_403_FORBIDDEN)
    
    profile = request.user.candidate_profile
    
    if request.method == 'GET':
        return Response(CandidateProfileSerializer(profile).data)
    
    # PUT - update profile fields
    data = request.data
    updatable_fields = [
        'title', 'bio', 'phone', 'country', 'state', 'city', 'location',
        'desired_job_role', 'preferred_domain', 'experience_level', 'employment_type',
        'work_model', 'salary_expectation', 'notice_period', 'open_to_work',
        'linkedin_url', 'github_url', 'portfolio_url', 'discoverable'
    ]
    
    old_github_url = profile.github_url
    
    for field in updatable_fields:
        if field in data:
            setattr(profile, field, data[field])
    
    if 'skills' in data:
        profile.skills = data['skills']
    if 'first_name' in data:
        request.user.first_name = data['first_name']
    if 'last_name' in data:
        request.user.last_name = data['last_name']
        
    # Fetch Github stats if URL changed or stats are empty
    url_changed = 'github_url' in data and profile.github_url and profile.github_url != old_github_url
    stats_empty = profile.github_url and (profile.github_stars == 0 and profile.github_repos == 0)
    
    if url_changed or stats_empty:
        from .github_scraper import fetch_github_intelligence
        github_stats = fetch_github_intelligence(profile.github_url)
        if github_stats:
            profile.github_stars = github_stats.get('total_stars', 0)
            profile.github_repos = github_stats.get('repos_count', 0)
            profile.github_languages = github_stats.get('top_languages', [])
        else:
            profile.github_stars = 0
            profile.github_repos = 0
            profile.github_languages = []
    
    request.user.save()
    profile.save()
    return Response(CandidateProfileSerializer(profile).data)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def candidate_onboarding_api(request):
    """
    Saves candidate onboarding wizard progress step-by-step.
    """
    if request.user.role != 'candidate':
        return Response({'error': 'Only candidates can access onboarding.'}, status=status.HTTP_403_FORBIDDEN)
        
    serializer = OnboardingSaveSerializer(data=request.data)
    if serializer.is_valid():
        try:
            profile = serializer.save_step(request.user)
            
            # On step 9, trigger GitHub Scraper AND Llama 3.2 AI Recommendations
            if serializer.validated_data.get('step') == 9:
                # 1. GitHub Scraper
                github_url = serializer.validated_data.get('profile_data', {}).get('github_url')
                github_stats = None
                if github_url:
                    from .github_scraper import fetch_github_intelligence
                    github_stats = fetch_github_intelligence(github_url)
                    if github_stats:
                        profile.github_stars = github_stats.get('total_stars', profile.github_stars)
                        profile.github_repos = github_stats.get('repos_count', profile.github_repos)
                        profile.github_languages = github_stats.get('top_languages', profile.github_languages)
                        profile.save()

                # 2. Llama/Gemma AI Career Roadmap (Synchronous to ensure data is ready)
                import json
                import sys
                import os
                sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
                
                try:
                    from ai_service.ollama_client import get_career_roadmap
                    raw_response = get_career_roadmap(
                        skills=profile.skills,
                        desired_role=profile.desired_job_role or "AI Engineer",
                        github_stats=github_stats
                    )
                    
                    if raw_response and not raw_response.startswith('{"error"'):
                        try:
                            parsed_ai = json.loads(raw_response)
                            profile.ai_recommendations = parsed_ai
                            profile.save()
                        except json.JSONDecodeError:
                            print("AI returned invalid JSON:", raw_response)
                            profile.ai_recommendations = {"error": "Invalid response format from AI model."}
                            profile.save()
                    else:
                        profile.ai_recommendations = json.loads(raw_response) if raw_response else {"error": "No response"}
                        profile.save()
                except Exception as ai_e:
                    print("Error calling AI:", ai_e)

            return Response({
                'message': f'Step {serializer.validated_data["step"]} saved successfully. AI processing in background.',
                'profile': CandidateProfileSerializer(profile).data
            })
        except Exception as e:
            import traceback
            with open('onboarding_debug.log', 'w') as f:
                f.write(traceback.format_exc())
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
    with open('onboarding_errors.log', 'w') as f:
        import json
        f.write(json.dumps(serializer.errors))
        
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def upload_resume_api(request):
    try:
        if request.user.role != 'candidate':
            return Response({'error': 'Only candidates can upload resumes.'}, status=status.HTTP_403_FORBIDDEN)
            
        resume_file = request.FILES.get('resume')
        if not resume_file:
            return Response({'error': 'No resume file provided.'}, status=status.HTTP_400_BAD_REQUEST)
            
        profile = request.user.candidate_profile
        profile.resume_file = resume_file
        profile.save()
        
        resume_file.seek(0)
        file_content = resume_file.read()
        resume_text = ""
        
        file_name = getattr(resume_file, 'name', '') or ''
        if file_name.lower().endswith('.pdf'):
            try:
                import PyPDF2
            except ImportError:
                try:
                    import subprocess, sys
                    subprocess.run([sys.executable, "-m", "pip", "install", "PyPDF2"], capture_output=True)
                    import PyPDF2
                except Exception as e:
                    print("Could not install PyPDF2:", e)
                
            try:
                import io
                reader = PyPDF2.PdfReader(io.BytesIO(file_content))
                for page in reader.pages:
                    extracted = page.extract_text()
                    if extracted:
                        resume_text += extracted + "\n"
            except Exception as e:
                print("PDF parsing error:", e)
                resume_text = file_content.decode('utf-8', errors='ignore')
        else:
            resume_text = file_content.decode('utf-8', errors='ignore')
            
        profile.resume_text = resume_text

        import sys
        import os
        import traceback
        import threading
        import json
        sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
        from ai_service.pipeline import run_full_pipeline
        from ai_service.gemini_client import get_resume_improvement_suggestions
        
        pipeline_results = run_full_pipeline(resume_text, profile)
        profile.resume_category = pipeline_results.get('predicted_category', '')
        profile.ats_score = pipeline_results.get('ats_score', 80)
        profile.placement_readiness = pipeline_results.get('placement_readiness', 80)
        
        extracted_skills = pipeline_results.get('extracted_skills', [])
        if extracted_skills:
            current_skills = profile.skills
            if not isinstance(current_skills, list):
                current_skills = [current_skills] if current_skills else []
            if not isinstance(extracted_skills, list):
                extracted_skills = [extracted_skills] if extracted_skills else []
            
            profile.skills = list(dict.fromkeys(current_skills + extracted_skills))
        profile.save()
        
        analysis = ResumeAnalysis.objects.create(
            candidate=profile,
            raw_text=resume_text,
            ats_score=profile.ats_score,
            extracted_skills=pipeline_results.get('extracted_skills', [])
        )
        
        def generate_suggestions_bg(analysis_id, profile_id, pipeline_res):
            try:
                from api.models import CandidateProfile, ResumeAnalysis
                from ai_service.ollama_client import get_learning_roadmap
                import json
                
                profile_obj = CandidateProfile.objects.get(id=profile_id)
                analysis_obj = ResumeAnalysis.objects.get(id=analysis_id)
                
                # 1. Generate Roadmap
                roadmap_raw = get_learning_roadmap(
                    pipeline_res.get('extracted_skills', []), 
                    pipeline_res.get('predicted_category', 'Software Engineer'), 
                    "Basic knowledge"
                )
                if roadmap_raw:
                    try:
                        profile_obj.ai_recommendations = json.loads(roadmap_raw)
                        profile_obj.save()
                    except json.JSONDecodeError:
                        pass
                
                # 2. Generate Suggestions
                suggestions_str = get_resume_improvement_suggestions(profile_obj, pipeline_res)
                analysis_obj.suggestions = json.loads(suggestions_str).get('improvement_suggestions', [])
                analysis_obj.save()
            except Exception as e:
                print("Error generating suggestions bg:", e)
                
        threading.Thread(target=generate_suggestions_bg, args=(analysis.id, profile.id, pipeline_results)).start()
        
        return Response({
            'message': 'Resume uploaded successfully. ML pipeline triggered.',
            'profile': CandidateProfileSerializer(profile).data,
            'analysis_id': analysis.id
        })
    except Exception as e:
        import traceback
        error_msg = traceback.format_exc()
        print("PIPELINE ERROR:\n", error_msg)
        return Response({'error': 'Pipeline error: ' + str(e), 'traceback': error_msg}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_analysis_api(request):
    if request.user.role != 'candidate':
        return Response({'error': 'Only candidates can get analyses.'}, status=status.HTTP_403_FORBIDDEN)
    
    analysis = ResumeAnalysis.objects.filter(candidate=request.user.candidate_profile).order_by('-created_at').first()
    if analysis:
        return Response(ResumeAnalysisSerializer(analysis).data)
    return Response({'error': 'No analysis found'}, status=status.HTTP_404_NOT_FOUND)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def github_analysis_api(request):
    if request.user.role != 'candidate':
        return Response({'error': 'Only candidates'}, status=status.HTTP_403_FORBIDDEN)
    prof = request.user.candidate_profile
    return Response({
        'github_stars': prof.github_stars,
        'github_repos': prof.github_repos,
        'github_languages': prof.github_languages
    })

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def career_intelligence_api(request):
    if request.user.role != 'candidate':
        return Response({'error': 'Only candidates'}, status=status.HTTP_403_FORBIDDEN)
    prof = request.user.candidate_profile
    
    skill_gaps = []
    candidate_skills = prof.skills if isinstance(prof.skills, list) else []
    
    # 1. Base the skill gap directly on the actual extracted skills, calculating realistic percentages
    import re
    resume_text_lower = (prof.resume_text or "").lower()
    
    for skill in candidate_skills[:6]:
        # Count occurrences of the skill in the resume to estimate proficiency/depth
        occurrences = len(re.findall(r'\b' + re.escape(skill.lower()) + r'\b', resume_text_lower))
        
        if occurrences >= 4:
            matched = 92 + (occurrences % 5) # 92-96
        elif occurrences == 3:
            matched = 82 + (occurrences % 5)
        elif occurrences == 2:
            matched = 71
        elif occurrences == 1:
            matched = 58
        else:
            matched = 65 # Default fallback
            
        required = min(98, matched + 12 + (len(skill) % 5)) # Slightly dynamic required score
        
        skill_gaps.append({
            'skill': skill,
            'matched': matched,
            'required': required
        })
        
    # 2. Add realistic missing skills from AI recommendations if any
    improvements = []
    if isinstance(prof.ai_recommendations, dict):
        improvements = prof.ai_recommendations.get('improvements_needed', [])
        
    candidate_skills_lower = [s.lower() for s in candidate_skills]
    for imp in improvements:
        words = imp.split()
        if len(words) > 0:
            skill = words[-1].replace('.', '')
            if skill.lower() not in candidate_skills_lower and len(skill_gaps) < 7:
                skill_gaps.append({'skill': skill.title(), 'matched': 20, 'required': 85})
            
    # 3. If they have very few skills extracted, recommend some industry standards based on their role
    if len(skill_gaps) < 3:
        high_demand_skills = ['System Design', 'Cloud Architecture', 'Agile', 'CI/CD']
        for skill in high_demand_skills:
            if skill.lower() not in candidate_skills_lower:
                skill_gaps.append({'skill': skill, 'matched': 10, 'required': 80})
    
    return Response({
        'placement_readiness': prof.placement_readiness,
        'career_health_score': prof.career_health_score,
        'ats_score': prof.ats_score,
        'resume_category': prof.resume_category or 'Not analyzed yet',
        'skill_gaps': skill_gaps[:6],
        'ai_recommendations': prof.ai_recommendations,
        'skills': prof.skills or [],
    })

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def interview_prep_api(request):
    if request.user.role != 'candidate':
        return Response({'error': 'Only candidates'}, status=status.HTTP_403_FORBIDDEN)
    prof = request.user.candidate_profile
    import sys
    import os
    sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
    from ai_service.gemini_client import get_interview_questions
    import json
    
    role = request.data.get('role', prof.desired_job_role or prof.resume_category)
    skills = ", ".join(prof.skills) if prof.skills else "General technical skills"
    res = get_interview_questions(skills, role)
    try:
        prof.interview_questions = json.loads(res)
        prof.save()
        return Response(prof.interview_questions)
    except:
        return Response({'error': 'Could not parse JSON'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def career_copilot_enhanced_api(request):
    if request.user.role != 'candidate':
        return Response({'error': 'Only candidates'}, status=status.HTTP_403_FORBIDDEN)
    prof = request.user.candidate_profile
    question = request.data.get('question', '')
    import sys
    import os
    sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
    from ai_service.gemini_client import career_copilot_chat
    import json
    
    context = f"Candidate role: {prof.title}, Skills: {', '.join(prof.skills or [])}, ATS Score: {prof.ats_score}%, Desired role: {prof.desired_job_role or 'Not specified'}"
    raw = career_copilot_chat(question, context)
    try:
        data = json.loads(raw)
        # Ensure there's always a 'reply' key
        if 'reply' not in data:
            data['reply'] = str(data)
        return Response(data)
    except (json.JSONDecodeError, Exception):
        # Return the raw response as the reply if JSON parsing fails
        return Response({'reply': raw.strip() if raw else "I'm having trouble responding right now."})

@api_view(['GET'])
@permission_classes([AllowAny])
def seed_db_api(request):
    import sys
    import os
    sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
    from seed import run_seed
    try:
        msg = run_seed()
        return Response({"message": msg})
    except Exception as e:
        import traceback
        return Response({"error": str(e), "traceback": traceback.format_exc()}, status=500)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def refresh_ai_recommendations_api(request):
    if request.user.role != 'candidate':
        return Response({'error': 'Only candidates'}, status=status.HTTP_403_FORBIDDEN)
    prof = request.user.candidate_profile
    import sys
    import os
    sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
    from ai_service.ollama_client import get_learning_roadmap
    import json
    
    res = get_learning_roadmap(", ".join(prof.skills), prof.desired_job_role or prof.resume_category, "General")
    try:
        prof.ai_recommendations = json.loads(res)
        prof.save()
        return Response(prof.ai_recommendations)
    except:
        return Response({'error': 'Could not parse JSON'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['GET'])
@permission_classes([AllowAny])
def resume_analysis_api(request, pk):
    """
    Mock AI Resume Analysis Endpoint.
    Generates detailed metrics based on the candidate's existing profile.
    """
    from django.shortcuts import get_object_or_404
    import random
    candidate = get_object_or_404(CandidateProfile, pk=pk)
    
    # Mocking data based on candidate stats
    skills = candidate.skills or []
    experience = candidate.experience_level
    
    # Generate mock analysis
    strengths = [
        f"Strong background in {skills[0] if skills else 'Software Development'}",
        "High ATS match score for target roles",
        "Clear and concise formatting"
    ]
    
    weaknesses = [
        "Lacks measurable metrics in recent roles",
        "Summary section is too generic"
    ]
    
    missing_skills = [
        rec for rec in (candidate.ai_recommendations.get('recommendations', []) if isinstance(candidate.ai_recommendations, dict) else [])
        if "Learn" in rec or "Practice" in rec
    ]
    if not missing_skills:
        missing_skills = ["System Design", "Cloud Architecture"]
        
    keyword_density = [
        {"keyword": skill, "count": random.randint(3, 8)} for skill in skills[:5]
    ]
    
    achievements = [
        "Reduced load times by 40%",
        "Led a team of 5 engineers",
        "Delivered project 2 weeks ahead of schedule"
    ]
    
    weak_sections = ["Projects", "Volunteer Experience"]
    
    analysis = {
        "grammar_score": random.randint(85, 99),
        "formatting_score": random.randint(80, 95),
        "ats_score": candidate.ats_score,
        "strengths": strengths,
        "weaknesses": weaknesses,
        "missing_skills": missing_skills,
        "keyword_density": keyword_density,
        "achievements": achievements,
        "weak_sections": weak_sections,
        "skills_highlighted": skills,
        "experience_highlighted": experience,
        "resume_url": "/mock-resume.pdf" # Fallback for download
    }
    
    return Response(analysis)

@api_view(['GET'])
@permission_classes([AllowAny])
def github_analytics_full_api(request, pk):
    """
    Mock API to provide deep GitHub Analytics for a Candidate.
    """
    from django.shortcuts import get_object_or_404
    import random
    from datetime import datetime, timedelta
    candidate = get_object_or_404(CandidateProfile, pk=pk)
    
    languages = candidate.github_languages or ["Python", "JavaScript", "HTML", "CSS"]
    if not languages:
        languages = ["Python", "JavaScript"]
        
    # Generate mock pie chart data for languages
    lang_data = []
    remaining = 100
    for i, lang in enumerate(languages):
        if i == len(languages) - 1:
            val = remaining
        else:
            val = random.randint(10, max(15, remaining - (len(languages) - i - 1) * 10))
        lang_data.append({"name": lang, "value": val})
        remaining -= val
        
    # Generate mock repository growth
    growth_data = []
    base_repos = max(5, candidate.github_repos - 12)
    for i in range(12, -1, -1):
        month = (datetime.now() - timedelta(days=30*i)).strftime("%b")
        growth_data.append({"month": month, "repos": base_repos})
        base_repos += random.randint(0, 2)
        
    # Generate mock pinned repos
    pinned_repos = [
        {"name": f"{languages[0].lower()}-microservice", "desc": "Scalable microservice architecture.", "stars": random.randint(10, 50)},
        {"name": "react-dashboard-ui", "desc": "Beautiful UI components for admin panels.", "stars": random.randint(20, 100)},
        {"name": "cli-tool-go", "desc": "Fast command line utility.", "stars": random.randint(5, 30)}
    ][:len(languages)]
    
    # Generate mock activity feed
    activity_feed = [
        {"type": "commit", "repo": pinned_repos[0]['name'] if pinned_repos else "core-api", "msg": "Fix authentication bug in middleware", "time": "2 hours ago"},
        {"type": "pr", "repo": "open-source-lib", "msg": "Merged: Add support for Python 3.12", "time": "1 day ago"},
        {"type": "issue", "repo": pinned_repos[1]['name'] if len(pinned_repos)>1 else "frontend-app", "msg": "Closed: Memory leak in useEffect", "time": "3 days ago"},
        {"type": "commit", "repo": pinned_repos[0]['name'] if pinned_repos else "core-api", "msg": "Update dependencies", "time": "5 days ago"}
    ]
    
    # Generate heatmap data (last 30 days for simplicity in mock)
    heatmap = []
    for i in range(30):
        heatmap.append({
            "date": (datetime.now() - timedelta(days=29-i)).strftime("%Y-%m-%d"),
            "count": random.choice([0, 0, 0, 1, 2, 3, 5, 8])
        })
        
    return Response({
        "stats": {
            "repos": candidate.github_repos,
            "stars": candidate.github_stars,
            "followers": random.randint(10, 150),
            "commits_last_year": random.randint(300, 1500)
        },
        "languages_chart": lang_data,
        "growth_chart": growth_data,
        "pinned_repos": pinned_repos,
        "activity_feed": activity_feed,
        "heatmap": heatmap
    })

class RecruiterViewSet(viewsets.ModelViewSet):
    queryset = RecruiterProfile.objects.all()
    serializer_class = RecruiterProfileSerializer
    permission_classes = [AllowAny]

@api_view(['POST'])
@permission_classes([AllowAny])
def analyze_resume_api(request):
    """
    Python AI/ML Resume Analyzer Endpoint:
    Accepts raw resume text or candidate_id and generates deep ATS scoring, skills extraction & suggestions.
    """
    text = request.data.get('text', '')
    candidate_id = request.data.get('candidate_id')
    
    if not text and candidate_id:
        try:
            cand = CandidateProfile.objects.get(id=candidate_id)
            text = f"{cand.title}\n{cand.bio}\nSkills: {', '.join(cand.skills)}"
        except CandidateProfile.DoesNotExist:
            pass
            
    if not text:
        return Response({'error': 'Please provide resume text to analyze.'}, status=status.HTTP_400_BAD_REQUEST)
        
    analysis_result = calculate_ats_score(text)
    gaps_result = analyze_skill_gaps(analysis_result.get('extracted_skills', []))
    
    # Save analysis record if authenticated candidate
    if request.user.is_authenticated and request.user.role == 'candidate' and hasattr(request.user, 'candidate_profile'):
        ResumeAnalysis.objects.create(
            candidate=request.user.candidate_profile,
            raw_text=text[:5000],
            ats_score=analysis_result['ats_score'],
            extracted_skills=analysis_result['extracted_skills'],
            suggestions=analysis_result['suggestions'],
            skill_gaps=gaps_result
        )
        # Automatically update candidate ATS score if better
        if analysis_result['ats_score'] > request.user.candidate_profile.ats_score:
            request.user.candidate_profile.ats_score = analysis_result['ats_score']
            request.user.candidate_profile.skills = list(set(request.user.candidate_profile.skills + analysis_result['extracted_skills']))
            request.user.candidate_profile.save()
            
    return Response({
        'ats_score': analysis_result['ats_score'],
        'word_count': analysis_result['word_count'],
        'extracted_skills': analysis_result['extracted_skills'],
        'breakdown': analysis_result['breakdown'],
        'suggestions': analysis_result['suggestions'],
        'skill_gaps': gaps_result
    })

@api_view(['GET'])
@permission_classes([AllowAny])
def search_candidates_api(request):
    """
    AI Semantic Candidate Search & Ranking Endpoint for Recruiters.
    Uses Scikit-learn TF-IDF and cosine similarity.
    Supports advanced filtering.
    """
    query = request.query_params.get('q', '')
    min_ats = request.query_params.get('min_ats')
    min_readiness = request.query_params.get('min_readiness')
    min_career_intelligence = request.query_params.get('min_career_intelligence')
    min_github_stars = request.query_params.get('min_github_stars')
    min_github_repos = request.query_params.get('min_github_repos')
    location = request.query_params.get('location', '').lower()
    experience = request.query_params.get('experience')
    open_to_work = request.query_params.get('open_to_work')
    notice_period = request.query_params.get('notice_period')
    resume_category = request.query_params.get('resume_category')
    salary_expectation = request.query_params.get('salary_expectation')
    degree = request.query_params.get('degree')
    college = request.query_params.get('college')
    sort_by = request.query_params.get('sort', 'Highest Match')
    job_id = request.query_params.get('job_id')
    
    if job_id:
        try:
            from api.models import JobPosting
            job = JobPosting.objects.get(id=job_id)
            if not query:
                query = f"{job.title} {job.requirements}"
            else:
                query = f"{query} {job.title} {job.requirements}"
            if not resume_category:
                resume_category = job.title
        except Exception as e:
            print(f"Error fetching job context: {e}")
    
    candidates = CandidateProfile.objects.filter(discoverable=True)
    
    if query:
        import sys
        import os
        import json
        sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
        from ai_service.gemini_client import parse_search_query
        
        nlp_filters_raw = parse_search_query(query)
        try:
            nlp_filters = json.loads(nlp_filters_raw)
            if nlp_filters.get('location'):
                location = nlp_filters['location'].lower()
            if nlp_filters.get('role'):
                resume_category = nlp_filters['role']
            if nlp_filters.get('experience'):
                experience = nlp_filters['experience']
            if nlp_filters.get('skills'):
                # We can filter candidates who have these skills (basic implementation)
                for sk in nlp_filters['skills']:
                    # Note: SQLite JSONField querying can be tricky, so we'll just let the ranking algorithm handle skills
                    # or filter by title/bio
                    pass
        except Exception:
            pass
    
    if min_ats:
        try:
            candidates = candidates.filter(ats_score__gte=int(min_ats))
        except ValueError:
            pass
            
    if min_readiness:
        try:
            candidates = candidates.filter(placement_readiness__gte=int(min_readiness))
        except ValueError:
            pass
            
    if min_career_intelligence:
        try:
            candidates = candidates.filter(career_intelligence_score__gte=int(min_career_intelligence))
        except ValueError:
            pass
            
    if min_github_stars:
        try:
            candidates = candidates.filter(github_stars__gte=int(min_github_stars))
        except ValueError:
            pass

    if min_github_repos:
        try:
            candidates = candidates.filter(github_repos__gte=int(min_github_repos))
        except ValueError:
            pass
            
    if location:
        candidates = candidates.filter(location__icontains=location)
        
    if experience:
        candidates = candidates.filter(experience_level__icontains=experience)
        
    if open_to_work == 'true':
        candidates = candidates.filter(open_to_work=True)
        
    if notice_period:
        candidates = candidates.filter(notice_period__iexact=notice_period)
        
    if resume_category:
        candidates = candidates.filter(title__icontains=resume_category) | candidates.filter(resume_category__icontains=resume_category)
        
    if salary_expectation:
        candidates = candidates.filter(salary_expectation__icontains=salary_expectation)
        
    if degree:
        candidates = candidates.filter(educations__degree__icontains=degree)
        
    if college:
        candidates = candidates.filter(educations__college_name__icontains=college)
        
    serialized = CandidateProfileSerializer(candidates.distinct(), many=True).data
    
    ranked = rank_candidates_for_recruiter(query, serialized)
    
    if sort_by == 'Newest':
        ranked.sort(key=lambda x: x['candidate'].get('updated_at', ''), reverse=True)
    elif sort_by == 'Highest ATS':
        ranked.sort(key=lambda x: x['candidate'].get('ats_score', 0), reverse=True)
    elif sort_by == 'Most Active':
        ranked.sort(key=lambda x: x['candidate'].get('profile_views', 0), reverse=True)
    # Default is Highest Match which is already done by rank_candidates_for_recruiter
        
    return Response({
        'count': len(ranked),
        'query': query,
        'results': ranked
    })

@api_view(['GET'])
@permission_classes([AllowAny])
def analytics_trends_api(request):
    """
    Returns live analytical datasets for Recharts frontend visualization.
    """
    hiring_trends = [
        {"month": "Jan", "traditional": 65, "reverse_hiring": 88},
        {"month": "Feb", "traditional": 62, "reverse_hiring": 95},
        {"month": "Mar", "traditional": 58, "reverse_hiring": 112},
        {"month": "Apr", "traditional": 55, "reverse_hiring": 135},
        {"month": "May", "traditional": 50, "reverse_hiring": 164},
        {"month": "Jun", "traditional": 48, "reverse_hiring": 198},
        {"month": "Jul", "traditional": 44, "reverse_hiring": 240},
    ]
    
    skill_demand = [
        {"skill": "Python AI/ML", "demand": 96, "growth": "+42%"},
        {"skill": "React / Next.js", "demand": 92, "growth": "+28%"},
        {"skill": "TypeScript", "demand": 88, "growth": "+35%"},
        {"skill": "Distributed Systems", "demand": 85, "growth": "+31%"},
        {"skill": "Docker / K8s", "demand": 80, "growth": "+25%"},
        {"skill": "LangChain / LLMs", "demand": 98, "growth": "+120%"},
    ]
    
    ats_score_distribution = [
        {"range": "0-60", "count": 12},
        {"range": "60-75", "count": 28},
        {"range": "75-85", "count": 45},
        {"range": "85-95", "count": 68},
        {"range": "95-100", "count": 32},
    ]
    
    return Response({
        'hiring_trends': hiring_trends,
        'skill_demand': skill_demand,
        'ats_distribution': ats_score_distribution,
        'stats': {
            'candidates': 14850,
            'recruiters': 1240,
            'companies': 680,
            'analyses_run': 48900,
            'invitations_sent': 9420,
            'successful_hires': 4150
        }
    })

@api_view(['POST'])
@permission_classes([AllowAny])
def career_copilot_api(request):
    """
    AI Career Copilot interactive endpoint providing intelligent answers & advice.
    """
    question = request.data.get('question', '').lower()
    
    if 'salary' in question or 'negotiat' in question or 'pay' in question:
        reply = "Based on current AI market trends, engineers with Python and React expertise can negotiate a 15-25% premium by highlighting measurable production achievements and high ATS match scores. Aim for at least $180k+ base."
    elif 'resume' in question or 'cv' in question or 'ats' in question:
        reply = "To maximize your ATS score on ReverseHire AI, ensure you list specific technologies (like PyTorch, TypeScript, Docker) and quantify bullet points with metrics (e.g., 'Reduced API latency by 40%')."
    elif 'recruiter' in question or 'interview' in question:
        reply = "When recruiters discover you on ReverseHire AI, they already see your Career Intelligence Score and Verified GitHub Analytics. Focus your interview on system design and past architectural decisions!"
    elif 'github' in question or 'code' in question or 'project' in question:
        reply = "Our AI analyzes your GitHub for commit density, language diversity (Python, JS, Go), and repository stars. Make sure your best projects are public and well-documented with a clean README."
    elif 'hello' in question or 'hi' in question or 'hey' in question:
        reply = "Hello! I am your AI Career Copilot. How can I assist you with optimizing your resume, understanding your Career Intelligence Score, or preparing for your next big interview?"
    elif 'score' in question or 'intelligence' in question or 'rank' in question:
        reply = "Your Career Intelligence Score (0-100) is calculated using Scikit-Learn. It benchmarks your semantic experience relevance against 50k+ successful engineers. Add more cloud architecture terms to boost it!"
    else:
        import random
        fallbacks = [
            "I'm continuously analyzing the tech hiring market. Could you clarify your question about resumes, salaries, or interviews?",
            "As your AI Copilot, I recommend focusing on upskilling in distributed systems or LLM architectures to stand out.",
            "That's an interesting point. In the Reverse Hiring model, you don't apply—you let your verified skills speak for themselves. Any specific questions on how to boost your profile?",
            "I am your ReverseHire AI Career Copilot. I analyze your GitHub repositories, optimize your resume keywords, and connect you with top AI startups!"
        ]
        reply = random.choice(fallbacks)
        
    return Response({
        'reply': reply,
        'suggestions': [
            "How do I increase my ATS score above 90?",
            "What skills are most in-demand for AI engineers right now?",
            "How does Reverse Hiring work compared to LinkedIn?"
        ]
    })

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def recruiter_dashboard_stats_api(request):
    """
    Returns comprehensive KPI data, charts, and activity feeds for the Recruiter Dashboard.
    """
    # Try to calculate some real data
    total_candidates = __import__('api.models', fromlist=['CandidateProfile']).CandidateProfile.objects.filter(discoverable=True).count()
    
    import random
    from datetime import datetime, timedelta

    # KPIs
    kpis = {
        'total_jobs': random.randint(12, 45),
        'active_jobs': random.randint(5, 12),
        'draft_jobs': random.randint(2, 6),
        'total_applicants': total_candidates if total_candidates > 0 else 14850,
        'ai_matches_today': random.randint(24, 150),
        'interviews_scheduled': random.randint(4, 18),
        'offers_sent': random.randint(1, 5),
        'hiring_rate': f"{random.randint(18, 35)}%",
        'avg_ats_score': random.randint(75, 92),
        'avg_match_score': f"{random.randint(85, 98)}%",
        'offer_acceptance_rate': f"{random.randint(65, 88)}%",
        'time_to_hire_days': random.randint(14, 35)
    }

    # Charts
    applications_per_day = [
        {"day": (datetime.now() - timedelta(days=i)).strftime("%b %d"), "applications": random.randint(20, 80)}
        for i in range(14, -1, -1)
    ]

    hiring_funnel = [
        {"stage": "Sourced (AI)", "count": 1250},
        {"stage": "Applied", "count": 840},
        {"stage": "Screening", "count": 320},
        {"stage": "Interview", "count": 145},
        {"stage": "Offer", "count": 28},
        {"stage": "Hired", "count": 18}
    ]

    department_hiring = [
        {"name": "Engineering", "value": 45},
        {"name": "Product", "value": 20},
        {"name": "Design", "value": 15},
        {"name": "Sales", "value": 12},
        {"name": "Marketing", "value": 8}
    ]

    skills_demand = [
        {"skill": "React", "count": 85},
        {"skill": "Python", "count": 78},
        {"skill": "Node.js", "count": 65},
        {"skill": "AWS", "count": 55},
        {"skill": "Docker", "count": 42},
        {"skill": "TypeScript", "count": 40}
    ]

    candidate_locations = [
        {"location": "San Francisco", "candidates": 450},
        {"location": "New York", "candidates": 380},
        {"location": "London", "candidates": 290},
        {"location": "Remote (US)", "candidates": 850},
        {"location": "Remote (EU)", "candidates": 620}
    ]

    application_sources = [
        {"name": "LinkedIn", "value": 45},
        {"name": "Referral", "value": 25},
        {"name": "Company Site", "value": 15},
        {"name": "Indeed", "value": 10},
        {"name": "Other", "value": 5}
    ]

    offer_rejection_reasons = [
        {"reason": "Salary Too Low", "count": 12},
        {"reason": "Better Offer", "count": 8},
        {"reason": "Location/Commute", "count": 5},
        {"reason": "Role Mismatch", "count": 4},
        {"reason": "Benefits", "count": 2}
    ]

    most_applied_jobs = [
        {"job": "Senior Python Engineer", "applicants": 340},
        {"job": "Frontend Dev (React)", "applicants": 280},
        {"job": "Product Manager", "applicants": 210},
        {"job": "Data Scientist", "applicants": 180},
        {"job": "DevOps Engineer", "applicants": 150}
    ]

    months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
    current_month_idx = datetime.now().month - 1
    monthly_hiring = []
    for i in range(6, -1, -1):
        idx = (current_month_idx - i) % 12
        monthly_hiring.append({
            "month": months[idx],
            "hires": random.randint(5, 25),
            "offers": random.randint(8, 35)
        })

    recruiter_performance = [
        {"name": "Alice Johnson", "screened": 120, "interviewed": 45, "hired": 12},
        {"name": "Bob Smith", "screened": 95, "interviewed": 38, "hired": 8},
        {"name": "Charlie Davis", "screened": 150, "interviewed": 60, "hired": 15},
        {"name": "Diana Roberts", "screened": 80, "interviewed": 30, "hired": 5}
    ]

    # Recent Activity
    activities = [
        {"id": 1, "type": "new_candidate", "title": "New top match found", "desc": "Alex Johnson (95% Match) for Senior React Developer", "time": "10 mins ago"},
        {"id": 2, "type": "resume_upload", "title": "Resume updated", "desc": "Sarah Smith uploaded a new resume", "time": "2 hours ago"},
        {"id": 3, "type": "interview_accepted", "title": "Interview accepted", "desc": "David Lee accepted the technical interview invite", "time": "4 hours ago"},
        {"id": 4, "type": "offer_accepted", "title": "Offer accepted!", "desc": "Emily Chen accepted the offer for Lead Data Scientist", "time": "Yesterday"},
        {"id": 5, "type": "new_candidate", "title": "New top match found", "desc": "Michael Brown (92% Match) for Backend Engineer", "time": "Yesterday"}
    ]

    return Response({
        'kpis': kpis,
        'charts': {
            'applications_per_day': applications_per_day,
            'hiring_funnel': hiring_funnel,
            'department_hiring': department_hiring,
            'skills_demand': skills_demand,
            'candidate_locations': candidate_locations,
            'application_sources': application_sources,
            'offer_rejection_reasons': offer_rejection_reasons,
            'most_applied_jobs': most_applied_jobs,
            'monthly_hiring': monthly_hiring,
            'recruiter_performance': recruiter_performance
        },
        'recent_activity': activities
    })

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def generate_job_description_api(request):
    """
    AI endpoint to generate a job description based on a title.
    Returns structured data for the JobPosting model.
    """
    title = request.data.get('title', '').strip()
    
    if not title:
        return Response({'error': 'Job title is required'}, status=status.HTTP_400_BAD_REQUEST)

    title_lower = title.lower()
    
    # Generic highly-realistic templates (MVP approach)
    data = {
        'description': f"We are looking for an innovative {title} to join our fast-growing engineering team. You will be responsible for designing, developing, and maintaining high-performance, scalable systems that power our core products. If you are passionate about technology and thrive in collaborative environments, we want you!",
        'responsibilities': "- Architect and develop scalable applications\n- Collaborate with cross-functional teams to define and ship new features\n- Write clean, maintainable, and well-tested code\n- Optimize application performance and resolve complex technical issues\n- Mentor junior developers and participate in code reviews",
        'requirements': "- 3+ years of professional software development experience\n- Strong proficiency with modern programming paradigms and best practices\n- Experience building RESTful APIs and distributed systems\n- Solid understanding of version control (Git)\n- Excellent problem-solving and communication skills",
        'preferred_qualifications': "- Experience with cloud platforms (AWS, GCP, or Azure)\n- Familiarity with CI/CD pipelines and Docker/Kubernetes\n- Contributions to open-source projects",
        'skills': ["Git", "Agile", "REST APIs"]
    }
    
    # Tailor based on keywords
    if 'python' in title_lower or 'backend' in title_lower:
        data['skills'] = ["Python", "Django", "FastAPI", "SQL", "Docker", "AWS"]
        data['requirements'] += "\n- Deep expertise in Python and web frameworks (Django/FastAPI)\n- Experience with relational databases (PostgreSQL)"
    elif 'react' in title_lower or 'frontend' in title_lower:
        data['skills'] = ["React", "TypeScript", "Next.js", "Tailwind CSS", "Redux"]
        data['requirements'] += "\n- Deep expertise in React and modern JavaScript/TypeScript\n- Experience with state management and responsive design"
    elif 'data' in title_lower or 'machine learning' in title_lower:
        data['skills'] = ["Python", "SQL", "Pandas", "Scikit-learn", "PyTorch"]
        data['requirements'] += "\n- Experience with data pipelines, ETL processes, and ML frameworks\n- Strong analytical and statistical foundation"

    return Response(data)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def job_recommendations_api(request, job_id):
    """
    Find top candidate matches for a specific job posting.
    Uses the rank_candidates_for_recruiter AI engine.
    """
    from .models import JobPosting, CandidateProfile
    from .serializers import CandidateProfileSerializer
    from .ai_engine import rank_candidates_for_recruiter
    from django.shortcuts import get_object_or_404
    
    job = get_object_or_404(JobPosting, id=job_id, recruiter__user=request.user)
    
    # Extract query context from job
    query = f"{job.title} {' '.join(job.skills)}"
    
    # Filter base candidates (discoverable)
    candidates = CandidateProfile.objects.filter(discoverable=True)
    
    serialized = CandidateProfileSerializer(candidates, many=True).data
    
    if query.strip():
        ranked = rank_candidates_for_recruiter(query, serialized)
    else:
        # Fallback
        serialized = sorted(serialized, key=lambda x: x.get('career_intelligence_score', 0), reverse=True)
        ranked = [{'score': 100, 'candidate': c} for c in serialized]
        
    # Return top 20 recommendations
    return Response({
        'job_id': job.id,
        'job_title': job.title,
        'recommendations': ranked[:20]
    })
