from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    register_user, login_user, oauth_login, get_me, logout_user, change_password_api,
    CandidateViewSet, RecruiterViewSet,
    analyze_resume_api, search_candidates_api, analytics_trends_api, career_copilot_api,
    recruiter_dashboard_stats_api, generate_job_description_api, job_recommendations_api,
    candidate_onboarding_api, upload_resume_api, candidate_profile_api,
    get_analysis_api, github_analysis_api, career_intelligence_api,
    interview_prep_api, career_copilot_enhanced_api, refresh_ai_recommendations_api,
    interview_prep_api, career_copilot_enhanced_api, refresh_ai_recommendations_api,
    resume_analysis_api, github_analytics_full_api, run_migrations_api,
    candidate_ai_summary_api, recruiter_notifications_api, candidate_notifications_api
)

router = DefaultRouter()
router.register(r'candidates', CandidateViewSet, basename='candidate')
router.register(r'recruiters', RecruiterViewSet, basename='recruiter')

from .views import JobPostingViewSet, CandidateShortlistViewSet, CompanyViewSet, TeamInvitationViewSet, InterviewInvitationViewSet, JobOfferViewSet
router.register(r'jobs', JobPostingViewSet, basename='job')
router.register(r'shortlists', CandidateShortlistViewSet, basename='shortlist')
router.register(r'companies', CompanyViewSet, basename='company')
router.register(r'team-invitations', TeamInvitationViewSet, basename='team-invitation')
router.register(r'invitations', InterviewInvitationViewSet, basename='invitation')
router.register(r'offers', JobOfferViewSet, basename='offer')

urlpatterns = [
    # Auth endpoints
    path('auth/register/', register_user, name='register'),
    path('auth/login/', login_user, name='login'),
    path('auth/oauth/', oauth_login, name='oauth'),
    path('auth/me/', get_me, name='me'),
    path('auth/logout/', logout_user, name='logout'),
    path('auth/change-password/', change_password_api, name='change_password'),
    
    # AI & Analytics endpoints
    path('ai/analyze-resume/', analyze_resume_api, name='analyze_resume'),
    path('ai/search-candidates/', search_candidates_api, name='search_candidates'),
    path('ai/career-copilot/', career_copilot_api, name='career_copilot'),
    path('analytics/trends/', analytics_trends_api, name='analytics_trends'),
    path('analytics/landing-stats/', __import__('api.views', fromlist=['landing_page_stats_api']).landing_page_stats_api, name='landing_page_stats'),
    path('recruiter-dashboard-stats/', recruiter_dashboard_stats_api, name='recruiter-dashboard-stats'),
    path('recruiter/notifications/', recruiter_notifications_api, name='recruiter-notifications'),
    path('candidate/notifications/', candidate_notifications_api, name='candidate-notifications'),
    path('ai/generate-job/', generate_job_description_api, name='generate-job'),
    path('jobs/<int:job_id>/recommendations/', job_recommendations_api, name='job-recommendations'),
    path('run-migrations/', run_migrations_api, name='run-migrations'),
    
    
    # Onboarding & Profile
    path('candidates/profile/', candidate_profile_api, name='candidate_profile'),
    path('candidates/<int:pk>/resume-analysis/', resume_analysis_api, name='resume_analysis'),
    path('candidates/<int:pk>/github-analytics/', github_analytics_full_api, name='github_analytics_full'),
    path('candidates/<int:pk>/ai-summary/', candidate_ai_summary_api, name='candidate_ai_summary'),
    path('candidates/onboarding/', candidate_onboarding_api, name='candidate_onboarding'),
    path('candidates/upload-resume/', upload_resume_api, name='upload_resume'),
    path('candidates/analysis/', get_analysis_api, name='get_analysis'),
    path('candidates/github-analysis/', github_analysis_api, name='github_analysis'),
    path('candidates/career-intelligence/', career_intelligence_api, name='career_intelligence'),
    path('candidates/interview-prep/', interview_prep_api, name='interview_prep'),
    path('candidates/career-copilot-enhanced/', career_copilot_enhanced_api, name='career_copilot_enhanced'),
    path('candidates/refresh-recommendations/', refresh_ai_recommendations_api, name='refresh_ai_recommendations'),
    
    # Temporary dev endpoint
    path('dev/seed-db/', __import__('api.views', fromlist=['seed_db_api']).seed_db_api, name='seed_db_api'),
    
    # ViewSets
    path('', include(router.urls)),
]
