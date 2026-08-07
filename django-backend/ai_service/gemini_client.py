import requests
import json
import os
from dotenv import load_dotenv

env_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), '.env')
load_dotenv(env_path)

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
GEMINI_URL = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key={GEMINI_API_KEY}"

def career_copilot_chat(question, context):
    prompt = (
        f"You are an expert career coach AI assistant. "
        f"Candidate context: {context}. "
        f"User question: {question}. "
        f"Give a helpful, specific, actionable answer. "
        f"Return your answer strictly as a raw JSON object, without any markdown formatting or backticks. "
        f"The JSON object must contain exactly one key: 'reply', and its value must be your response as a string."
    )
    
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
        response = requests.post(GEMINI_URL, json=payload, timeout=30)
        if response.status_code == 200:
            data = response.json()
            try:
                text = data['candidates'][0]['content']['parts'][0]['text']
                return text
            except (KeyError, IndexError):
                return '{"error": "Invalid response structure from Gemini", "reply": "AI model error, please try again."}'
        else:
            print("Gemini API Error:", response.text)
            err_msg = response.text.replace('"', "'").replace('\n', ' ')
            return f'{{"error": "Gemini API error", "reply": "AI Error ({response.status_code}): {err_msg}"}}'
    except requests.exceptions.RequestException as e:
        return f'{{"error": "{str(e)}", "reply": "Connection error to Gemini."}}'

def get_interview_questions(skills, role):
    prompt = (
        f"You are an expert technical interviewer for a {role} position. Candidate skills: {skills}. "
        f"Return ONLY a JSON object with keys: "
        f"'hr_questions' (array of 3 HR/behavioral question strings) and "
        f"'technical_questions' (array of 3 technical question strings)."
    )
    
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
        response = requests.post(GEMINI_URL, json=payload, timeout=30)
        if response.status_code == 200:
            data = response.json()
            try:
                text = data['candidates'][0]['content']['parts'][0]['text']
                return text
            except (KeyError, IndexError):
                return '{"error": "Invalid response", "hr_questions": [], "technical_questions": []}'
        else:
            return '{"error": "API error", "hr_questions": [], "technical_questions": []}'
    except requests.exceptions.RequestException:
        return '{"error": "Connection error", "hr_questions": [], "technical_questions": []}'

def get_resume_improvement_suggestions(profile, pipeline_results):
    resume_category = profile.resume_category
    ats_score = profile.ats_score
    placement_readiness = profile.placement_readiness
    skills = ", ".join(profile.skills) if profile.skills else "None"
    
    education = []
    for ed in profile.educations.all():
        education.append(f"{ed.degree} in {ed.branch} from {ed.college_name}")
    education_str = "; ".join(education) if education else "None"
    
    projects = []
    for pr in profile.projects.all():
        projects.append(f"{pr.project_name} ({', '.join(pr.tech_stack) if isinstance(pr.tech_stack, list) else pr.tech_stack})")
    projects_str = "; ".join(projects) if projects else "None"
    
    experience = profile.resume_text[:2000] if profile.resume_text else "None"
    
    certifications = []
    for cert in profile.certifications.all():
        certifications.append(cert.name)
    certifications_str = "; ".join(certifications) if certifications else "None"
    
    github_repos = profile.github_repos
    github_stars = profile.github_stars
    github_languages = ", ".join(profile.github_languages) if profile.github_languages else "None"
    missing_keywords = "None"
    
    prompt = f"""You are an expert AI Resume Reviewer and Senior Technical Recruiter.

Your task is to analyze the candidate's resume using the extracted information provided below.

Do NOT calculate ATS score.
Do NOT guess skills that are already present.
Use only the provided information.

Input:

Resume Category:
{resume_category}

ATS Score:
{ats_score}

Placement Readiness:
{placement_readiness}

Extracted Skills:
{skills}

Education:
{education_str}

Projects:
{projects_str}

Experience:
{experience}

Certifications:
{certifications_str}

GitHub Statistics:
Repositories: {github_repos}
Stars: {github_stars}
Languages: {github_languages}

Missing Keywords:
{missing_keywords}

Return ONLY valid JSON.

{{
  "improvement_suggestions":[
    {{
      "title":"",
      "priority":"High | Medium | Low",
      "reason":"",
      "recommendation":"",
      "impact":""
    }}
  ]
}}

Rules:

- Generate 5-8 suggestions.
- Suggestions must be personalized.
- Prioritize the most important improvements first.
- Each recommendation should be practical and actionable.
- Do not repeat suggestions.
- Keep each recommendation under 60 words.
- Return JSON only."""
    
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
        response = requests.post(GEMINI_URL, json=payload, timeout=45)
        if response.status_code == 200:
            data = response.json()
            try:
                return data['candidates'][0]['content']['parts'][0]['text']
            except (KeyError, IndexError):
                return '{"improvement_suggestions": []}'
        else:
            return '{"improvement_suggestions": []}'
    except requests.exceptions.RequestException:
        return '{"improvement_suggestions": []}'

