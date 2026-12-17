import { useState, useCallback, useMemo, useEffect, type FormEvent } from 'react';
import type { JasmineOEmbedResult, Language } from '../types';
import {
  parseAndValidateJasmineVideo,
  fetchJasmineOEmbedMetadata,
  AdoptedChannelSupport,
  AdoptionDurationPolicy,
  ReciprocalSynergySettings,
  JasmineOnboardingData,
  AVAILABLE_PUBLISHER_CHANNELS,
  OneWayGuidanceNote,
  INITIAL_GUIDANCE_NOTES,
} from '../services/jasmineService';
import { SocialLink } from '../components/SmartLinkChipsInput';
import { getBundle3bJasmine, getJasmineStepsInfo } from '../lib/i18n/bundles/bundle3b';

export type OnboardingStepId = 1 | 2 | 3;

export interface UseJasmineWizardOptions {
  onComplete: (data: JasmineOnboardingData) => void;
  lang?: Language;
  isAccountVerified?: boolean;
}

export function useJasmineWizard({
  onComplete,
  lang = 'ar',
  isAccountVerified = true,
}: UseJasmineWizardOptions) {
  const isAr = lang === 'ar';
  const j = useMemo(() => getBundle3bJasmine(lang), [lang]);

  const [activeTab, setActiveTab] = useState<OnboardingStepId>(1);
  const [celebrityName, setCelebrityName] = useState('');
  const [titleRole, setTitleRole] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [aliasName, setAliasName] = useState('');
  const [selectedPlatform, setSelectedPlatform] = useState<
    'YouTube' | 'TikTok' | 'Instagram' | 'Facebook' | 'X' | 'Vimeo'
  >('YouTube');
  const [videoUrl, setVideoUrl] = useState('');
  const [oEmbedPreview, setOEmbedPreview] = useState<JasmineOEmbedResult | null>(null);
  const [isCheckingOEmbed, setIsCheckingOEmbed] = useState(false);
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);
  const [humanitarianPledgeAgreed, setHumanitarianPledgeAgreed] = useState(false);
  const [humanitarianStatement, setHumanitarianStatement] = useState('');
  const [endorsedCampaign, setEndorsedCampaign] = useState(j.hkDefaultCampaign);

  const [adoptedChannels, setAdoptedChannels] = useState<AdoptedChannelSupport[]>([
    {
      channelId: AVAILABLE_PUBLISHER_CHANNELS[0].id,
      channelName: AVAILABLE_PUBLISHER_CHANNELS[0].name,
      supportTypes: { isGodfather: true, isOrientation: true, isMentorship: false, isCoCreation: false },
    },
    {
      channelId: AVAILABLE_PUBLISHER_CHANNELS[1].id,
      channelName: AVAILABLE_PUBLISHER_CHANNELS[1].name,
      supportTypes: { isGodfather: false, isOrientation: true, isMentorship: true, isCoCreation: false },
    },
  ]);

  const [channelDurationPolicies, setChannelDurationPolicies] = useState<Record<string, AdoptionDurationPolicy>>({
    [AVAILABLE_PUBLISHER_CHANNELS[0].id]: { type: 'SUBSCRIBER_TARGET', subscriberTargetCount: 10000 },
    [AVAILABLE_PUBLISHER_CHANNELS[1].id]: { type: 'TIME_BOUND', durationMonths: 1.5 },
  });

  const [communicationPref, setCommunicationPref] = useState({
    allowOneWayNotes: true,
    allowExternalContactRequest: false,
  });

  const [reciprocalSynergy, setReciprocalSynergy] = useState<ReciprocalSynergySettings>({
    enableCrossPromotion: true,
    enableHumanitarianVideoLink: true,
  });

  const [showManualSettings, setShowManualSettings] = useState(false);
  const [linkCopiedFeedback, setLinkCopiedFeedback] = useState(false);

  const [guidanceNotes, setGuidanceNotes] = useState<OneWayGuidanceNote[]>(INITIAL_GUIDANCE_NOTES);
  const [noteTargetChannelId, setNoteTargetChannelId] = useState<string>('');
  const [noteCategory, setNoteCategory] = useState<OneWayGuidanceNote['category']>('PROMOTION_SCHEDULE');
  const [noteContent, setNoteContent] = useState<string>('');
  const [noteSuccessMsg, setNoteSuccessMsg] = useState<string | null>(null);
  const [noteFormError, setNoteFormError] = useState<string | null>(null);

  const [stepError, setStepError] = useState<string | null>(null);
  const [showAssistantModal, setShowAssistantModal] = useState(false);

  const videoValidation = useMemo(() => parseAndValidateJasmineVideo(videoUrl), [videoUrl]);

  useEffect(() => {
    if (!videoUrl.trim() || !videoValidation.isValid) {
      setOEmbedPreview(null);
      setIsCheckingOEmbed(false);
      return;
    }

    let active = true;
    setIsCheckingOEmbed(true);
    const timer = setTimeout(() => {
      void fetchJasmineOEmbedMetadata(videoUrl).then((res) => {
        if (!active) return;
        setOEmbedPreview(res);
        setIsCheckingOEmbed(false);
      });
    }, 350);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [videoUrl, videoValidation.isValid]);

  const areAdoptedChannelsValid = useMemo(() => {
    return (
      adoptedChannels.length >= 2 &&
      adoptedChannels.every(
        (c) =>
          c.channelId &&
          c.channelName &&
          (c.supportTypes.isGodfather ||
            c.supportTypes.isOrientation ||
            c.supportTypes.isMentorship ||
            c.supportTypes.isCoCreation)
      )
    );
  }, [adoptedChannels]);

  const isStep1Complete = useMemo(() => {
    return Boolean(
      celebrityName.trim() && videoUrl.trim() && videoValidation.isValid && areAdoptedChannelsValid
    );
  }, [celebrityName, videoUrl, videoValidation.isValid, areAdoptedChannelsValid]);

  const isStep2Complete = useMemo(() => {
    return Boolean(
      humanitarianPledgeAgreed &&
        humanitarianStatement.trim() &&
        adoptedChannels.every((c) => Boolean(channelDurationPolicies[c.channelId]))
    );
  }, [humanitarianPledgeAgreed, humanitarianStatement, adoptedChannels, channelDurationPolicies]);

  const isStep3Complete = useMemo(
    () => Boolean(isStep1Complete && isStep2Complete),
    [isStep1Complete, isStep2Complete]
  );

  const isReadyToOpenAccount = Boolean(isAccountVerified && isStep1Complete && isStep2Complete);

  const handleSendGuidanceNote = useCallback(
    (e: FormEvent) => {
      e.preventDefault();
      setNoteFormError(null);

      if (!noteContent.trim()) {
        setNoteFormError(j.hkNoteEmptyErr);
        return;
      }

      const selectedChannelObj =
        adoptedChannels.find((c) => c.channelId === noteTargetChannelId) || adoptedChannels[0];

      const newNote: OneWayGuidanceNote = {
        id: `note-${Date.now()}`,
        celebrityId: 'jas-active',
        celebrityName: celebrityName || j.hkDefaultPublicFigure,
        targetChannelId: selectedChannelObj?.channelId || 'pub-01',
        targetChannelName: selectedChannelObj?.channelName || j.hkDefaultChannel,
        category: noteCategory,
        content: noteContent.trim(),
        createdAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
        status: 'DELIVERED',
      };

      setGuidanceNotes((prev) => [newNote, ...prev]);
      setNoteSuccessMsg(j.hkNoteSentMsg);
      setNoteContent('');
      setTimeout(() => setNoteSuccessMsg(null), 3500);
    },
    [noteContent, adoptedChannels, noteTargetChannelId, celebrityName, noteCategory, j]
  );

  const handleApplySmartDefaultsAndApprove = useCallback(() => {
    const defaultPolicies: Record<string, AdoptionDurationPolicy> = {};
    adoptedChannels.forEach((c) => {
      defaultPolicies[c.channelId] = {
        type: 'SUBSCRIBER_TARGET',
        subscriberTargetCount: 10000,
        durationMonths: 3,
      };
    });
    setChannelDurationPolicies(defaultPolicies);
    setCommunicationPref({ allowOneWayNotes: true, allowExternalContactRequest: false });
    setReciprocalSynergy({ enableCrossPromotion: true, enableHumanitarianVideoLink: true });
    setHumanitarianPledgeAgreed(true);
    if (!humanitarianStatement.trim()) {
      setHumanitarianStatement(j.hkDefaultStatement);
    }
    setStepError(null);
    setActiveTab(3);
  }, [adoptedChannels, humanitarianStatement, j.hkDefaultStatement]);

  const handleUpdateDurationPolicy = useCallback((channelId: string, policy: AdoptionDurationPolicy) => {
    setChannelDurationPolicies((prev) => ({ ...prev, [channelId]: policy }));
  }, []);

  const handleUpdateChannelSelection = useCallback((index: number, channelId: string) => {
    const selectedObj = AVAILABLE_PUBLISHER_CHANNELS.find((ch) => ch.id === channelId);
    if (!selectedObj) return;
    setAdoptedChannels((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], channelId: selectedObj.id, channelName: selectedObj.name };
      return next;
    });
  }, []);

  const handleToggleSupportType = useCallback(
    (index: number, typeKey: 'isGodfather' | 'isOrientation' | 'isMentorship' | 'isCoCreation') => {
      setAdoptedChannels((prev) => {
        const next = [...prev];
        const currentTypes = { ...next[index].supportTypes };
        currentTypes[typeKey] = !currentTypes[typeKey];
        next[index] = { ...next[index], supportTypes: currentTypes };
        return next;
      });
    },
    []
  );

  const handleAddChannelSlot = useCallback(() => {
    const usedIds = new Set(adoptedChannels.map((c) => c.channelId));
    const available =
      AVAILABLE_PUBLISHER_CHANNELS.find((ch) => !usedIds.has(ch.id)) || AVAILABLE_PUBLISHER_CHANNELS[0];
    setAdoptedChannels((prev) => [
      ...prev,
      {
        channelId: available.id,
        channelName: available.name,
        supportTypes: { isGodfather: false, isOrientation: true, isMentorship: false, isCoCreation: false },
      },
    ]);
  }, [adoptedChannels]);

  const handleRemoveChannelSlot = useCallback(
    (index: number) => {
      if (adoptedChannels.length <= 2) {
        setStepError(j.hkMinTwoChannelsErr);
        return;
      }
      setAdoptedChannels((prev) => prev.filter((_, i) => i !== index));
    },
    [adoptedChannels.length, j.hkMinTwoChannelsErr]
  );

  const handleFinalSubmit = useCallback(() => {
    setStepError(null);

    if (!isAccountVerified) {
      setStepError(j.hkGovVerifiedErr);
      return;
    }
    if (!celebrityName.trim()) {
      setActiveTab(1);
      setStepError(j.hkErrName);
      return;
    }
    if (!videoUrl.trim() || !videoValidation.isValid) {
      setActiveTab(1);
      setStepError(videoValidation.error || j.hkErrVideo);
      return;
    }
    if (!areAdoptedChannelsValid) {
      setActiveTab(1);
      setStepError(j.hkErrChannels);
      return;
    }
    if (!humanitarianPledgeAgreed) {
      setActiveTab(2);
      setStepError(j.hkErrPledge);
      return;
    }
    if (!humanitarianStatement.trim()) {
      setActiveTab(2);
      setStepError(j.hkErrStatement);
      return;
    }

    onComplete({
      celebrityName: celebrityName.trim(),
      titleRole: titleRole.trim() || j.hkDefaultRole,
      platform: videoValidation.platform || selectedPlatform,
      videoUrl: videoUrl.trim(),
      humanitarianPledgeAgreed,
      humanitarianStatement: humanitarianStatement.trim(),
      endorsedCampaign: endorsedCampaign.trim(),
      isAnonymous,
      aliasName: aliasName.trim() || (isAnonymous ? j.hkDefaultAlias : undefined),
      step1: { adoptedChannels },
      step2: {
        channelDurationPolicies,
        communicationPref,
        reciprocalSynergy,
        humanitarianPledgeAgreed,
      },
      step3: { supportVideoUrl: videoUrl.trim() },
    });
  }, [
    isAccountVerified,
    j,
    celebrityName,
    videoUrl,
    videoValidation,
    areAdoptedChannelsValid,
    humanitarianPledgeAgreed,
    humanitarianStatement,
    onComplete,
    titleRole,
    selectedPlatform,
    endorsedCampaign,
    isAnonymous,
    aliasName,
    adoptedChannels,
    channelDurationPolicies,
    communicationPref,
    reciprocalSynergy,
  ]);

  const stepsInfo = useMemo(
    () => getJasmineStepsInfo(j, isStep1Complete, isStep2Complete, isStep3Complete),
    [j, isStep1Complete, isStep2Complete, isStep3Complete]
  );

  return {
    lang,
    isAr,
    activeTab,
    setActiveTab,
    celebrityName,
    setCelebrityName,
    titleRole,
    setTitleRole,
    isAnonymous,
    setIsAnonymous,
    aliasName,
    setAliasName,
    selectedPlatform,
    setSelectedPlatform,
    videoUrl, setVideoUrl, oEmbedPreview, isCheckingOEmbed, socialLinks, setSocialLinks,
    humanitarianPledgeAgreed,
    setHumanitarianPledgeAgreed,
    humanitarianStatement,
    setHumanitarianStatement,
    endorsedCampaign,
    setEndorsedCampaign,
    adoptedChannels,
    channelDurationPolicies,
    communicationPref,
    setCommunicationPref,
    reciprocalSynergy,
    setReciprocalSynergy,
    showManualSettings,
    setShowManualSettings,
    linkCopiedFeedback,
    setLinkCopiedFeedback,
    guidanceNotes,
    noteTargetChannelId,
    setNoteTargetChannelId,
    noteCategory,
    setNoteCategory,
    noteContent,
    setNoteContent,
    noteSuccessMsg,
    noteFormError,
    stepError,
    setStepError,
    showAssistantModal,
    setShowAssistantModal,
    videoValidation,
    areAdoptedChannelsValid,
    isStep1Complete,
    isStep2Complete,
    isStep3Complete,
    isReadyToOpenAccount,
    stepsInfo,
    handleSendGuidanceNote,
    handleApplySmartDefaultsAndApprove,
    handleUpdateDurationPolicy,
    handleUpdateChannelSelection,
    handleToggleSupportType,
    handleAddChannelSlot,
    handleRemoveChannelSlot,
    handleFinalSubmit,
  };
}
