import { useState, useEffect, useCallback } from 'react';
import { SupporterProfileData } from '../components/SupporterPortal/supporterMockData';

export const LOCAL_STORAGE_DRAFT_KEY = 'noor_alamani_supporter_registration_draft_v1';

export interface SupporterRegistrationFormData {
  fullName: string;
  email: string;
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
  supporterProfile: SupporterProfileData;
  onLoginSuccess: () => void;
  onUpdateProfile?: (updated: Partial<SupporterProfileData>) => void;
}

export function useSupporterRegistration({
  isAr,
  supporterProfile,
  onLoginSuccess,
  onUpdateProfile,
}: UseSupporterRegistrationProps) {
  const [authMode, setAuthMode] = useState<'LOGIN' | 'REGISTER'>('REGISTER');

  const [formData, setFormData] = useState<SupporterRegistrationFormData>({
    fullName: supporterProfile.name || '',
    email: supporterProfile.email || '',
    titleRole: supporterProfile.titleRole || '',
    country: supporterProfile.country || (isAr ? 'فلسطين' : 'Palestine'),
    supporterCategory: supporterProfile.supporterCategory || (isAr ? 'شخصية عامة' : 'Public Figure'),
    contentCategory: supporterProfile.contentCategory || (isAr ? 'إنساني وإغاثي' : 'Humanitarian & Relief'),
    platform: supporterProfile.platform || 'YouTube',
    isGhostMode: false,
    agreedToTwoChannelsSponsorship: true,
    agreedToNonMonetaryCharter: true,
    mainRegion: supporterProfile.mainRegion || '',
    publicChannelName: supporterProfile.publicChannelName || '',
  });

  const [loginEmail, setLoginEmail] = useState('');
  const [loginCode, setLoginCode] = useState('');

  const [saveDraftStatus, setSaveDraftStatus] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Restore draft on mount
  useEffect(() => {
    try {
      const savedDraft = localStorage.getItem(LOCAL_STORAGE_DRAFT_KEY);
      if (savedDraft) {
        const parsed = JSON.parse(savedDraft);
        setFormData((prev) => ({ ...prev, ...parsed }));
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
  }, []);

  // Save Draft to localStorage
  const handleSaveDraftLater = useCallback(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_DRAFT_KEY, JSON.stringify(formData));
      setSaveDraftStatus(
        isAr
          ? 'تم حفظ البيانات مؤقتاً بنجاح. يمكنك المتابعة في أي وقت لاحقاً.'
          : 'Draft saved successfully. You can resume anytime.'
      );
      setTimeout(() => setSaveDraftStatus(null), 4000);
    } catch (error) {
      console.error('Error saving draft:', error);
      setValidationError(isAr ? 'تعذر حفظ المسودة محلياً' : 'Could not save draft locally');
    }
  }, [formData, isAr]);

  // Submit Registration
  const handleRegisterSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (!formData.fullName.trim()) {
      setValidationError(isAr ? 'يرجى كتابة الاسم الكامل أو الصفة الإنسانية.' : 'Please enter your full name or title.');
      return;
    }
    if (!formData.email.trim() || !formData.email.includes('@')) {
      setValidationError(isAr ? 'يرجى كتابة بريد إلكتروني صحيح.' : 'Please enter a valid email address.');
      return;
    }
    if (!formData.agreedToTwoChannelsSponsorship) {
      setValidationError(
        isAr
          ? 'تتطلب صفة الكفيل الالتزام بتبنّي قناتين ميدانيتين على الأقل.'
          : 'Sponsor status requires commitment to adopt at least two field channels.'
      );
      return;
    }
    if (!formData.agreedToNonMonetaryCharter) {
      setValidationError(
        isAr
          ? 'يرجى الإقرار بميثاق المنصة: عدم جمع أموال أو تبرعات مالية على المنصة.'
          : 'Please acknowledge the non-monetary charter.'
      );
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      if (onUpdateProfile) {
        onUpdateProfile({
          name: formData.fullName,
          email: formData.email,
          titleRole: formData.titleRole || formData.supporterCategory || (isAr ? 'كفيل إنساني معتمد' : 'Verified Humanitarian Sponsor'),
          country: formData.country,
          supporterCategory: formData.supporterCategory,
          contentCategory: formData.contentCategory,
          platform: formData.platform,
          mainRegion: formData.mainRegion || formData.country || (isAr ? 'الشرق الأوسط' : 'Middle East'),
          publicChannelName: formData.publicChannelName || (isAr ? 'منبر الكفالة الموحد' : 'Unified Sponsorship Voice'),
        });
      }
      try {
        localStorage.removeItem(LOCAL_STORAGE_DRAFT_KEY);
      } catch (error) {
        console.error('Error clearing registration draft:', error);
      }
      setIsSubmitting(false);
      onLoginSuccess();
    }, 600);
  }, [formData, isAr, onLoginSuccess, onUpdateProfile]);

  // Submit Login
  const handleLoginSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (!loginEmail.trim()) {
      setValidationError(isAr ? 'يرجى كتابة البريد الإلكتروني المسجل.' : 'Please enter registered email.');
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      onLoginSuccess();
    }, 500);
  }, [isAr, loginEmail, onLoginSuccess]);

  const switchAuthMode = useCallback((mode: 'LOGIN' | 'REGISTER') => {
    setAuthMode(mode);
    setValidationError(null);
  }, []);

  return {
    authMode,
    switchAuthMode,
    formData,
    handleUpdateFormField,
    loginEmail,
    setLoginEmail,
    loginCode,
    setLoginCode,
    saveDraftStatus,
    validationError,
    isSubmitting,
    handleSaveDraftLater,
    handleRegisterSubmit,
    handleLoginSubmit,
  };
}
