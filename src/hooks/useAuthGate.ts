import { useCallback, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

interface AuthGateState {
  isOpen: boolean;
  context: string;
  onSuccess: (() => void) | null;
}

export function useAuthGate() {
  const { user } = useAuth();
  const [authPrompt, setAuthPrompt] = useState<AuthGateState>({
    isOpen: false,
    context: '',
    onSuccess: null,
  });

  /**
   * Require authentication to perform an action.
   * If user is logged in, immediately executes the action.
   * If not, opens the auth prompt modal with context.
   * 
   * @param context - Description of what the user is trying to do (e.g., "save this home")
   * @param action - The action to perform after authentication
   * @returns true if action was executed, false if auth prompt was shown
   */
  const requireAuth = useCallback((context: string, action: () => void): boolean => {
    if (user) {
      action();
      return true;
    }

    setAuthPrompt({
      isOpen: true,
      context,
      onSuccess: action,
    });
    return false;
  }, [user]);

  const closeAuthPrompt = useCallback(() => {
    setAuthPrompt({
      isOpen: false,
      context: '',
      onSuccess: null,
    });
  }, []);

  const handleAuthSuccess = useCallback(() => {
    if (authPrompt.onSuccess) {
      authPrompt.onSuccess();
    }
    closeAuthPrompt();
  }, [authPrompt.onSuccess, closeAuthPrompt]);

  return {
    requireAuth,
    authPromptState: authPrompt,
    closeAuthPrompt,
    handleAuthSuccess,
  };
}
