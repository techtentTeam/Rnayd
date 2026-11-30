import { useState, useEffect, useCallback, useRef } from 'react';
import { SupporterProfileData } from '../components/SupporterPortal/supporterMockData';
import {
  markKnownSupporterAccount,
  readGhostModeStorage,
  readKnownSupporterAccount,
  writeGhostModeStorage,
} from '../lib/supporterStorageSync';
import { governanceAuthService, type SovereignPortalProfile } from '../services/governanceAuthService';
import { useSovereignEmailAuth } from './useSovereignEmailAuth';
import { translations } from '../lib/i18n';
import { Language } from '../types';

export const LOCAL_STORAGE_DRAFT_KEY = 'noor_alamani_supporter_registration_draft_v1';

export interface SupporterRegistrationFormData {
  fullName: string;
  email: string;
  password: string;
  titleRole: string;
  country: string;
  supporterCategory: string;
  contentCategory: string;
  platform: string;
  isGhostMode: boolean;
  agreedToTwoChannelsSponsorship: boolean;
  agreedToNonMonetaryCharter: boolean;
  mainRegion: string;
  publicChannelName: string;
}

interface UseSupporterRegistrationProps {
  isAr: boolean;
  lang?: Language;
  supporterProfile: SupporterProfileData;
  onLoginSuccess: () => void;
  onUpdateProfile?: (updated: Partial<SupporterProfileData>) => void;
}

