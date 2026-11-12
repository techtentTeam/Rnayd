import { useState, useCallback, useMemo } from 'react';
import { Publisher, Language, VerificationQueueItem } from '../types';
import { translations } from '../lib/i18n';
import { supervisorLinksService } from '../services/supervisorLinksService';
import { useFairEngine } from './useFairEngine';
import {
  PublisherFormData,
  INITIAL_PUBLISHER_FORM_DATA,
  validatePublisherForm,
  buildRegisteredPublisher,
} from '../services/publisherValidationService';
import { createOwnerDevMockProfile } from '../services/publisherDevProfiles';
import { normalizeArabicText } from '../lib/contentCategorySearch';
import { eventBus } from '../services/eventBus';

// Re-export type for consumers (e.g. PublisherRegisterForm)
export type { PublisherFormData };

interface UsePublisherPortalLogicProps {
  publishers: Publisher[];
  setPublishers: React.Dispatch<React.SetStateAction<Publisher[]>>;
  setVerificationQueue?: React.Dispatch<React.SetStateAction<VerificationQueueItem[]>>;
  lang: Language;
}

/**
 * SOVEREIGN PUBLISHER PORTAL LOGIC HOOK
 * Orchestrates publisher authentication, channel portfolio switching,
 * form state management, and sovereign submission flows.
 *
 * Decomposed under Protocol 18 (Dumb UI Decoupling) & Protocol 43 (Loose Coupling).
 */
