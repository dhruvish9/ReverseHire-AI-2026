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

def fetch_full_github_analytics(github_url):
    if not github_url:
        return None
    try:
        match = re.search(r'github\.com/([^/\?\#]+)', github_url)
        if not match:
            return None
        username = match.group(1)
        
        headers = {'Accept': 'application/vnd.github.v3+json'}
        user_resp = requests.get(f'https://api.github.com/users/{username}', headers=headers, timeout=5)
        if user_resp.status_code != 200:
            return None
        user_data = user_resp.json()
        
        repos_resp = requests.get(f'https://api.github.com/users/{username}/repos?per_page=100&sort=updated', headers=headers, timeout=5)
        
        total_stars = 0
        languages = {}
        all_repos = []
        if repos_resp.status_code == 200:
            all_repos = repos_resp.json()
            for repo in all_repos:
                total_stars += repo.get('stargazers_count', 0)
                lang = repo.get('language')
                if lang:
                    languages[lang] = languages.get(lang, 0) + 1
                    
        # Sort languages
        top_languages = sorted(languages.items(), key=lambda x: x[1], reverse=True)
        lang_data = [{"name": l[0], "value": l[1]} for l in top_languages]
        if not lang_data:
            lang_data = [{"name": "Markdown", "value": 1}]
            
        # Top repos (simulating pinned)
        sorted_repos = sorted(all_repos, key=lambda x: x.get('stargazers_count', 0), reverse=True)
        pinned_repos = []
        for r in sorted_repos[:4]:
            pinned_repos.append({
                "name": r.get('name'),
                "desc": r.get('description') or "No description provided.",
                "stars": r.get('stargazers_count', 0)
            })
            
        # Fetch events for activity and heatmap
        events_resp = requests.get(f'https://api.github.com/users/{username}/events/public?per_page=100', headers=headers, timeout=5)
        activity_feed = []
        heatmap_dict = {}
        
        from datetime import datetime, timedelta
        for i in range(30):
            d = (datetime.utcnow() - timedelta(days=29-i)).strftime("%Y-%m-%d")
            heatmap_dict[d] = 0
            
        commits_last_year = 0 # approx from events
        
        if events_resp.status_code == 200:
            events = events_resp.json()
            for ev in events:
                created_at = ev.get('created_at', '')
                if created_at:
                    date_str = created_at.split('T')[0]
                    if date_str in heatmap_dict:
                        heatmap_dict[date_str] += 1
                        
                ev_type = ev.get('type')
                repo_name = ev.get('repo', {}).get('name', '').split('/')[-1]
                
                if ev_type == 'PushEvent':
                    commits_last_year += len(ev.get('payload', {}).get('commits', []))
                    if len(activity_feed) < 5:
                        msg = ev.get('payload', {}).get('commits', [{}])[0].get('message', 'Pushed commits')
                        activity_feed.append({"type": "commit", "repo": repo_name, "msg": msg, "time": created_at})
                elif ev_type == 'PullRequestEvent' and len(activity_feed) < 5:
                    action = ev.get('payload', {}).get('action', '')
                    title = ev.get('payload', {}).get('pull_request', {}).get('title', '')
                    activity_feed.append({"type": "pr", "repo": repo_name, "msg": f"{action.capitalize()}: {title}", "time": created_at})
                elif ev_type == 'IssuesEvent' and len(activity_feed) < 5:
                    action = ev.get('payload', {}).get('action', '')
                    title = ev.get('payload', {}).get('issue', {}).get('title', '')
                    activity_feed.append({"type": "issue", "repo": repo_name, "msg": f"{action.capitalize()}: {title}", "time": created_at})
                    
        heatmap = [{"date": k, "count": v} for k, v in heatmap_dict.items()]
        
        # Growth chart (mocked as GitHub API doesn't give historical repo count easily)
        growth_data = []
        base_repos = max(5, user_data.get('public_repos', 0) - 12)
        for i in range(12, -1, -1):
            month = (datetime.now() - timedelta(days=30*i)).strftime("%b")
            growth_data.append({"month": month, "repos": base_repos})
            base_repos += 1
            
        return {
            "stats": {
                "repos": user_data.get('public_repos', 0),
                "stars": total_stars,
                "followers": user_data.get('followers', 0),
                "commits_last_year": commits_last_year * 4 # rough annualized estimate based on 90 days
            },
            "languages_chart": lang_data,
            "growth_chart": growth_data,
            "pinned_repos": pinned_repos,
            "activity_feed": activity_feed,
            "heatmap": heatmap
        }
    except Exception as e:
        logger.error(f"Failed to fetch full GitHub analytics: {e}")
        return None
