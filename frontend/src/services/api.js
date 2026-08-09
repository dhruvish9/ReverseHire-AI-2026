import axios from 'axios';

// Target Express API Gateway (port 5001) or directly Django (port 8000/api/v1)
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api/v1';
const DJANGO_DIRECT_URL = 'http://localhost:8000/api/v1';

const api = axios.create({
  baseURL: DJANGO_DIRECT_URL, // Use direct Django url by default for instant reliability during local dev
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

// Request interceptor to attach JWT access token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response && error.response.status === 401) {
      // Clear expired token
      if (localStorage.getItem('access_token')) {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user_role');
        window.dispatchEvent(new Event('auth-unauthorized'));
      }
    }
    return Promise.reject(error);
  }
);

// API Service Helper Functions
export const authService = {
  register: (data) => api.post('/auth/register/', data),
  login: (credentials) => api.post('/auth/login/', credentials),
  oauthLogin: (providerData) => api.post('/auth/oauth/', providerData),
  getMe: () => api.get('/auth/me/'),
  logout: () => api.post('/auth/logout/'),
  changePassword: (data) => api.post('/auth/change-password/', data),
  saveOnboardingStep: (data) => api.post('/candidates/onboarding/', data, { timeout: 60000 }),
};

export const aiService = {
  analyzeResume: (text, candidateId = null) => api.post('/ai/analyze-resume/', { text, candidate_id: candidateId }),
  searchCandidates: (query = '', discoverableOnly = true) => 
    api.get(`/ai/search-candidates/?q=${encodeURIComponent(query)}&discoverable_only=${discoverableOnly}`),
  careerCopilot: (question) => api.post('/ai/career-copilot/', { question }),
};

export const analyticsService = {
  getTrends: () => api.get('/analytics/trends/'),
};

export const profileService = {
  getCandidates: () => api.get('/candidates/'),
  getCandidateById: (id) => api.get(`/candidates/${id}/`),
  getAiSummary: (id) => api.get(`/candidates/${id}/ai-summary/`, { timeout: 60000 }),
  getRecruiters: () => api.get('/recruiters/'),
  getShortlists: () => api.get('/shortlists/'),
  addShortlist: (data) => api.post('/shortlists/', data),
  removeShortlist: (id) => api.delete(`/shortlists/${id}/`),
  getNotifications: () => api.get('/recruiter/notifications/'),
  getLandingStats: () => api.get('/analytics/landing-stats/'),
};

export const candidateService = {
  getProfile: () => api.get('/candidates/profile/'),
  updateProfile: (data) => api.put('/candidates/profile/', data),
  uploadProfilePicture: (file) => {
    const fd = new FormData();
    fd.append('profile_picture', file);
    return api.put('/candidates/profile/', fd, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  uploadResume: (file) => { 
    const fd = new FormData(); 
    fd.append('resume', file); 
    return api.post('/candidates/upload-resume/', fd, { 
      headers: { 'Content-Type': 'multipart/form-data' }, 
      timeout: 60000 
    }); 
  },
  getAnalysis: () => api.get('/candidates/analysis/'),
  getGithubAnalysis: () => api.get('/candidates/github-analysis/'),
  getCareerIntelligence: () => api.get('/candidates/career-intelligence/'),
  getInterviewPrep: (data) => api.post('/candidates/interview-prep/', data, { timeout: 120000 }),
  refreshAiRecommendations: () => api.post('/candidates/refresh-recommendations/'),
  getCandidateNotifications: () => api.get('/candidate/notifications/'),
};

export const copilotService = {
  chat: (question) => api.post('/candidates/career-copilot-enhanced/', { question }, { timeout: 120000 }),
};

export default api;
