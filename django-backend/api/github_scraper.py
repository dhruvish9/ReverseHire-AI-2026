import requests
import re
import logging

logger = logging.getLogger(__name__)

def fetch_github_intelligence(github_url):
    """
    Scrapes basic GitHub statistics for a user from their GitHub URL using the public API.
    Handles rate limits gracefully by returning default/None values on error.
    """
    if not github_url:
        return None
        
    try:
        # Extract username from url: https://github.com/username or github.com/username/
        match = re.search(r'github\.com/([^/\?\#]+)', github_url)
        if not match:
            return None
            
        username = match.group(1)
        
        headers = {'Accept': 'application/vnd.github.v3+json'}
        # Optional: Add user-agent
        
        # 1. Fetch user data
        user_resp = requests.get(f'https://api.github.com/users/{username}', headers=headers, timeout=5)
        if user_resp.status_code != 200:
            logger.warning(f"GitHub API Error: {user_resp.status_code} for user {username}")
            return None
            
        user_data = user_resp.json()
        
        # 2. Fetch repos to count stars and languages
        # Note: For public users without auth, limit is 60 req/hr.
        repos_resp = requests.get(f'https://api.github.com/users/{username}/repos?per_page=100', headers=headers, timeout=5)
        
        total_stars = 0
        languages = {}
        repos_count = user_data.get('public_repos', 0)
        
        if repos_resp.status_code == 200:
            repos = repos_resp.json()
            for repo in repos:
                total_stars += repo.get('stargazers_count', 0)
                lang = repo.get('language')
                if lang:
                    languages[lang] = languages.get(lang, 0) + 1
                    
        # Sort languages by frequency
        top_languages = sorted(languages.items(), key=lambda x: x[1], reverse=True)
        top_languages = [lang[0] for lang in top_languages[:3]] # Top 3
        
        return {
            'username': username,
            'repos_count': repos_count,
            'total_stars': total_stars,
            'followers': user_data.get('followers', 0),
            'top_languages': top_languages
        }
        
    except Exception as e:
        logger.error(f"Failed to fetch GitHub intelligence: {e}")
        return None
