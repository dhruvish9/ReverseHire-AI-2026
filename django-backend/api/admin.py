from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User, OAuthAccount, CandidateProfile, RecruiterProfile, ResumeAnalysis, InterviewInvitation

class CustomUserAdmin(UserAdmin):
    model = User
    fieldsets = UserAdmin.fieldsets + (
        ('Custom Fields', {'fields': ('role', 'is_verified')}),
    )
    list_display = ('email', 'username', 'first_name', 'last_name', 'role', 'is_staff')
    list_filter = ('role', 'is_verified', 'is_staff', 'is_superuser')
    search_fields = ('email', 'username', 'first_name', 'last_name')

admin.site.register(User, CustomUserAdmin)
admin.site.register(OAuthAccount)
admin.site.register(CandidateProfile)
admin.site.register(RecruiterProfile)
admin.site.register(ResumeAnalysis)
admin.site.register(InterviewInvitation)
