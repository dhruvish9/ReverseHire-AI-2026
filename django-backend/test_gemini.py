import os
from dotenv import load_dotenv
load_dotenv()
import requests
import json

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
GEMINI_URL = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key={GEMINI_API_KEY}"

def test_chat(question):
    prompt = (
        f"You are an expert career coach AI assistant. "
        f"Candidate context: None. "
        f"User question: {question}. "
        f"Give a helpful, specific, actionable answer. "
        f"Return ONLY a JSON object with key 'reply' containing your response as a string."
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
    
    print(f"Testing: {question}")
    response = requests.post(GEMINI_URL, json=payload, timeout=30)
    print("Status:", response.status_code)
    print("Response:", response.text)
    print("-" * 40)

test_chat("Hello")
test_chat("Give me a python code of palindrome string")
