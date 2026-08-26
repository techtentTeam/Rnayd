import { useState, useCallback } from 'react';
import {
  Publisher,
  CategoryType,
  PlatformType,
  Language,
  ContinentCode,
  GeopoliticalRegionCode,
  CrisisNatureType,
} from '../types';
import { translations } from '../lib/i18n';
import { supervisorLinksService } from '../services/supervisorLinksService';
import { calculateTrustScore, calculatePublisherFairScore } from '../lib/fairEngine';
import { useFairEngine } from './useFairEngine';

export interface PublisherFormData {
  name: string;
  location: string;
  description: string;
  platform: PlatformType;
  externalUrl: string;
  category: CategoryType;
  entityType?: 'INDIVIDUAL_CREATOR' | 'COLLECTIVE_VOLUNTEER_INITIATIVE';
  primaryCategoryId?: string;
  primaryCategoryPath?: string[];
  secondaryCategoryIds?: string[];
  // Humanitarian initiative profile multi-axis fields
  humanitarianPrimaryCategoryId?: string;
  humanitarianSecondaryCategoryIds?: string[];
  humanitarianInterventionIds?: string[];
  humanitarianBeneficiaryIds?: string[];
  humanitarianContextIds?: string[];
  humanitarianPhaseId?: string;
  phone: string;
  email: string;
  continent?: ContinentCode;
  geopoliticalRegion?: GeopoliticalRegionCode;
  crisisNature?: CrisisNatureType;
  countryName?: string;
}

interface UsePublisherPortalLogicProps {
  publishers: Publisher[];
  setPublishers: React.Dispatch<React.SetStateAction<Publisher[]>>;
  lang: Language;
}

