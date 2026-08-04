import requests
import json
import os

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
GEMINI_URL = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key={GEMINI_API_KEY}"

def generate_ollama_insights(prompt, timeout=30):
    payload = {
        "contents": [{
            "parts": [{"text": prompt}]
        }],
        "generationConfig": {
            "temperature": 0.5,
            "responseMimeType": "application/json"
        }
    }
    try:
        response = requests.post(GEMINI_URL, json=payload, timeout=timeout)
        if response.status_code == 200:
            data = response.json()
            try:
                return data['candidates'][0]['content']['parts'][0]['text']
            except (KeyError, IndexError):
                return '{"error": "Invalid response structure from Gemini", "reply": "AI model error."}'
        else:
            return f'{{"error": "API Error", "reply": "Error {response.status_code}"}}'
    except requests.exceptions.RequestException as e:
        return f'{{"error": "{str(e)}", "reply": "Connection error to Gemini."}}'

def get_resume_improvement_suggestions(resume_text, ats_score):
    prompt = (
        f"You are a resume expert. Resume text: {resume_text[:800]}. "
        f"Current ATS score: {ats_score}%. "
        f"Return ONLY a JSON object with key 'suggestions' containing an array of 3-5 specific improvement strings."
    )
    return generate_ollama_insights(prompt)

def get_interview_questions(skills, role):
    prompt = (
        f"You are an interviewer for a {role} position. Candidate skills: {skills}. "
        f"Return ONLY a JSON object with keys: "
        f"'hr_questions' (array of 3 HR/behavioral question strings) and "
        f"'technical_questions' (array of 3 technical question strings)."
    )
    return generate_ollama_insights(prompt)

def get_learning_roadmap(skills, target_role, gaps):
    prompt = (
        f"You are a career coach. Candidate skills: {skills}. "
        f"Target role: {target_role}. Skill gaps: {gaps}. "
        f"Return ONLY a JSON object with key 'roadmap' containing an array of 4 step strings."
    )
    return generate_ollama_insights(prompt)

def get_career_roadmap(skills, desired_role, github_stats=None):
    github_info = ""
    if github_stats:
        github_info = f"GitHub: {github_stats.get('repos_count', 0)} repos, {github_stats.get('total_stars', 0)} stars. "
    prompt = (
        f"You are a senior career advisor. Candidate skills: {', '.join(skills or [])}. "
        f"Desired role: {desired_role}. {github_info}"
        f"Return ONLY a JSON object with these keys: "
        f"'description' (2-sentence career summary string), "
        f"'experience_insights' (1-sentence insight string), "
        f"'improvements_needed' (array of 3 specific improvement strings), "
        f"'recommendations' (array of 3 actionable next step strings)."
    )
    return generate_ollama_insights(prompt)

def career_copilot_chat(question, context):
    prompt = (
        f"You are an expert career coach AI assistant. "
        f"Candidate context: {context}. "
        f"User question: {question}. "
        f"Give a helpful, specific, actionable answer. "
        f"Return ONLY a JSON object with key 'reply' containing your response as a string."
    )
    return generate_ollama_insights(prompt)

