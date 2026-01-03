import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Check, X, Clock, AlertCircle, Users, LogIn, Loader2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { cobuyerService, CoBuyerInvitation } from '../lib/cobuyerService';
import { useToast } from '../components/ToastContainer';

type PageState = 'loading' | 'valid' | 'expired' | 'used' | 'error' | 'requires-auth' | 'email-mismatch' | 'success';

export default function AcceptInvitationPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, isLoading: authLoading } = useAuth();
  const { showSuccess, showError, showInfo } = useToast();

  const [pageState, setPageState] = useState<PageState>('loading');
  const [invitation, setInvitation] = useState<CoBuyerInvitation | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [isAccepting, setIsAccepting] = useState(false);
  const [isDeclining, setIsDeclining] = useState(false);

  const token = searchParams.get('token');

  useEffect(() => {
    if (authLoading) return;
    if (!token) {
      setPageState('error');
      setErrorMessage('No invitation token provided');
      return;
    }

    validateInvitation();
  }, [token, authLoading, user]);

  const validateInvitation = async () => {
    if (!token) return;

    setPageState('loading');
    const result = await cobuyerService.validateToken(token);

    if (!result.success) {
      if (result.error?.includes('expired')) {
        setPageState('expired');
      } else if (result.error?.includes('already been')) {
        setPageState('used');
        setErrorMessage(result.error);
      } else {
        setPageState('error');
        setErrorMessage(result.error || 'Invalid invitation');
      }
      return;
    }

    setInvitation(result.data!);

    // Check if user is authenticated
    if (!user) {
      setPageState('requires-auth');
      return;
    }

    // Check if email matches
    if (user.email?.toLowerCase() !== result.data!.invitee_email.toLowerCase()) {
      setPageState('email-mismatch');
      return;
    }

    setPageState('valid');
  };

  const handleAccept = async () => {
    if (!token) return;

    setIsAccepting(true);
    const result = await cobuyerService.acceptInvitation(token);
    setIsAccepting(false);

    if (result.success) {
      setPageState('success');
      showSuccess('Welcome! You are now a co-buyer.');
      setTimeout(() => {
        navigate('/plan');
      }, 2000);
    } else {
      showError(result.error || 'Failed to accept invitation');
    }
  };

  const handleDecline = async () => {
    if (!token) return;

    setIsDeclining(true);
    const result = await cobuyerService.declineInvitation(token);
    setIsDeclining(false);

    if (result.success) {
      showInfo('Invitation declined');
      navigate('/');
    } else {
      showError(result.error || 'Failed to decline invitation');
    }
  };

  const handleSignIn = () => {
    // Store the token to return after auth
    sessionStorage.setItem('pendingInvitationToken', token || '');
    navigate('/signin', { state: { returnTo: `/invitation/accept?token=${token}` } });
  };

  const handleSignUp = () => {
    sessionStorage.setItem('pendingInvitationToken', token || '');
    navigate('/signup', { state: { returnTo: `/invitation/accept?token=${token}` } });
  };

  const timeRemaining = invitation ? cobuyerService.getTimeRemaining(invitation.expires_at) : '';

  return (
    <div className="min-h-screen bg-muted flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Loading State */}
        {pageState === 'loading' && (
          <div className="bg-background rounded-2xl p-8 text-center shadow-lg">
            <Loader2 className="w-12 h-12 text-primary mx-auto mb-4 animate-spin" />
            <h1 className="text-xl font-semibold text-foreground">Validating invitation...</h1>
          </div>
        )}

        {/* Valid Invitation */}
        {pageState === 'valid' && invitation && (
          <div className="bg-background rounded-2xl overflow-hidden shadow-lg">
            {/* Header */}
            <div className="bg-primary/5 p-6 text-center border-b border-border">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-primary" />
              </div>
              <h1 className="text-2xl font-bold text-foreground mb-2">You're Invited!</h1>
              <p className="text-muted-foreground">
                <strong className="text-foreground">{invitation.inviter_name || 'Someone'}</strong> invited you to be their co-buyer
              </p>
            </div>

            {/* Content */}
            <div className="p-6 space-y-4">
              {invitation.message && (
                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-sm text-muted-foreground mb-1">Personal message:</p>
                  <p className="text-foreground italic">"{invitation.message}"</p>
                </div>
              )}

              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-sm font-medium text-green-800 mb-2">As a co-buyer, you'll be able to:</p>
                <ul className="text-sm text-green-700 space-y-1">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4" />
                    View and edit all saved homes
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4" />
                    Collaborate on evaluations
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4" />
                    Track your journey together
                  </li>
                </ul>
              </div>

              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock className="w-4 h-4" />
                <span>Expires in {timeRemaining}</span>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-2">
                <button
                  onClick={handleDecline}
                  disabled={isDeclining || isAccepting}
                  className="flex-1 min-h-[48px] px-4 py-3 border border-border text-foreground rounded-lg hover:bg-muted transition-colors font-medium disabled:opacity-50"
                >
                  {isDeclining ? (
                    <Loader2 className="w-5 h-5 animate-spin mx-auto" />
                  ) : (
                    'Decline'
                  )}
                </button>
                <button
                  onClick={handleAccept}
                  disabled={isAccepting || isDeclining}
                  className="flex-1 min-h-[48px] px-4 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-medium disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isAccepting ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      <Check className="w-5 h-5" />
                      Accept
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Requires Authentication */}
        {pageState === 'requires-auth' && invitation && (
          <div className="bg-background rounded-2xl overflow-hidden shadow-lg">
            <div className="bg-primary/5 p-6 text-center border-b border-border">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <LogIn className="w-8 h-8 text-primary" />
              </div>
              <h1 className="text-2xl font-bold text-foreground mb-2">Sign In Required</h1>
              <p className="text-muted-foreground">
                Sign in with <strong className="text-foreground">{invitation.invitee_email}</strong> to accept this invitation
              </p>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-sm text-muted-foreground text-center">
                <strong>{invitation.inviter_name || 'Someone'}</strong> has invited you to be their co-buyer on Hausee.
              </p>

              <div className="flex gap-3">
                <button
                  onClick={handleSignIn}
                  className="flex-1 min-h-[48px] px-4 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-medium"
                >
                  Sign In
                </button>
                <button
                  onClick={handleSignUp}
                  className="flex-1 min-h-[48px] px-4 py-3 border border-border text-foreground rounded-lg hover:bg-muted transition-colors font-medium"
                >
                  Sign Up
                </button>
              </div>

              <p className="text-xs text-muted-foreground text-center">
                Make sure to use the email address the invitation was sent to.
              </p>
            </div>
          </div>
        )}

        {/* Email Mismatch */}
        {pageState === 'email-mismatch' && invitation && (
          <div className="bg-background rounded-2xl overflow-hidden shadow-lg">
            <div className="bg-yellow-50 p-6 text-center border-b border-yellow-200">
              <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertCircle className="w-8 h-8 text-yellow-600" />
              </div>
              <h1 className="text-2xl font-bold text-foreground mb-2">Email Mismatch</h1>
              <p className="text-muted-foreground">
                This invitation was sent to a different email address
              </p>
            </div>

            <div className="p-6 space-y-4">
              <div className="space-y-2 text-sm">
                <p className="text-muted-foreground">
                  <strong>Invitation for:</strong> {invitation.invitee_email}
                </p>
                <p className="text-muted-foreground">
                  <strong>Signed in as:</strong> {user?.email}
                </p>
              </div>

              <p className="text-sm text-muted-foreground">
                Please sign in with the correct email address or ask the inviter to send a new invitation.
              </p>

              <button
                onClick={handleSignIn}
                className="w-full min-h-[48px] px-4 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-medium"
              >
                Sign In with Different Account
              </button>
            </div>
          </div>
        )}

        {/* Expired */}
        {pageState === 'expired' && (
          <div className="bg-background rounded-2xl overflow-hidden shadow-lg">
            <div className="bg-yellow-50 p-6 text-center border-b border-yellow-200">
              <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="w-8 h-8 text-yellow-600" />
              </div>
              <h1 className="text-2xl font-bold text-foreground mb-2">Invitation Expired</h1>
              <p className="text-muted-foreground">
                This invitation is no longer valid
              </p>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-sm text-muted-foreground text-center">
                Invitations expire after 48 hours. Please ask the person who invited you to send a new invitation.
              </p>

              <button
                onClick={() => navigate('/')}
                className="w-full min-h-[48px] px-4 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-medium"
              >
                Go to Home
              </button>
            </div>
          </div>
        )}

        {/* Used (Already accepted/declined) */}
        {pageState === 'used' && (
          <div className="bg-background rounded-2xl overflow-hidden shadow-lg">
            <div className="bg-muted p-6 text-center border-b border-border">
              <div className="w-16 h-16 bg-muted-foreground/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Check className="w-8 h-8 text-muted-foreground" />
              </div>
              <h1 className="text-2xl font-bold text-foreground mb-2">Invitation Already Used</h1>
              <p className="text-muted-foreground">{errorMessage}</p>
            </div>

            <div className="p-6">
              <button
                onClick={() => navigate('/')}
                className="w-full min-h-[48px] px-4 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-medium"
              >
                Go to Home
              </button>
            </div>
          </div>
        )}

        {/* Error */}
        {pageState === 'error' && (
          <div className="bg-background rounded-2xl overflow-hidden shadow-lg">
            <div className="bg-destructive/5 p-6 text-center border-b border-destructive/20">
              <div className="w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <X className="w-8 h-8 text-destructive" />
              </div>
              <h1 className="text-2xl font-bold text-foreground mb-2">Invalid Invitation</h1>
              <p className="text-muted-foreground">{errorMessage || 'This invitation link is not valid'}</p>
            </div>

            <div className="p-6">
              <button
                onClick={() => navigate('/')}
                className="w-full min-h-[48px] px-4 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-medium"
              >
                Go to Home
              </button>
            </div>
          </div>
        )}

        {/* Success */}
        {pageState === 'success' && (
          <div className="bg-background rounded-2xl overflow-hidden shadow-lg">
            <div className="bg-green-50 p-6 text-center border-b border-green-200">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Check className="w-8 h-8 text-green-600" />
              </div>
              <h1 className="text-2xl font-bold text-foreground mb-2">Welcome!</h1>
              <p className="text-muted-foreground">You are now a co-buyer</p>
            </div>

            <div className="p-6 text-center">
              <p className="text-sm text-muted-foreground mb-4">Redirecting you to the app...</p>
              <Loader2 className="w-6 h-6 text-primary mx-auto animate-spin" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