export function usePublisherPortalLogic({
  publishers,
  setPublishers,
  lang,
}: UsePublisherPortalLogicProps) {
  const { calculateScore, calculateTrust } = useFairEngine(publishers);
  const t = translations[lang];
  const isAr = lang === 'ar';

  // Auth & View Mode: 'OVERVIEW' | 'LOGIN' | 'REGISTER'
  const [authMode, setAuthMode] = useState<'OVERVIEW' | 'LOGIN' | 'REGISTER'>('OVERVIEW');
  const [isPublisherLoggedIn, setIsPublisherLoggedIn] = useState(false);
  const [loggedInPublisher, setLoggedInPublisher] = useState<Publisher | null>(null);

  // Login Form
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginAccessCode, setLoginAccessCode] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginSuccessMsg, setLoginSuccessMsg] = useState<string | null>(null);

  // Registration Form State & Sovereign Verification
  const [submittedSuccess, setSubmittedSuccess] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<PublisherFormData>({
    name: '',
    location: '',
    description: '',
    platform: 'Telegram',
    externalUrl: '',
    category: 'FIELD_REPORTING',
    phone: '',
    email: '',
    continent: 'ASIA',
    geopoliticalRegion: 'MIDDLE_EAST_LEVANT',
    crisisNature: 'WAR_CONFLICT',
    countryName: 'فلسطين',
  });

  // Owner Dev Quick Bypass Modal
  const [showOwnerDevModal, setShowOwnerDevModal] = useState(false);

  // Quick Owner Bypass Login Handler for Development
  const handleOwnerQuickLogin = useCallback((role: 'OWNER' | 'VERIFIED_LEAD' | 'GAZA_PILOT' = 'OWNER') => {
    let ownerPub: Publisher;

    if (role === 'OWNER') {
      ownerPub = {
        id: `pub-owner-dev-${Date.now()}`,
        name: isAr ? 'مالك المنظومة (المشرف العام السيادي)' : 'Project Owner (Sovereign Lead Admin)',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
        location: isAr ? 'المقر الرئيسي السيادي - غزة / القدس' : 'Sovereign HQ - Gaza/Jerusalem',
        description: isAr
          ? 'حساب مالك المنظومة للوصول الشامل المباشر واختبار إدارة القنوات الميدانية لغايات التطوير.'
          : 'System Owner account for direct development access and channel management testing.',
        category: 'FIELD_REPORTING',
        platform: 'Telegram',
        externalUrl: 'https://t.me/noor_al_amani_official',
        verificationLevel: 'PLATINUM',
        status: 'VERIFIED',
        lifecycleStage: 'ACTIVE_SUPPORT',
        totalVisitsFromPlatform: 1250,
        lastImpressionTime: new Date().toISOString(),
        reportsCount: 0,
        joinedDate: new Date().toISOString().split('T')[0],
        contactPhone: '+970599888777',
        contactEmail: 'owner@noor-amani.org',
        isGazaPilot: true,
        subscribersCount: '150k+',
        trustScore: 100,
        fairScore: 99,
      };
    } else if (role === 'VERIFIED_LEAD') {
      ownerPub = {
        id: `pub-lead-dev-${Date.now()}`,
        name: isAr ? 'شبكة مراسلي غزة الميدانية' : 'Gaza Field Reporters Network',
        avatar: 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?auto=format&fit=crop&q=80&w=200',
        location: t.defaultLocationGaza,
        description: isAr ? 'قناة إعلامية ميدانية رئيسية موثقة برتبة ذهبية.' : 'Verified lead field news channel with golden tier certification.',
        category: 'FIELD_REPORTING',
        platform: 'Telegram',
        externalUrl: 'https://t.me/gaza_reporters_lead',
        verificationLevel: 'GOLD',
        status: 'VERIFIED',
        lifecycleStage: 'ACTIVE_SUPPORT',
        totalVisitsFromPlatform: 450,
        lastImpressionTime: new Date().toISOString(),
        reportsCount: 0,
        joinedDate: new Date().toISOString().split('T')[0],
        contactPhone: '+970599111222',
        contactEmail: 'gaza.reporters@noor-amani.org',
        isGazaPilot: true,
        subscribersCount: '45k',
        trustScore: 96,
        fairScore: 92,
      };
    } else {
      ownerPub = {
        id: `pub-pilot-dev-${Date.now()}`,
        name: isAr ? 'صُنّاع الأمل - مبادرة خان يونس' : 'Hope Makers - Khan Younis Pilot',
        avatar: 'https://images.unsplash.com/photo-1509099836639-18ba1795216d?auto=format&fit=crop&q=80&w=200',
        location: isAr ? 'خان يونس - القطاع الجنوبي' : 'Khan Younis - South Sector',
        description: isAr ? 'مبادرة مستجدة قيد التوثيق والتطوير الميداني.' : 'New pilot channel undergoing field verification.',
        category: 'HUMANITARIAN_AID',
        platform: 'WhatsApp',
        externalUrl: 'https://whatsapp.com/channel/hope_makers_ky',
        verificationLevel: 'BASIC',
        status: 'PENDING',
        lifecycleStage: 'VERIFICATION_PENDING',
        totalVisitsFromPlatform: 25,
        lastImpressionTime: new Date().toISOString(),
        reportsCount: 0,
        joinedDate: new Date().toISOString().split('T')[0],
        contactPhone: '+970599333444',
        contactEmail: 'pilot.ky@noor-amani.org',
        isGazaPilot: true,
        subscribersCount: '1.5k',
        trustScore: 78,
        fairScore: 85,
      };
    }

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
  }, [isAr, t.defaultLocationGaza]);

  // Handle Login for Existing Publisher
  const handleLoginSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);

    if (!loginIdentifier.trim()) {
      setLoginError(isAr ? 'يرجى إدخال البريد الإلكتروني أو رقم القناة' : 'Please enter email or channel ID');
      return;
    }

    // Search existing publishers or match test identifier
    const matched = publishers.find(
      (p) =>
        p.contactEmail?.toLowerCase() === loginIdentifier.toLowerCase() ||
        p.name.toLowerCase().includes(loginIdentifier.toLowerCase()) ||
        p.externalUrl.toLowerCase().includes(loginIdentifier.toLowerCase())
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
      // Create active session for new login
      const fallbackPub: Publisher = {
        id: `pub-login-${Date.now()}`,
        name: loginIdentifier.includes('@') ? loginIdentifier.split('@')[0] : loginIdentifier,
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
        location: t.defaultLocationGaza,
        description: isAr ? 'قناة إعلامية ميدانية مسجلة عبر بوابة المصادقة المباشرة.' : 'Field media channel authenticated via portal login.',
        category: 'FIELD_REPORTING',
        platform: 'Telegram',
        externalUrl: 'https://t.me/gaza_live_news',
        verificationLevel: 'BASIC',
        status: 'VERIFIED',
        lifecycleStage: 'ACTIVE_SUPPORT',
        totalVisitsFromPlatform: 120,
        lastImpressionTime: new Date().toISOString(),
        reportsCount: 0,
        joinedDate: new Date().toISOString().split('T')[0],
        contactPhone: '+970599000000',
        contactEmail: loginIdentifier,
        isGazaPilot: true,
        subscribersCount: '1.2k',
      };

      setIsPublisherLoggedIn(true);
      setLoggedInPublisher(fallbackPub);
      setLoginSuccessMsg(
        isAr
          ? `تم تسجيل الدخول بنجاح وتفعيل جلسة الناشر الميداني!`
          : `Login successful! Publisher session active.`
      );
      setTimeout(() => {
        setAuthMode('OVERVIEW');
        setLoginSuccessMsg(null);
      }, 2000);
    }
  }, [isAr, loginIdentifier, publishers, t.defaultLocationGaza]);

  // Handle Registration Submit with Sovereign Verification Pipeline (NA-SOV-DIRECTIVE-2026-0810-FORM-LINK)
  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const nameClean = formData.name.trim();
    const urlClean = formData.externalUrl.trim();
    const emailClean = formData.email.trim();
    const phoneClean = formData.phone.trim();
    const locationClean = formData.location.trim();
    const descriptionClean = formData.description.trim();

    // 1. Mandatory Field Checks (Name, URL, Location, Contact)
    if (!nameClean || !urlClean) {
      setFormError(isAr ? 'يرجى استيفاء اسم القناة والرابط الإلكتروني بشكل صحيح' : 'Please fill channel name and URL correctly');
      return;
    }

    if (!locationClean) {
      setFormError(isAr ? 'يرجى إدخال التحديد الجغرافي للميدان (الموقع) لربطه بمنظومة التوثيق' : 'Geographic location is required for field verification');
      return;
    }

    if (!emailClean && !phoneClean) {
      setFormError(isAr ? 'إجباري: يرجى إدخال وسيلة تواصل معتمدة واحدة على الأقل (البريد الإلكتروني أو رقم الهاتف)' : 'Required: At least one contact method (Email or Phone) is mandatory');
      return;
    }

    // 2. HTTPS Security Protocol Verification
    if (!urlClean.toLowerCase().startsWith('https://')) {
      setFormError(isAr ? 'خطأ بروتوكول الأمان: يُشترط استخدام رابط مشفر وآمن يبدأ بـ HTTPS' : 'Security protocol error: Must use secure HTTPS URL');
      return;
    }

    // 3. Deceptive / Shortened Link Protocol Check
    const unallowedShorteners = ['bit.ly', 'tinyurl.com', 'is.gd', 'cutt.ly', 'buff.ly', 't.co', 'goo.gl', 'shorturl.at'];
    const isShortened = unallowedShorteners.some((s) => urlClean.toLowerCase().includes(s));
    if (isShortened) {
      setFormError(
        isAr
          ? 'خطأ في جودة الرابط: يُحظر استخدام روابط إعادة التوجيه المختصرة (مثل bit.ly)، يرجى إدخال رابط القناة المباشر'
          : 'Direct channel URL required. Shortened/redirect URLs are prohibited.'
      );
      return;
    }

    // 4. Duplicate URL & Quota Limit Check
    const existingUrlDuplicate = publishers.some(
      (p) => p.externalUrl.toLowerCase() === urlClean.toLowerCase()
    );
    if (existingUrlDuplicate) {
      setFormError(
        isAr
          ? 'تنبيه الحوكمة: هذا الرابط مسجل مسبقاً في قاعدة بيانات القنوات الميدانية'
          : 'Governance Alert: This channel URL is already registered in the database.'
      );
      return;
    }

    // Quota check: Max 3 channels per email/phone
    const publisherChannelsCount = publishers.filter(
      (p) =>
        (emailClean && p.contactEmail?.toLowerCase() === emailClean.toLowerCase()) ||
        (phoneClean && p.contactPhone === phoneClean)
    ).length;

    if (publisherChannelsCount >= 3) {
      setFormError(
        isAr
          ? 'تنبيه سقف القنوات: تم تجاوز الحد الأقصى المسموح به للقنوات لكل ناشر (3 قنوات كحد أقصى)'
          : 'Channel Quota Limit: Maximum 3 registered channels allowed per publisher.'
      );
      return;
    }

    setIsSubmitting(true);

    try {
      // 5. Direct Organic Integration with Supervisor Links Verification Service
      await supervisorLinksService.submitNomination({
        supporterId: emailClean || phoneClean || `PUB-${Date.now()}`,
        supporterName: nameClean,
        nomineeName: nameClean,
        targetUrl: urlClean,
        notes: `طلب إدراج قناة ميدانية جديد - الموقع: ${locationClean} | المنصة: ${formData.platform}`,
      });

      // 6. Direct Organic Integration with FairEngine for Trust & Fairness Calculations
      let dataCompleteness = 50;
      if (locationClean) dataCompleteness += 15;
      if (emailClean) dataCompleteness += 15;
      if (phoneClean) dataCompleteness += 10;
      if (descriptionClean.length > 15) dataCompleteness += 10;

      const tempPub: Publisher = {
        id: `pub-${Date.now()}`,
        name: nameClean,
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
        location: locationClean,
        description: descriptionClean || (isAr ? 'قناة إعلامية وتغطية ميدانية مسجلة بانتظار الاعتماد الميداني.' : 'Registered field media channel pending verification.'),
        category: formData.category,
        platform: formData.platform,
        externalUrl: urlClean,
        verificationLevel: 'BASIC',
        status: 'PENDING',
        lifecycleStage: 'VERIFICATION_PENDING',
        totalVisitsFromPlatform: 0,
        lastImpressionTime: new Date().toISOString(),
        reportsCount: 0,
        joinedDate: new Date().toISOString().split('T')[0],
        contactPhone: phoneClean || '+970599000000',
        contactEmail: emailClean || 'publisher@gaza-relief.org',
        isGazaPilot: formData.continent === 'ASIA' && formData.geopoliticalRegion === 'MIDDLE_EAST_LEVANT',
        subscribersCount: t.verificationPendingSubscribers,
        dataCompletenessScore: dataCompleteness,
        continent: formData.continent || 'ASIA',
        geopoliticalRegion: formData.geopoliticalRegion || 'MIDDLE_EAST_LEVANT',
        crisisNature: formData.crisisNature || 'WAR_CONFLICT',
        countryName: formData.countryName || locationClean.split('-')[0].trim(),
        entityType: formData.entityType || 'INDIVIDUAL_CREATOR',
        primaryCategoryId: formData.primaryCategoryId || 'cat-media-info',
        primaryCategoryPath: formData.primaryCategoryPath || ['صانع الأخبار والمعلومات الميدانية'],
        secondaryCategoryIds: formData.secondaryCategoryIds || [],
      };

      const calculatedTrust = calculateTrust(tempPub);
      const calculatedFair = calculateScore(tempPub);

      const newPub: Publisher = {
        ...tempPub,
        trustScore: calculatedTrust,
        fairScore: calculatedFair,
      };

      setPublishers((prev) => [newPub, ...prev]);
      setSubmittedSuccess(true);
      setIsPublisherLoggedIn(true);
      setLoggedInPublisher(newPub);

      setFormData({
        name: '',
        location: '',
        description: '',
        platform: 'Telegram',
        externalUrl: '',
        category: 'FIELD_REPORTING',
        primaryCategoryId: undefined,
        primaryCategoryPath: undefined,
        secondaryCategoryIds: [],
        phone: '',
        email: '',
      });

      setTimeout(() => {
        setSubmittedSuccess(false);
        setAuthMode('OVERVIEW');
      }, 4000);
    } catch (err) {
      console.error('Error submitting channel listing:', err);
      setFormError(isAr ? 'حدث خطأ أثناء معالجة الطلب، يرجى المحاولة مرة أخرى' : 'An error occurred while processing application.');
    } finally {
      setIsSubmitting(false);
    }
  }, [calculateScore, calculateTrust, formData, isAr, publishers, setPublishers, t.verificationPendingSubscribers]);

  const handleLogout = useCallback(() => {
    setIsPublisherLoggedIn(false);
    setLoggedInPublisher(null);
    setAuthMode('OVERVIEW');
    setLoginIdentifier('');
    setLoginAccessCode('');
    setLoginSuccessMsg(isAr ? 'تم تسجيل الخروج بنجاح.' : 'Logged out successfully.');
    setTimeout(() => {
      setLoginSuccessMsg(null);
    }, 2000);
  }, [isAr]);

  const handleUpdateFormField = useCallback(<K extends keyof PublisherFormData>(
    field: K,
    value: PublisherFormData[K]
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  }, []);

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
    handleUpdateFormField,
    showOwnerDevModal,
    setShowOwnerDevModal,
    handleOwnerQuickLogin,
    handleLoginSubmit,
    handleSubmit,
    handleLogout,
  };
}
