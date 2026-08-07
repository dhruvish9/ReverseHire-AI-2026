import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

const GitHubCallback = () => {
  const { oauthSignIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [status, setStatus] = useState('processing'); // processing, success, error
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const processGitHubCallback = async () => {
      const searchParams = new URLSearchParams(location.search);
      const code = searchParams.get('code');
      
      if (!code) {
        setStatus('error');
        setErrorMsg('No authorization code found.');
        setTimeout(() => navigate('/login'), 3000);
        return;
      }

      const role = sessionStorage.getItem('oauth_role') || 'candidate';
      
      const res = await oauthSignIn('github', code, role);
      if (res.success) {
        setStatus('success');
        setTimeout(() => {
          navigate(res.user.role === 'recruiter' ? '/recruiter-dashboard' : '/dashboard');
        }, 1500);
      } else {
        setStatus('error');
        setErrorMsg(res.error || 'GitHub sign in failed.');
        setTimeout(() => navigate('/login'), 3000);
      }
    };

    processGitHubCallback();
  }, [location, navigate, oauthSignIn]);

  return (
    <div className="min-h-screen bg-dark-bg flex flex-col items-center justify-center p-4">
      <div className="bg-dark-card border border-dark-border p-8 rounded-2xl max-w-md w-full text-center space-y-4">
        {status === 'processing' && (
          <>
            <Loader2 className="w-12 h-12 text-primary-500 animate-spin mx-auto mb-4" />
            <h2 className="text-xl font-bold text-white">Authenticating with GitHub...</h2>
            <p className="text-gray-400">Please wait while we securely log you in.</p>
          </>
        )}
        
        {status === 'success' && (
          <>
            <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-white">Sign in Successful!</h2>
            <p className="text-gray-400">Redirecting you to your dashboard...</p>
          </>
        )}

        {status === 'error' && (
          <>
            <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-white">Authentication Failed</h2>
            <p className="text-gray-400">{errorMsg}</p>
            <p className="text-sm text-gray-500 mt-2">Redirecting back to login...</p>
          </>
        )}
      </div>
    </div>
  );
};

export default GitHubCallback;
