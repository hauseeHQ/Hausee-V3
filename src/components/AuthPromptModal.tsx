import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { validateEmail } from '../utils/validation';

interface AuthPromptModalProps {
  isOpen: boolean;
  onClose: () => void;
  context?: string;
  onSuccess?: () => void;
}

type AuthMode = 'signup' | 'signin';

export default function AuthPromptModal({ isOpen, onClose, context, onSuccess }: AuthPromptModalProps) {
  const { user, signInWithGoogle, signIn, signUp, devLogin } = useAuth();
  const [mode, setMode] = useState<AuthMode>('signup');
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [linkSent, setLinkSent] = useState(false);
  const isDev = import.meta.env.DEV;

  // Close modal and trigger success when user logs in
  useEffect(() => {
    if (user && isOpen) {
      onSuccess?.();
      onClose();
    }
  }, [user, isOpen, onClose, onSuccess]);

  // Reset state when modal opens
  useEffect(() => {
    if (isOpen) {
      setEmail('');
      setFirstName('');
      setError('');
      setIsLoading(false);
      setLinkSent(false);
      setMode('signup'); // Default to signup for new users
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const getHeadline = () => {
    if (mode === 'signin') {
      return 'Welcome back';
    }
    if (context) {
      return `Create a free account to ${context}`;
    }
    return 'Create your free account';
  };

  const getSubline = () => {
    if (mode === 'signin') {
      return 'Sign in to continue where you left off';
    }
    return 'Join thousands of home buyers using Hausee';
  };

  const handleMagicLink = async () => {
    setError('');
    
    if (!validateEmail(email)) {
      setError('Please enter a valid email address');
      return;
    }

    if (mode === 'signup' && !firstName.trim()) {
      setError('Please enter your first name');
      return;
    }

    setIsLoading(true);
    try {
      if (mode === 'signup') {
        const { error } = await signUp(email, { 
          fullName: firstName.trim(),
          firstName: firstName.trim() 
        });
        if (error) throw error;
      } else {
        const { error } = await signIn(email);
        if (error) throw error;
      }
      setLinkSent(true);
    } catch (err: any) {
      setError(err.message || 'Failed to send magic link');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError('');
    setIsLoading(true);
    try {
      const { error } = await signInWithGoogle();
      if (error) throw error;
    } catch (err: any) {
      setError(err.message || 'Google sign-in failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDevLogin = async () => {
    setError('');
    setIsLoading(true);
    try {
      const { error } = await devLogin();
      if (error) throw error;
    } catch (err: any) {
      setError(err.message || 'Dev login failed');
    } finally {
      setIsLoading(false);
    }
  };

  const toggleMode = () => {
    setMode(mode === 'signup' ? 'signin' : 'signup');
    setError('');
    setLinkSent(false);
  };

  if (linkSent) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6 relative">
          <button
            onClick={onClose}
            className="absolute top-3 right-3 text-gray-400 hover:text-gray-600"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="text-center py-4">
            <div className="w-16 h-16 bg-primary-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Check your email</h2>
            <p className="text-gray-600 mb-4">
              We sent a magic link to <strong>{email}</strong>
            </p>
            <p className="text-sm text-gray-500">
              Click the link in the email to {mode === 'signup' ? 'create your account' : 'sign in'}.
            </p>
          </div>

          <button
            onClick={() => setLinkSent(false)}
            className="w-full text-sm text-primary-500 hover:text-primary-600 mt-4"
          >
            Use a different email
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-400 hover:text-gray-600"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-1">{getHeadline()}</h2>
          <p className="text-sm text-gray-500">{getSubline()}</p>
        </div>

        {isDev && (
          <>
            <button
              onClick={handleDevLogin}
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 bg-green-600 text-white rounded-lg py-3 hover:bg-green-700 transition-colors disabled:opacity-60 mb-3"
            >
              <span className="text-sm font-semibold">Quick Login (Dev Only)</span>
            </button>
            <div className="flex items-center my-3">
              <div className="flex-1 h-px bg-gray-200" />
              <span className="px-3 text-xs uppercase text-gray-400">or</span>
              <div className="flex-1 h-px bg-gray-200" />
            </div>
          </>
        )}

        <button
          onClick={handleGoogle}
          disabled={isLoading}
          className="w-full flex items-center justify-center gap-2 bg-white border border-gray-300 rounded-lg py-3 hover:bg-gray-50 transition-colors disabled:opacity-60"
        >
          <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" className="w-5 h-5" />
          <span className="text-sm font-medium text-gray-800">
            {mode === 'signup' ? 'Sign up with Google' : 'Sign in with Google'}
          </span>
        </button>

        <div className="flex items-center my-4">
          <div className="flex-1 h-px bg-gray-200" />
          <span className="px-3 text-xs uppercase text-gray-400">or</span>
          <div className="flex-1 h-px bg-gray-200" />
        </div>

        {mode === 'signup' && (
          <div className="mb-3">
            <label className="block text-sm font-medium text-gray-700 mb-1">First name</label>
            <input
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-100 focus:border-primary-400"
              placeholder="Your first name"
            />
          </div>
        )}

        <div className="mb-3">
          <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-100 focus:border-primary-400"
            placeholder="you@example.com"
          />
        </div>

        {error && <p className="text-sm text-red-600 mb-3">{error}</p>}

        <button
          onClick={handleMagicLink}
          disabled={isLoading}
          className="w-full bg-primary-400 text-white rounded-lg py-3 hover:bg-primary-500 transition-colors disabled:opacity-60 font-medium"
        >
          {isLoading ? 'Sending...' : mode === 'signup' ? 'Create account' : 'Send magic link'}
        </button>

        <p className="mt-4 text-center text-sm text-gray-600">
          {mode === 'signup' ? (
            <>
              Already have an account?{' '}
              <button onClick={toggleMode} className="text-primary-500 hover:text-primary-600 font-medium">
                Sign in
              </button>
            </>
          ) : (
            <>
              New to Hausee?{' '}
              <button onClick={toggleMode} className="text-primary-500 hover:text-primary-600 font-medium">
                Create an account
              </button>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
