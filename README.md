# ReverseHire AI

**ReverseHire AI** is an innovative, AI-powered reverse-hiring platform that flips the traditional recruiting model. Instead of candidates applying to hundreds of jobs, pre-vetted candidates create comprehensive AI profiles and top companies apply to *them* with direct job offers and interview invitations.

## 🌟 Key Features

### For Candidates
*   **AI Resume Analyzer**: Upload your resume to receive instant feedback, ATS scoring, and optimization recommendations.
*   **Career Intelligence Dashboard**: Track your placement readiness, career health score, and skill gaps in real-time.
*   **AI Career Roadmap**: Get step-by-step, actionable AI recommendations to upskill and improve your market value.
*   **Direct Offers & Invitations**: Receive and manage direct interview invitations and official job offers from recruiters.
*   **Digital Offer Management**: Preview beautifully formatted digital offer letters and accept/decline them directly on the platform.

### For Recruiters
*   **AI Candidate Search**: Semantically search through thousands of candidate profiles using natural language AI.
*   **Intelligent Matchmaking**: View AI-generated match scores and detailed reasoning for why a candidate fits your job requirements.
*   **Pipeline Management**: Draft, send, and track interview invitations and job offers effortlessly.
*   **Company Workspaces**: Customize your company profile, benefits, and branding.

## 🚀 Tech Stack

*   **Frontend**: React, Vite, Tailwind CSS, Recharts, Framer Motion, Lucide Icons
*   **Backend**: Django / Python (with Django REST Framework)
*   **AI Engine**: Custom ML scoring, Resume Parsing, and Semantic Matching algorithms
*   **Database**: SQLite / PostgreSQL

## 🛠️ Getting Started

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) and [Python 3.x](https://www.python.org/) installed.

### 1. Frontend Setup
```bash
# Navigate to the frontend directory
cd frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```
The frontend will be available at `http://localhost:5173`.

### 2. Backend Setup (Django)
```bash
# Navigate to the django-backend directory
cd django-backend

# Create a virtual environment (optional but recommended)
python -m venv venv
source venv/bin/activate  # On Windows use: venv\Scripts\activate

# Install requirements
pip install -r requirements.txt

# Apply database migrations
python manage.py migrate

# Seed the database with mock candidates and recruiters (Optional)
python manage.py seed_data

# Start the development server
python manage.py runserver
```
The backend API will be available at `http://localhost:8000`.

## 🤝 Contributing
Contributions, issues, and feature requests are welcome! Feel free to check the issues page.
