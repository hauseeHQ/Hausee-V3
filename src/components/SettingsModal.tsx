import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User,
  Users,
  Shield,
  Mail,
  Phone,
  Lock,
  Save,
  Check,
  X,
  AlertCircle,
  LogOut,
  Send,
  Clock,
  ChevronRight,
  ChevronDown,
  Loader2,
} from 'lucide-react';
import { HomeStage } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from './ToastContainer';
import { cobuyerService, CoBuyerInvitation, CoBuyer } from '../lib/cobuyerService';
import type { User as SupabaseUser } from '@supabase/supabase-js';

const HOME_STAGE_OPTIONS: { value: HomeStage; label: string }[] = [
  { value: 'dreaming', label: 'Dreaming' },
  { value: 'getting_ready', label: 'Getting ready' },
  { value: 'actively_looking', label: 'Actively looking' },
];

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

// Collapsible Section Component for mobile-friendly accordion
function CollapsibleSettingsSection({
  title,
  subtitle,
  icon: Icon,
  iconBgClass,
  iconColorClass,
  children,
  defaultExpanded = true,
  badge,
}: {
  title: string;
  subtitle: string;
  icon: React.ElementType;
  iconBgClass: string;
  iconColorClass: string;
  children: React.ReactNode;
  defaultExpanded?: boolean;
  badge?: React.ReactNode;
}) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  return (
    <section className="bg-background rounded-xl border border-border overflow-hidden shadow-sm">
      <button
        type="button"
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-4 md:px-6 py-4 flex items-center justify-between hover:bg-muted/50 transition-colors"
        aria-expanded={isExpanded}
      >
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 ${iconBgClass} rounded-lg flex items-center justify-center flex-shrink-0`}>
            <Icon className={`w-5 h-5 ${iconColorClass}`} />
          </div>
          <div className="text-left">
            <div className="flex items-center gap-2">
              <h2 className="text-base md:text-lg font-semibold text-foreground">{title}</h2>
              {badge}
            </div>
            <p className="text-sm text-muted-foreground">{subtitle}</p>
          </div>
        </div>
        <ChevronDown
          className={`w-5 h-5 text-muted-foreground transition-transform duration-200 flex-shrink-0 ${
            isExpanded ? 'rotate-180' : ''
          }`}
        />
      </button>
      <div
        className={`transition-all duration-300 ease-in-out ${
          isExpanded ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0'
        } overflow-hidden`}
      >
        <div className="px-4 md:px-6 pb-5 pt-2">{children}</div>
      </div>
    </section>
  );
}

export default function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const { user, signOut, signInWithGoogle } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  const handleSignOut = async () => {
    await signOut();
    onClose();
    navigate('/plan');
  };

  if (!isOpen) return null;

  return (
    <>
      <div
        className="fixed inset-0 bg-foreground/50 transition-opacity duration-300 z-40 hidden md:block"
        onClick={onClose}
      />

      <div
        className={`fixed inset-0 md:inset-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 bg-muted z-50
          md:rounded-2xl md:shadow-2xl md:max-w-2xl md:w-full md:max-h-[90vh]
          transition-all duration-300 ease-in-out flex flex-col
          ${isOpen ? 'translate-x-0 opacity-100 scale-100' : 'translate-x-full md:translate-x-[-50%] opacity-0 md:scale-95'}`}
      >
        {/* Header */}
        <div className="bg-background border-b border-border px-4 md:px-6 py-4 flex items-center justify-between flex-shrink-0 md:rounded-t-2xl">
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-foreground">Settings</h1>
            <p className="text-sm text-muted-foreground mt-0.5">Manage your account</p>
          </div>
          <button
            onClick={onClose}
            className="w-11 h-11 flex items-center justify-center rounded-xl hover:bg-muted transition-colors"
            aria-label="Close settings"
          >
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto py-4 md:py-5 px-4 md:px-5 space-y-3">
          <AccountSection
            user={user}
            onSignOut={handleSignOut}
            onSignIn={() => {
              onClose();
              navigate('/signin', { state: { returnTo: window.location.pathname } });
            }}
            onSignInWithGoogle={async () => {
              await signInWithGoogle();
              onClose();
            }}
          />
          {user && (
            <>
              <PersonalInformationSection user={user} />
              <CoBuyerManagementSection />
              <PrivacySecuritySection />
            </>
          )}
        </div>
      </div>
    </>
  );
}

function AccountSection({ 
  user, 
  onSignOut, 
  onSignIn,
  onSignInWithGoogle,
}: { 
  user: SupabaseUser | null; 
  onSignOut: () => void;
  onSignIn: () => void;
  onSignInWithGoogle: () => void;
}) {
  if (user) {
    return (
      <CollapsibleSettingsSection
        title="Account"
        subtitle="Manage your login"
        icon={User}
        iconBgClass="bg-primary/10"
        iconColorClass="text-primary"
        badge={
          <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded-full text-xs font-medium">
            Active
          </span>
        }
      >
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
            <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
              <User className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">{user.email}</p>
              <p className="text-xs text-muted-foreground">Signed in</p>
            </div>
          </div>

          <button
            onClick={onSignOut}
            className="w-full min-h-[48px] px-4 py-3 bg-destructive text-destructive-foreground rounded-lg hover:bg-destructive/90 transition-colors flex items-center justify-center gap-2 font-medium"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </CollapsibleSettingsSection>
    );
  }

  return (
    <CollapsibleSettingsSection
      title="Account"
      subtitle="Sign in to save your data"
      icon={User}
      iconBgClass="bg-primary/10"
      iconColorClass="text-primary"
      badge={
        <span className="px-2 py-0.5 bg-yellow-100 text-yellow-700 rounded-full text-xs font-medium">
          Not signed in
        </span>
      }
    >
      <div className="space-y-3">
        <p className="text-sm text-muted-foreground">
          Sign in to save your progress and access all features.
        </p>
        <button
          onClick={onSignIn}
          className="w-full min-h-[48px] px-4 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-medium"
        >
          Sign In / Sign Up
        </button>
        <button
          onClick={onSignInWithGoogle}
          className="w-full min-h-[48px] px-4 py-3 border border-border text-foreground rounded-lg hover:bg-muted transition-colors flex items-center justify-center gap-2 font-medium"
        >
          <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="" className="w-5 h-5" />
          Continue with Google
        </button>
      </div>
    </CollapsibleSettingsSection>
  );
}

function PersonalInformationSection({ user }: { user: SupabaseUser }) {
  const { userProfile, updateProfile } = useAuth();
  const [firstName, setFirstName] = useState(userProfile?.firstName || '');
  const [lastName, setLastName] = useState(userProfile?.lastName || '');
  const [phone, setPhone] = useState(userProfile?.phone || '');
  const [homeStage, setHomeStage] = useState<HomeStage | ''>(userProfile?.homeStage as HomeStage || '');
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    if (userProfile) {
      setFirstName(userProfile.firstName || '');
      setLastName(userProfile.lastName || '');
      setPhone(userProfile.phone || '');
      setHomeStage(userProfile.homeStage as HomeStage || '');
    }
  }, [userProfile]);

  const formatPhone = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 10);
    if (digits.length <= 3) return digits;
    if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const { error } = await updateProfile({
        firstName,
        lastName,
        phone: phone || undefined,
        homeStage: homeStage || undefined,
      });

      if (error) {
        throw error;
      }

      setSaveSuccess(true);
      setHasUnsavedChanges(false);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (error) {
      console.error('Error saving user data:', error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <CollapsibleSettingsSection
      title="Personal Information"
      subtitle="Update your profile details"
      icon={User}
      iconBgClass="bg-primary/10"
      iconColorClass="text-primary"
    >
      <div className="space-y-4">
        {/* Name Fields */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              First Name <span className="text-destructive">*</span>
            </label>
            <input
              type="text"
              value={firstName}
              onChange={(e) => {
                setFirstName(e.target.value);
                setHasUnsavedChanges(true);
              }}
              className="w-full min-h-[44px] px-3 py-2.5 border border-border rounded-lg bg-background focus:ring-2 focus:ring-ring focus:border-primary transition-colors"
              placeholder="John"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              Last Name <span className="text-destructive">*</span>
            </label>
            <input
              type="text"
              value={lastName}
              onChange={(e) => {
                setLastName(e.target.value);
                setHasUnsavedChanges(true);
              }}
              className="w-full min-h-[44px] px-3 py-2.5 border border-border rounded-lg bg-background focus:ring-2 focus:ring-ring focus:border-primary transition-colors"
              placeholder="Doe"
            />
          </div>
        </div>

        {/* Email (Read-only) */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-1.5">Email</label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="email"
              value={user.email || ''}
              disabled
              className="w-full min-h-[44px] pl-10 pr-10 py-2.5 border border-border rounded-lg bg-muted text-muted-foreground"
            />
            <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          </div>
        </div>

        {/* Phone */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-1.5">Phone Number</label>
          <div className="relative">
            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="tel"
              value={phone}
              onChange={(e) => {
                setPhone(formatPhone(e.target.value));
                setHasUnsavedChanges(true);
              }}
              className="w-full min-h-[44px] pl-10 pr-4 py-2.5 border border-border rounded-lg bg-background focus:ring-2 focus:ring-ring focus:border-primary transition-colors"
              placeholder="(555) 123-4567"
            />
          </div>
        </div>

        {/* Home Buying Stage */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-1.5">
            Home Buying Stage <span className="text-destructive">*</span>
          </label>
          <select
            value={homeStage}
            onChange={(e) => {
              setHomeStage(e.target.value as HomeStage);
              setHasUnsavedChanges(true);
            }}
            className="w-full min-h-[44px] px-3 py-2.5 border border-border rounded-lg bg-background focus:ring-2 focus:ring-ring focus:border-primary transition-colors appearance-none"
          >
            <option value="">Select your stage</option>
            {HOME_STAGE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* Unsaved Changes Warning */}
        {hasUnsavedChanges && (
          <div className="flex items-center gap-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <AlertCircle className="w-4 h-4 text-yellow-600 flex-shrink-0" />
            <p className="text-sm text-yellow-800">You have unsaved changes</p>
          </div>
        )}

        {/* Save Button */}
        <button
          onClick={handleSave}
          disabled={!hasUnsavedChanges || isSaving}
          className="w-full min-h-[48px] px-4 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 disabled:bg-muted disabled:text-muted-foreground disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 font-medium"
        >
          {isSaving ? (
            <>
              <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
              Saving...
            </>
          ) : saveSuccess ? (
            <>
              <Check className="w-4 h-4" />
              Saved!
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              Save Changes
            </>
          )}
        </button>
      </div>
    </CollapsibleSettingsSection>
  );
}

function CoBuyerManagementSection() {
  const { showSuccess, showError } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [pendingInvitation, setPendingInvitation] = useState<CoBuyerInvitation | null>(null);
  const [coBuyer, setCoBuyer] = useState<CoBuyer | null>(null);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);

  const loadData = async () => {
    setIsLoading(true);
    const [invitationResult, coBuyerResult] = await Promise.all([
      cobuyerService.getMyPendingInvitation(),
      cobuyerService.getMyCoBuyer(),
    ]);
    if (invitationResult.success) setPendingInvitation(invitationResult.data || null);
    if (coBuyerResult.success) setCoBuyer(coBuyerResult.data || null);
    setIsLoading(false);
  };

  useEffect(() => { loadData(); }, []);

  const handleResend = async () => {
    if (!pendingInvitation) return;
    setIsResending(true);
    const result = await cobuyerService.resendInvitation(pendingInvitation.id);
    setIsResending(false);
    if (result.success) {
      showSuccess('Invitation resent');
      loadData();
    } else {
      showError(result.error || 'Failed to resend');
    }
  };

  const handleCancel = async () => {
    if (!pendingInvitation) return;
    setIsCancelling(true);
    const result = await cobuyerService.cancelInvitation(pendingInvitation.id);
    setIsCancelling(false);
    if (result.success) {
      showSuccess('Invitation cancelled');
      setPendingInvitation(null);
    } else {
      showError(result.error || 'Failed to cancel');
    }
  };

  const handleRemoveCoBuyer = async () => {
    if (!coBuyer) return;
    setIsRemoving(true);
    const result = await cobuyerService.removeCoBuyer(coBuyer.id);
    setIsRemoving(false);
    if (result.success) {
      showSuccess('Co-buyer removed');
      setCoBuyer(null);
    } else {
      showError(result.error || 'Failed to remove');
    }
  };

  const coBuyerState = coBuyer ? 'active' : pendingInvitation ? 'pending' : 'none';
  const timeRemaining = pendingInvitation ? cobuyerService.getTimeRemaining(pendingInvitation.expires_at) : '';

  return (
    <CollapsibleSettingsSection
      title="Co-Buyer"
      subtitle="Share with a partner"
      icon={Users}
      iconBgClass="bg-primary/10"
      iconColorClass="text-primary"
      defaultExpanded={false}
    >
      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      ) : coBuyerState === 'none' ? (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">Invite a partner to collaborate on your home buying journey.</p>
          <button onClick={() => setShowInviteModal(true)} className="w-full min-h-[48px] px-4 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors flex items-center justify-center gap-2 font-medium">
            <Send className="w-4 h-4" />Invite Co-Buyer
          </button>
          <button onClick={() => setShowInfo(!showInfo)} className="w-full text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center justify-center gap-1">
            Learn more<ChevronDown className={`w-4 h-4 transition-transform ${showInfo ? 'rotate-180' : ''}`} />
          </button>
          {showInfo && (
            <div className="p-4 bg-muted rounded-lg space-y-3 animate-fade-in">
              <div className="flex items-start gap-2"><Check className="w-4 h-4 text-primary mt-0.5" /><p className="text-sm text-muted-foreground">View and edit all shared data</p></div>
              <div className="flex items-start gap-2"><Check className="w-4 h-4 text-primary mt-0.5" /><p className="text-sm text-muted-foreground">Receive notifications about activity</p></div>
              <div className="flex items-start gap-2"><Check className="w-4 h-4 text-primary mt-0.5" /><p className="text-sm text-muted-foreground">Collaborate in real-time</p></div>
            </div>
          )}
        </div>
      ) : coBuyerState === 'pending' && pendingInvitation ? (
        <div className="space-y-4">
          <div className="flex items-start gap-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <Clock className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm font-medium text-yellow-900">Invitation Pending</p>
              <p className="text-sm text-yellow-800 mt-0.5">{pendingInvitation.invitee_email}</p>
              <p className="text-xs text-yellow-700 mt-1">Expires in {timeRemaining}</p>
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={handleResend} disabled={isResending} className="flex-1 min-h-[44px] px-4 py-2.5 border border-border text-foreground rounded-lg hover:bg-muted transition-colors text-sm font-medium disabled:opacity-50">
              {isResending ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : 'Resend'}
            </button>
            <button onClick={handleCancel} disabled={isCancelling} className="flex-1 min-h-[44px] px-4 py-2.5 border border-destructive/30 text-destructive rounded-lg hover:bg-destructive/5 transition-colors text-sm font-medium disabled:opacity-50">
              {isCancelling ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : 'Cancel'}
            </button>
          </div>
        </div>
      ) : coBuyer ? (
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
            <div className="w-10 h-10 bg-muted-foreground/20 rounded-full flex items-center justify-center"><User className="w-5 h-5 text-muted-foreground" /></div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-sm font-medium text-foreground">{coBuyer.profile?.first_name} {coBuyer.profile?.last_name || coBuyer.profile?.email || 'Co-buyer'}</p>
                <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded-full text-xs font-medium">Active</span>
              </div>
              <p className="text-xs text-muted-foreground">{coBuyer.profile?.email}</p>
            </div>
          </div>
          <button onClick={handleRemoveCoBuyer} disabled={isRemoving} className="w-full min-h-[44px] px-4 py-2.5 border border-destructive/30 text-destructive rounded-lg hover:bg-destructive/5 transition-colors text-sm font-medium disabled:opacity-50">
            {isRemoving ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : 'Remove Co-Buyer'}
          </button>
        </div>
      ) : null}
      {showInviteModal && <InviteModal onClose={() => setShowInviteModal(false)} onSuccess={() => { setShowInviteModal(false); loadData(); }} />}
    </CollapsibleSettingsSection>
  );
}

function InviteModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const { showSuccess, showError } = useToast();
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);

  const handleSend = async () => {
    if (!email || !email.includes('@')) {
      showError('Please enter a valid email');
      return;
    }
    setIsSending(true);
    const result = await cobuyerService.sendInvitation(email, message || undefined);
    setIsSending(false);
    if (result.success) {
      showSuccess('Invitation sent!');
      onSuccess();
    } else {
      showError(result.error || 'Failed to send invitation');
    }
  };

  return (
    <div className="fixed inset-0 bg-foreground/50 flex items-end md:items-center justify-center z-[60]">
      <div className="bg-background rounded-t-2xl md:rounded-2xl w-full max-w-md md:mx-4 p-5 animate-slide-in md:animate-fade-in">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-foreground">Invite Co-Buyer</h3>
          <button onClick={onClose} className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-muted transition-colors"><X className="w-5 h-5 text-muted-foreground" /></button>
        </div>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Email Address <span className="text-destructive">*</span></label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full min-h-[44px] px-3 py-2.5 border border-border rounded-lg bg-background focus:ring-2 focus:ring-ring focus:border-primary transition-colors" placeholder="partner@example.com" />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Message (Optional)</label>
            <textarea value={message} onChange={(e) => setMessage(e.target.value)} maxLength={200} rows={3} className="w-full px-3 py-2.5 border border-border rounded-lg bg-background focus:ring-2 focus:ring-ring focus:border-primary transition-colors resize-none" placeholder="Add a personal note..." />
            <p className="text-xs text-muted-foreground text-right mt-1">{message.length}/200</p>
          </div>
          <p className="text-xs text-muted-foreground">Invitation expires in 48 hours. Co-buyer will have full access.</p>
          <div className="flex gap-3 pt-2">
            <button onClick={onClose} className="flex-1 min-h-[48px] px-4 py-3 border border-border text-foreground rounded-lg hover:bg-muted transition-colors font-medium">Cancel</button>
            <button onClick={handleSend} disabled={!email || isSending} className="flex-1 min-h-[48px] px-4 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 disabled:bg-muted disabled:text-muted-foreground disabled:cursor-not-allowed transition-colors font-medium flex items-center justify-center gap-2">
              {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Send className="w-4 h-4" />Send</>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function PrivacySecuritySection() {
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  return (
    <CollapsibleSettingsSection
      title="Privacy & Security"
      subtitle="Manage your data"
      icon={Shield}
      iconBgClass="bg-primary/10"
      iconColorClass="text-primary"
      defaultExpanded={false}
    >
      <div className="space-y-4">
        {/* Privacy Info */}
        <div className="p-4 bg-muted rounded-lg">
          <p className="text-sm text-muted-foreground">
            Your data is encrypted and never sold. You have full control over your information.
          </p>
          <a 
            href="/privacy" 
            className="inline-flex items-center gap-1 text-sm text-primary hover:text-primary/80 font-medium mt-2 transition-colors"
          >
            Privacy Policy
            <ChevronRight className="w-4 h-4" />
          </a>
        </div>

        {/* Delete Account */}
        <div className="p-4 border-2 border-destructive/20 bg-destructive/5 rounded-lg">
          <h3 className="text-sm font-semibold text-destructive mb-1">Danger Zone</h3>
          <p className="text-sm text-muted-foreground mb-3">
            Permanently delete your account and all data.
          </p>
          <button
            onClick={() => setShowDeleteModal(true)}
            className="min-h-[44px] px-4 py-2.5 bg-destructive text-destructive-foreground rounded-lg hover:bg-destructive/90 transition-colors flex items-center gap-2 text-sm font-medium"
          >
            <AlertCircle className="w-4 h-4" />
            Delete Account
          </button>
        </div>
      </div>

      {showDeleteModal && (
        <DeleteAccountModal onClose={() => setShowDeleteModal(false)} />
      )}
    </CollapsibleSettingsSection>
  );
}

function DeleteAccountModal({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState(1);
  const [confirmText, setConfirmText] = useState('');

  return (
    <div className="fixed inset-0 bg-foreground/50 flex items-end md:items-center justify-center z-[60]">
      <div className="bg-background rounded-t-2xl md:rounded-2xl w-full max-w-md md:mx-4 p-5 animate-slide-in md:animate-fade-in">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 bg-destructive/10 rounded-full flex items-center justify-center">
            <AlertCircle className="w-6 h-6 text-destructive" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">Delete Account</h3>
        </div>

        {step === 1 && (
          <div className="space-y-4">
            <div className="p-4 bg-destructive/5 border border-destructive/20 rounded-lg">
              <p className="text-sm font-medium text-destructive mb-2">This cannot be undone!</p>
              <ul className="space-y-1 text-sm text-muted-foreground">
                <li>• All saved homes deleted</li>
                <li>• Progress and plans lost</li>
                <li>• Co-buyer access revoked</li>
              </ul>
            </div>

            <div>
              <p className="text-sm text-muted-foreground mb-2">
                Type <strong className="text-foreground">DELETE</strong> to confirm:
              </p>
              <input
                type="text"
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2.5 border border-border rounded-lg bg-background focus:ring-2 focus:ring-ring focus:border-destructive transition-colors"
                placeholder="DELETE"
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={onClose}
                className="flex-1 min-h-[48px] px-4 py-3 border border-border text-foreground rounded-lg hover:bg-muted transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                onClick={() => setStep(2)}
                disabled={confirmText !== 'DELETE'}
                className="flex-1 min-h-[48px] px-4 py-3 bg-destructive text-destructive-foreground rounded-lg hover:bg-destructive/90 disabled:bg-muted disabled:text-muted-foreground disabled:cursor-not-allowed transition-colors font-medium"
              >
                Continue
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Enter the confirmation code sent to your email.
            </p>

            <input
              type="text"
              className="w-full min-h-[44px] px-3 py-2.5 border border-border rounded-lg bg-background focus:ring-2 focus:ring-ring focus:border-destructive transition-colors"
              placeholder="Confirmation code"
            />

            <div className="flex gap-3 pt-2">
              <button
                onClick={onClose}
                className="flex-1 min-h-[48px] px-4 py-3 border border-border text-foreground rounded-lg hover:bg-muted transition-colors font-medium"
              >
                Cancel
              </button>
              <button className="flex-1 min-h-[48px] px-4 py-3 bg-destructive text-destructive-foreground rounded-lg hover:bg-destructive/90 transition-colors font-medium">
                Delete Account
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
