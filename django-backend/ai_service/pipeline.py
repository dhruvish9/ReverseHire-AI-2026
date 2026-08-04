import os
import joblib
import pandas as pd
from .ollama_client import get_learning_roadmap

def load_models():
    base_dir = os.path.dirname(os.path.abspath(__file__))
    models_dir = os.path.abspath(os.path.join(base_dir, '..', 'models'))
    
    cat_path = os.path.join(models_dir, 'category_classifier.pkl')
    ats_model_path = os.path.join(models_dir, 'ats_score_model.pkl')
    ats_scaler_path = os.path.join(models_dir, 'ats_score_scaler.pkl')
    pr_model_path = os.path.join(models_dir, 'placement_readiness.pkl')
    pr_scaler_path = os.path.join(models_dir, 'placement_scaler.pkl')
    pr_cols_path = os.path.join(models_dir, 'placement_columns.pkl')
    exp_model_path = os.path.join(models_dir, 'experience_classifier.pkl')
    
    cat_model = joblib.load(cat_path) if os.path.exists(cat_path) else None
    ats_model = joblib.load(ats_model_path) if os.path.exists(ats_model_path) else None
    ats_scaler = joblib.load(ats_scaler_path) if os.path.exists(ats_scaler_path) else None
    pr_model = joblib.load(pr_model_path) if os.path.exists(pr_model_path) else None
    pr_scaler = joblib.load(pr_scaler_path) if os.path.exists(pr_scaler_path) else None
    pr_cols = joblib.load(pr_cols_path) if os.path.exists(pr_cols_path) else None
    exp_model = joblib.load(exp_model_path) if os.path.exists(exp_model_path) else None
    
    return cat_model, ats_model, ats_scaler, pr_model, pr_scaler, pr_cols, exp_model

def predict_resume_category(text):
    cat_model, _, _, _, _, _, _ = load_models()
    if cat_model and text:
        return cat_model.predict([text])[0]
    return "Unknown"

def predict_ats_score(features_dict):
    _, ats_model, ats_scaler, _, _, _, _ = load_models()
    if ats_model and ats_scaler:
        df = pd.DataFrame([features_dict])
        scaled = ats_scaler.transform(df)
        return float(ats_model.predict(scaled)[0])
    return 0.0

def predict_placement_readiness(features_dict):
    _, _, _, pr_model, pr_scaler, pr_cols, _ = load_models()
    if pr_model and pr_scaler and pr_cols:
        df = pd.DataFrame([features_dict])
        df = pd.get_dummies(df, columns=['role'] if 'role' in df.columns else [])
        for col in pr_cols:
            if col not in df.columns:
                df[col] = 0
        df = df[pr_cols]
        scaled = pr_scaler.transform(df)
        return float(pr_model.predict(scaled)[0])
    return 0.0

def predict_experience_level(text):
    _, _, _, _, _, _, exp_model = load_models()
    if exp_model and text:
        return exp_model.predict([text])[0]
    return "Unknown"

import re
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

def extract_skills(text):
    # NLP Structural Rule-based skill extraction
    common_skills = ["python", "java", "react", "node.js", "aws", "docker", "kubernetes", "sql", "javascript", "c++", "go", "ruby", "django", "flask", "spring", "typescript", "html", "css", "machine learning", "data science", "devops"]
    found_skills = []
    text_lower = text.lower()
    for skill in common_skills:
        if re.search(r'\b' + re.escape(skill) + r'\b', text_lower):
            found_skills.append(skill.title())
    return found_skills

def calculate_keyword_match(text, target_role):
    # Structural Keyword Match % via Cosine Similarity (TF-IDF)
    role_keywords = {
        "AI Engineer": "machine learning deep learning python pytorch tensorflow nlp models neural networks",
        "React Developer": "react javascript typescript html css frontend redux ui ux web",
        "Backend Developer": "python java node.js sql database api rest microservices docker aws server",
        "Data Scientist": "python r sql pandas numpy statistics machine learning data analysis",
        "DevOps Engineer": "aws docker kubernetes ci cd linux jenkins terraform infrastructure automation",
        "Unknown": "software development programming coding teamwork problem solving"
    }
    target_text = role_keywords.get(target_role, role_keywords["Unknown"])
    
    vectorizer = TfidfVectorizer(stop_words='english')
    try:
        tfidf_matrix = vectorizer.fit_transform([text, target_text])
        similarity = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:2])[0][0]
        return round(float(similarity) * 100, 1)
    except:
        return 0.0

def run_full_pipeline(resume_text, candidate_profile):
    # 1. Structural NLP
    extracted_skills = extract_skills(resume_text)
    if candidate_profile.skills:
        all_skills = list(set(candidate_profile.skills + extracted_skills))
    else:
        all_skills = extracted_skills
        
    # 2. ML Models
    cat = predict_resume_category(resume_text)
    keyword_match = calculate_keyword_match(resume_text, cat)
    exp_level = predict_experience_level(resume_text)
    
    # Estimate experience years based on level for the numerical model
    exp_years = 2.0
    if exp_level == "Mid-Level": exp_years = 5.0
    elif exp_level == "Senior": exp_years = 10.0
    
    ats_features = {
        'experience_years': exp_years,
        'num_skills': len(all_skills),
        'num_projects': 3,
        'has_github': 1 if getattr(candidate_profile, 'github_url', False) else 0,
        'has_certifications': 0,
        'keyword_match_score': keyword_match,
        'education_level': 3
    }
    
    # Real ATS calculation
    # 40% Keyword Match, 40% Skills, 10% GitHub, 10% Experience
    # We add a 45 point baseline so a submitted resume is at least somewhat passing
    km_score = min(30, (keyword_match / 100.0) * 30)
    skills_score = min(30, (len(all_skills) / 10.0) * 30)
    github_score = 10 if ats_features['has_github'] else 0
    exp_score = min(10, (exp_years / 5.0) * 10)
    
    ats = 50 + km_score + skills_score + github_score + exp_score
    
    # Baseline for a parsed resume
    ats = max(65.0, min(99.0, ats))
    
    pr_features = {
        'role': cat,
        'cgpa': 3.5,
        'github_score': candidate_profile.github_stars,
        'ats_score': ats,
        'projects_count': 3,
        'experience_years': exp_years
    }
    pr = predict_placement_readiness(pr_features)
    
    # 3. LLM (Gemma) Integration moved to background thread in views.py to prevent timeout
    roadmap = None
    
    return {
        'predicted_category': cat,
        'ats_score': round(ats, 1),
        'placement_readiness': round(pr, 1),
        'experience_level': exp_level,
        'keyword_match_percent': keyword_match,
        'extracted_skills': all_skills,
        'roadmap': roadmap
    }