export function usePublisherPortalLogic({
  publishers,
  setPublishers,
  setVerificationQueue,
  lang,
}: UsePublisherPortalLogicProps) {
  const { calculateScore, calculateTrust } = useFairEngine(publishers);
  const t = translations[lang];
  const isAr = lang === 'ar';

  // 1. Session & Navigation States
  const [authMode, setAuthMode] = useState<'OVERVIEW' | 'LOGIN' | 'REGISTER'>('OVERVIEW');
  const [isPublisherLoggedIn, setIsPublisherLoggedIn] = useState(false);
  const [loggedInPublisher, setLoggedInPublisher] = useState<Publisher | null>(null);
  const [activeChannelId, setActiveChannelId] = useState<string | null>(null);

  // 2. Multi-Channel Portfolio (Max 3 Channels per Owner)
  const publisherChannels = useMemo(() => {
    if (!loggedInPublisher) return [];
    const ownerId = loggedInPublisher.ownerIdentityId?.trim();
    const email = loggedInPublisher.contactEmail?.toLowerCase().trim();
    const phone = loggedInPublisher.contactPhone?.trim();

    const matched = publishers.filter((p) => {
      if (p.id === loggedInPublisher.id) return true;
      if (ownerId && p.ownerIdentityId && p.ownerIdentityId === ownerId) return true;
      if (email && p.contactEmail && p.contactEmail.toLowerCase().trim() === email) return true;
      if (phone && p.contactPhone && p.contactPhone.trim() === phone) return true;
      return false;
    });

    if (!matched.some((p) => p.id === loggedInPublisher.id)) {
      matched.unshift(loggedInPublisher);
    }
    return matched.slice(0, 3);
  }, [loggedInPublisher, publishers]);

  const activeChannel = useMemo(() => {
    if (!loggedInPublisher) return null;
    if (activeChannelId) {
      const found = publisherChannels.find((c) => c.id === activeChannelId);
      if (found) return found;
    }
    return loggedInPublisher;
  }, [activeChannelId, loggedInPublisher, publisherChannels]);

  const setActiveChannel = useCallback((channel: Publisher) => {
    setActiveChannelId(channel.id);
    setLoggedInPublisher(channel);
  }, []);

  // 3. Login State
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginAccessCode, setLoginAccessCode] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginSuccessMsg, setLoginSuccessMsg] = useState<string | null>(null);

  // 4. Registration Form State
  const [submittedSuccess, setSubmittedSuccess] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<PublisherFormData>(INITIAL_PUBLISHER_FORM_DATA);

  // 5. Dev Bypass Quick Access
  const [showOwnerDevModal, setShowOwnerDevModal] = useState(false);

  const handleOwnerQuickLogin = useCallback(
    (role: 'OWNER' | 'VERIFIED_LEAD' | 'GAZA_PILOT' = 'OWNER') => {
      const ownerPub = createOwnerDevMockProfile(role, isAr, t.defaultLocationGaza);
      setIsPublisherLoggedIn(true);
      setLoggedInPublisher(ownerPub);
      setLoginSuccessMsg(
        isAr
          ? `👑 تم تفعيل جلسة (${ownerPub.name}) بنجاح! وضع الوصول المباشر مفعل للتطوير.`
          : `👑 Session (${ownerPub.name}) activated! Direct dev access enabled.`
      );
      setAuthMode('OVERVIEW');
      setShowOwnerDevModal(false);
      setTimeout(() => {
        setLoginSuccessMsg(null);
      }, 3500);
    },
    [isAr, t.defaultLocationGaza]
  );

  // 6. Handle Publisher Login
  const handleLoginSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      setLoginError(null);

      const rawQuery = loginIdentifier.trim();
      if (!rawQuery) {
        setLoginError(
          isAr ? 'يرجى إدخال البريد الإلكتروني أو اسم القناة' : 'Please enter email or channel name'
        );
        return;
      }

      const queryLower = rawQuery.toLowerCase();
      const queryNorm = normalizeArabicText(rawQuery);

      const matched = publishers.find(
        (p) =>
          p.contactEmail?.toLowerCase() === queryLower ||
          normalizeArabicText(p.name).includes(queryNorm) ||
          p.externalUrl.toLowerCase().includes(queryLower)
      );

      if (matched) {
        setIsPublisherLoggedIn(true);
        setLoggedInPublisher(matched);
        setLoginSuccessMsg(
          isAr
            ? `تم تسجيل الدخول بنجاح! مرحباً بك في لوحة تحكم القناة الميدانية: ${matched.name}`
            : `Login successful! Welcome to publisher portal: ${matched.name}`
        );
        setTimeout(() => {
          setAuthMode('OVERVIEW');
          setLoginSuccessMsg(null);
        }, 2000);
      } else {
        setLoginError(
          isAr
            ? 'لم يتم العثور على أي قناة أو حساب مسجل بهذه البيانات. يرجى التحقق من صحة المدخلات أو الضغط على "فتح حساب جديد" لتسجيل قناتك رسمياً في المنظومة.'
            : 'No registered channel or account found with these credentials. Please verify your inputs or click "Register" to register your channel officially.'
        );
      }
    },
    [isAr, loginIdentifier, publishers]
  );

  // 7. Handle Registration Submit with Sovereign Verification Pipeline
  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setFormError(null);

      // Perform isolated validation through publisherValidationService
      const validation = validatePublisherForm(formData, publishers, isAr);
      if (!validation.isValid || !validation.cleanData) {
        setFormError(validation.error);
        return;
      }

      const clean = validation.cleanData;
      setIsSubmitting(true);

      try {
        // Direct integration with Supervisor Links Service
        await supervisorLinksService.submitNomination({
          supporterId: clean.email || clean.phone || `PUB-${Date.now()}`,
          supporterName: clean.name,
          nomineeName: clean.name,
          targetUrl: clean.url,
          notes: `طلب إدراج قناة ميدانية جديد - الموقع: ${clean.location} | المنصة: ${formData.platform}`,
        });

        // Construct standardized entity and calculate fairness/trust scores
        const tempPub = buildRegisteredPublisher(
          formData,
          clean,
          isAr,
          t.verificationPendingSubscribers
        );
        const calculatedTrust = calculateTrust(tempPub);
        const calculatedFair = calculateScore(tempPub);

        const newPub: Publisher = {
          ...tempPub,
          trustScore: calculatedTrust,
          fairScore: calculatedFair,
        };

        setPublishers((prev) => [newPub, ...prev]);

        // Protocol 12 (Field Verification & Evidence Gateways):
        // Automatically link submitted publisher to the sovereign VerificationQueue
        const queueItem: VerificationQueueItem = {
          id: `vq-${newPub.id}`,
          publisherId: newPub.id,
          publisherName: newPub.name,
          phoneVerified: Boolean(clean.phone && clean.phone.trim().length > 6),
          emailVerified: Boolean(clean.email && clean.email.includes('@')),
          channelUrlValid: Boolean(clean.url && clean.url.startsWith('https://')),
          dataCompletenessScore: newPub.dataCompletenessScore || 75,
          reviewStatus: 'PENDING',
          submittedAt: new Date().toISOString(),
          evidenceLinks: clean.evidenceLink ? [clean.evidenceLink] : undefined,
          fieldProofType: clean.fieldProofType || formData.fieldProofType,
          evidenceNotes: clean.evidenceNotes || formData.evidenceNotes,
        };

        if (setVerificationQueue) {
          setVerificationQueue((prev) => [queueItem, ...prev]);
        }

        eventBus.publish('VERIFICATION_REQUEST_ADDED', {
          id: queueItem.id,
          publisherName: queueItem.publisherName,
        });

        setSubmittedSuccess(true);
        setIsPublisherLoggedIn(true);
        setLoggedInPublisher(newPub);

        setFormData(INITIAL_PUBLISHER_FORM_DATA);

        setTimeout(() => {
          setSubmittedSuccess(false);
          setAuthMode('OVERVIEW');
        }, 4000);
      } catch (err) {
        console.error('Error submitting channel listing:', err);
        setFormError(
          isAr
            ? 'حدث خطأ أثناء معالجة الطلب، يرجى المحاولة مرة أخرى'
            : 'An error occurred while processing application.'
        );
      } finally {
        setIsSubmitting(false);
      }
    },
    [calculateScore, calculateTrust, formData, isAr, publishers, setPublishers, setVerificationQueue, t.verificationPendingSubscribers]
  );

  // 8. Session Logout
  const handleLogout = useCallback(() => {
    setIsPublisherLoggedIn(false);
    setLoggedInPublisher(null);
    setActiveChannelId(null);
    setAuthMode('OVERVIEW');
    setLoginIdentifier('');
    setLoginAccessCode('');
    setLoginSuccessMsg(isAr ? 'تم تسجيل الخروج بنجاح.' : 'Logged out successfully.');
    setTimeout(() => {
      setLoginSuccessMsg(null);
    }, 2000);
  }, [isAr]);

  // 9. Update Form Field
  const handleUpdateFormField = useCallback(
    <K extends keyof PublisherFormData>(field: K, value: PublisherFormData[K]) => {
      setFormData((prev) => ({ ...prev, [field]: value }));
    },
    []
  );

  return {
    authMode,
    setAuthMode,
    isPublisherLoggedIn,
    loggedInPublisher,
    loginIdentifier,
    setLoginIdentifier,
    loginAccessCode,
    setLoginAccessCode,
    loginError,
    loginSuccessMsg,
    submittedSuccess,
    formError,
    isSubmitting,
    formData,
    setFormData,
    publisherChannels,
    activeChannel,
    setActiveChannel,
    handleUpdateFormField,
    showOwnerDevModal,
    setShowOwnerDevModal,
    handleOwnerQuickLogin,
    handleLoginSubmit,
    handleSubmit,
    handleLogout,
  };
}