def parse_search_query(query):
    prompt = (
        f"You are an AI search assistant for a recruiter. "
        f"Parse the following natural language search query into structured JSON filters. "
        f"Query: '{query}' "
        f"Extract any mentioned skills, location, min_experience (in years as string or integer), "
        f"and target_role. Return ONLY a valid JSON object with keys: "
        f"'skills' (array of strings), 'location' (string), 'experience' (string), 'role' (string). "
        f"If a field is not mentioned, return empty string or empty array."
    )
    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {"temperature": 0.1, "responseMimeType": "application/json"}
    }
    try:
        response = requests.post(GEMINI_URL, json=payload, timeout=10)
        if response.status_code == 200:
            data = response.json()
            return data['candidates'][0]['content']['parts'][0]['text']
    except Exception as e:
        pass
    return '{"skills": [], "location": "", "experience": "", "role": ""}'

def generate_candidate_ai_summary(candidate_data):
    # Ensure key is loaded
    env_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), '.env')
    load_dotenv(env_path)
    current_key = os.getenv("GEMINI_API_KEY", "")
    current_url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key={current_key}"
    
    prompt = f"""You are an expert technical recruiter AI. Analyze this candidate's profile and generate a JSON summary.
Candidate Data: {candidate_data}

Return ONLY valid JSON in this exact structure:
{{
  "executive_summary": "A 2-3 sentence overview of the candidate.",
  "strengths": ["Strength 1", "Strength 2", "Strength 3"],
  "weaknesses": ["Weakness 1", "Weakness 2", "Weakness 3"],
  "soft_skills": ["Skill 1", "Skill 2"],
  "suitable_roles": ["Role 1", "Role 2"],
  "risk_factors": ["Risk 1", "Risk 2"],
  "interview_focus": ["Focus 1", "Focus 2", "Focus 3"],
  "recommendation_status": "HIRE"
}}
"""
    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {"temperature": 0.4, "responseMimeType": "application/json"}
    }
    try:
        response = requests.post(current_url, json=payload, timeout=30)
        if response.status_code == 200:
            return response.json()['candidates'][0]['content']['parts'][0]['text']
        else:
            print(f"Gemini API Error in summary generation: {response.text}")
    except Exception as e:
        print(f"Gemini API Exception in summary generation: {e}")
    
    return json.dumps({
        "executive_summary": "Summary could not be generated.",
        "strengths": ["Data unavailable"],
        "weaknesses": ["Data unavailable"],
        "soft_skills": ["Data unavailable"],
        "suitable_roles": ["Data unavailable"],
        "risk_factors": ["Data unavailable"],
        "interview_focus": ["Data unavailable"],
        "recommendation_status": "MAYBE"
    })

def generate_job_description(title):
    prompt = f"""You are an expert tech recruiter. Generate 3 distinct job description options for a '{title}'. 
    Format your response as a valid JSON array of exactly 3 objects. 
    Each object must have exactly these keys: 'option_title' (e.g. 'Option 1: Technical Focus'), 'description', 'responsibilities', 'requirements', 'preferred_qualifications', 'skills' (array of strings)."""
    
    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {"temperature": 0.7, "responseMimeType": "application/json"}
    }
    
    try:
        response = requests.post(GEMINI_URL, json=payload, timeout=45)
        if response.status_code == 200:
            return response.json()['candidates'][0]['content']['parts'][0]['text']
    except Exception as e:
        print("Gemini API error in generate_job_description:", e)
        pass
    
    # Fallback data if API fails
    fallback = [
        {
            "option_title": "Option 1: Standard",
            "description": f"We are looking for an innovative {title} to join our fast-growing engineering team. You will be responsible for designing, developing, and maintaining high-performance, scalable systems that power our core products.",
            "responsibilities": "- Architect and develop scalable applications\n- Collaborate with cross-functional teams to define and ship new features\n- Write clean, maintainable, and well-tested code",
            "requirements": "- 3+ years of professional software development experience\n- Strong proficiency with modern programming paradigms and best practices",
            "preferred_qualifications": "- Experience with cloud platforms (AWS, GCP, or Azure)\n- Familiarity with CI/CD pipelines",
            "skills": ["Agile", "REST APIs", "Git"]
        }
    ]
    return json.dumps(fallback)