export function useSupporterRegistration({
  isAr,
  lang,
  supporterProfile,
  onLoginSuccess,
  onUpdateProfile,
}: UseSupporterRegistrationProps) {
  const effectiveLang: Language = lang || (isAr ? 'ar' : 'en');
  const t = translations[effectiveLang] || translations.en;
  const knownSupporter = readKnownSupporterAccount();
  const [authMode, setAuthMode] = useState<'LOGIN' | 'REGISTER'>(() =>
    knownSupporter ? 'LOGIN' : 'REGISTER'
  );
  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState<SupporterRegistrationFormData>({
    fullName: supporterProfile.name || '',
    email: supporterProfile.email || '',
    password: '',
    titleRole: supporterProfile.titleRole || '',
    country: supporterProfile.country || (isAr ? 'فلسطين' : 'Palestine'),
    supporterCategory: supporterProfile.supporterCategory || (isAr ? 'شخصية عامة' : 'Public Figure'),
    contentCategory: supporterProfile.contentCategory || (isAr ? 'إنساني وإغاثي' : 'Humanitarian & Relief'),
    platform: supporterProfile.platform || 'YouTube',
    isGhostMode: readGhostModeStorage(),
    agreedToTwoChannelsSponsorship: true,
    agreedToNonMonetaryCharter: true,
    mainRegion: supporterProfile.mainRegion || '',
    publicChannelName: supporterProfile.publicChannelName || '',
  });

  const [loginEmail, setLoginEmail] = useState(() => knownSupporter?.email || '');
  const [loginCode, setLoginCode] = useState('');

  const [saveDraftStatus, setSaveDraftStatus] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const pendingDraftSnapshotRef = useRef<SupporterRegistrationFormData | null>(null);

  // Restore draft on mount (never restore passwords)
  useEffect(() => {
    try {
      const savedDraft = localStorage.getItem(LOCAL_STORAGE_DRAFT_KEY);
      if (savedDraft) {
        const parsed = JSON.parse(savedDraft);
        if (parsed && typeof parsed === 'object') {
          const { password: _ignored, ...safeRest } = parsed as Partial<SupporterRegistrationFormData>;
          setFormData((prev) => ({ ...prev, ...safeRest }));
        }
      }
    } catch (error) {
      console.error('Error in Noor Al-Amani Module (useSupporterRegistration):', error);
    }
  }, []);

  const handleUpdateFormField = useCallback(<K extends keyof SupporterRegistrationFormData>(
    field: K,
    value: SupporterRegistrationFormData[K]
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setValidationError(null);
  }, []);

  const toggleShowPassword = useCallback(() => {
    setShowPassword((prev) => !prev);
  }, []);

  // Save Draft to localStorage (omitting password)
  const handleSaveDraftLater = useCallback(() => {
    try {
      const { password: _omit, ...draftWithoutPassword } = formData;
      localStorage.setItem(LOCAL_STORAGE_DRAFT_KEY, JSON.stringify(draftWithoutPassword));
      setSaveDraftStatus(t.supAuthDraftSaved);
      setTimeout(() => setSaveDraftStatus(null), 4000);
    } catch (error) {
      console.error('Error saving draft:', error);
      setValidationError(t.supAuthDraftError);
    }
  }, [formData, t]);

  const applyAuthenticatedProfile = useCallback(
    (profile: SovereignPortalProfile, sourceData?: SupporterRegistrationFormData | null) => {
      const meta = (profile.metadata || {}) as Record<string, unknown>;
      const isGhost =
        sourceData !== undefined && sourceData !== null
          ? Boolean(sourceData.isGhostMode)
          : Boolean(meta.isGhostMode);
      writeGhostModeStorage(isGhost);
      if (onUpdateProfile) {
        onUpdateProfile({
          name: profile.name || sourceData?.fullName || supporterProfile.name,
          email: profile.email,
          titleRole:
            profile.titleRole ||
            sourceData?.titleRole ||
            (typeof meta.supporterCategory === 'string' ? meta.supporterCategory : undefined) ||
            (isAr ? 'كفيل إنساني معتمد' : 'Verified Humanitarian Sponsor'),
          country: sourceData?.country || (typeof meta.country === 'string' ? meta.country : supporterProfile.country),
          supporterCategory:
            sourceData?.supporterCategory ||
            (typeof meta.supporterCategory === 'string' ? meta.supporterCategory : supporterProfile.supporterCategory),
          contentCategory:
            sourceData?.contentCategory ||
            (typeof meta.contentCategory === 'string' ? meta.contentCategory : supporterProfile.contentCategory),
          platform: sourceData?.platform || (typeof meta.platform === 'string' ? meta.platform : supporterProfile.platform),
          mainRegion:
            profile.mainRegion ||
            sourceData?.mainRegion ||
            sourceData?.country ||
            (isAr ? 'الشرق الأوسط' : 'Middle East'),
          publicChannelName:
            sourceData?.publicChannelName ||
            (typeof meta.publicChannelName === 'string' ? meta.publicChannelName : undefined) ||
            (isAr ? 'منبر الكفالة الموحد' : 'Unified Sponsorship Voice'),
        });
      }
      markKnownSupporterAccount(profile.email, profile.name || sourceData?.fullName);
      try {
        localStorage.removeItem(LOCAL_STORAGE_DRAFT_KEY);
      } catch {
        // Ignore cleanup restrictions
      }
      onLoginSuccess();
    },
    [isAr, onLoginSuccess, onUpdateProfile, supporterProfile]
  );

  const emailAuth = useSovereignEmailAuth({
    role: 'SUPPORTER',
    lang: effectiveLang,
    onEmailVerified: (profile) => {
      const snapshot = pendingDraftSnapshotRef.current;
      pendingDraftSnapshotRef.current = null;
      applyAuthenticatedProfile(profile, snapshot);
    },
    onPasswordResetDone: (resetEmail) => {
      setAuthMode('LOGIN');
      setValidationError(null);
      if (resetEmail) {
        setLoginEmail(resetEmail);
      }
      setLoginCode('');
    },
  });

  // Submit Registration through SSOT server pipeline
  const handleRegisterSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (isSubmitting) return;
      setValidationError(null);

      const cleanName = formData.fullName.trim();
      const cleanEmail = formData.email.trim().toLowerCase();
      const rawPassword = formData.password;

      if (cleanName.length < 2) {
        setValidationError(t.csAuthErrName);
        return;
      }
      if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        setValidationError(t.csAuthErrEmail);
        return;
      }
      if (rawPassword.length < 8) {
        setValidationError(t.csAuthErrPassword);
        return;
      }
      if (!formData.agreedToTwoChannelsSponsorship) {
        setValidationError(t.supAuthErrTwoChannels);
        return;
      }
      if (!formData.agreedToNonMonetaryCharter) {
        setValidationError(t.supAuthErrCharter);
        return;
      }

      setIsSubmitting(true);
      try {
        const res = await governanceAuthService.registerAccount({
          role: 'SUPPORTER',
          name: cleanName,
          email: cleanEmail,
          password: rawPassword,
          covenantAccepted: true,
          titleRole: formData.titleRole.trim() || formData.supporterCategory,
          mainRegion: formData.mainRegion.trim() || formData.country,
          metadata: {
            country: formData.country,
            supporterCategory: formData.supporterCategory,
            contentCategory: formData.contentCategory,
            platform: formData.platform,
            publicChannelName: formData.publicChannelName,
            isGhostMode: formData.isGhostMode,
          },
          lang: effectiveLang,
        });

        if (res.verificationRequired) {
          pendingDraftSnapshotRef.current = { ...formData };
          emailAuth.openVerificationGate({
            role: 'SUPPORTER',
            email: res.profile?.email || cleanEmail,
            deliveryChannel: res.deliveryChannel,
            devPreview: res.devPreview,
          });
          return;
        }

        if (!res.success || !res.profile) {
          if (
            res.errorCode === 'HTTP_429' ||
            res.errorCode === 'Too Many Requests' ||
            res.errorCode === 'RATE_LIMITED'
          ) {
            setValidationError(t.authErrRateLimited);
          } else if (res.errorCode === 'ACCOUNT_ALREADY_EXISTS') {
            setValidationError(t.csAuthErrDuplicateEmail);
          } else if (
            res.errorCode === 'WEAK_PASSWORD' ||
            res.errorCode === 'COMMON_PASSWORD' ||
            res.errorCode === 'PASSWORD_TOO_LONG'
          ) {
            setValidationError(t.csAuthErrPassword);
          } else if (res.errorCode === 'INVALID_EMAIL') {
            setValidationError(t.csAuthErrEmail);
          } else {
            setValidationError(t.csAuthErrServer);
          }
          return;
        }

        applyAuthenticatedProfile(res.profile, formData);
      } finally {
        setIsSubmitting(false);
      }
    },
    [applyAuthenticatedProfile, effectiveLang, emailAuth, formData, isSubmitting, t]
  );

  // Submit Login through SSOT server pipeline
  const handleLoginSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (isSubmitting) return;
      setValidationError(null);

      const normalizedEmail = loginEmail.trim().toLowerCase();
      const rawPwd = loginCode;
      if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        setValidationError(t.csAuthErrEmail);
        return;
      }
      if (rawPwd.length < 8) {
        setValidationError(t.csAuthErrPassword);
        return;
      }

      setIsSubmitting(true);
      try {
        const res = await governanceAuthService.loginAccount({
          role: 'SUPPORTER',
          email: normalizedEmail,
          password: rawPwd,
        });

        if (res.verificationRequired || res.errorCode === 'EMAIL_NOT_VERIFIED') {
          emailAuth.openVerificationGate({ role: 'SUPPORTER', email: normalizedEmail }, 0);
          return;
        }

        if (!res.success || !res.profile) {
          if (res.errorCode === 'ACCOUNT_LOCKED') {
            setValidationError(t.authErrAccountLocked);
          } else if (
            res.errorCode === 'HTTP_429' ||
            res.errorCode === 'Too Many Requests' ||
            res.errorCode === 'RATE_LIMITED'
          ) {
            setValidationError(t.authErrRateLimited);
          } else if (res.errorCode === 'INVALID_CREDENTIALS') {
            setValidationError(t.csAuthErrInvalidCreds);
          } else {
            setValidationError(t.csAuthErrServer);
          }
          return;
        }

        applyAuthenticatedProfile(res.profile, null);
      } finally {
        setIsSubmitting(false);
      }
    },
    [applyAuthenticatedProfile, emailAuth, isSubmitting, loginCode, loginEmail, t]
  );

  const switchAuthMode = useCallback((mode: 'LOGIN' | 'REGISTER') => {
    setAuthMode(mode);
    if (mode === 'LOGIN' && !loginEmail.trim() && formData.email.trim()) {
      setLoginEmail(formData.email.trim());
    }
    setValidationError(null);
  }, [formData.email, loginEmail]);

  return {
    authMode,
    switchAuthMode,
    formData,
    handleUpdateFormField,
    loginEmail,
    setLoginEmail,
    loginCode,
    setLoginCode,
    showPassword,
    toggleShowPassword,
    saveDraftStatus,
    validationError,
    isSubmitting,
    handleSaveDraftLater,
    handleRegisterSubmit,
    handleLoginSubmit,
    emailAuth,
    effectiveLang,
  };
}
