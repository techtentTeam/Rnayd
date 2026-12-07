import { useState, useCallback, useMemo } from 'react';
import type { Language } from '../types';
import { resolveUiLang } from '../lib/i18n/bundles/bundle3a';
import {
  getBundle3cOps,
  getLocalizedCovenantArticles,
} from '../lib/i18n/bundles/bundle3c/opsResolvers';

export interface CelebrityCovenantData {
  sponsorName: string;
  sponsorType: 'PUBLIC_CELEBRITY' | 'PHANTOM_SOVEREIGN';
  pseudonym?: string;
  organization?: string;
  specialties: string[];
  articlesAccepted: Record<string, boolean>;
  timestamp: string;
  signatureHash: string;
}

interface UseCelebrityCovenantOptions {
  lang?: Language;
  isAr?: boolean;
  onAcceptCovenant?: (data: CelebrityCovenantData) => void;
}

export function useCelebrityCovenant({
  lang,
  isAr,
  onAcceptCovenant,
}: UseCelebrityCovenantOptions) {
  const effectiveLang = resolveUiLang(lang, isAr);
  const o = useMemo(() => getBundle3cOps(effectiveLang), [effectiveLang]);
  const articles = useMemo(() => getLocalizedCovenantArticles(effectiveLang), [effectiveLang]);

  const [acceptedArticles, setAcceptedArticles] = useState<Record<string, boolean>>({
    'art-1': true,
    'art-2': true,
    'art-3': true,
    'art-4': true,
    'art-5': true,
    'art-6': true,
  });

  const [sponsorType, setSponsorType] = useState<'PUBLIC_CELEBRITY' | 'PHANTOM_SOVEREIGN'>('PUBLIC_CELEBRITY');
  const [sponsorName, setSponsorName] = useState('');
  const [pseudonym, setPseudonym] = useState(() => getBundle3cOps(effectiveLang).covDefaultPseudonym);
  const [organization, setOrganization] = useState('');
  const [selectedSpecialties, setSelectedSpecialties] = useState<string[]>([
    'إغاثة وأزمات حادة',
    'توثيق انتهاكات وشهادات',
    'إطعام ومطابخ ميدانية',
  ]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [signatureHash, setSignatureHash] = useState('');

  const allArticlesAccepted = useMemo(
    () => articles.every((art) => acceptedArticles[art.id]),
    [articles, acceptedArticles]
  );

  const toggleArticle = useCallback((id: string) => {
    setAcceptedArticles((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  }, []);

  const handleToggleSpecialty = useCallback((spec: string) => {
    setSelectedSpecialties((prev) =>
      prev.includes(spec) ? prev.filter((s) => s !== spec) : [...prev, spec]
    );
  }, []);

  const handleSealCovenant = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (!allArticlesAccepted) return;

      setIsSubmitting(true);
      const generatedHash = `SOV-COV-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
      setSignatureHash(generatedHash);

      const resolvedPseudonym = pseudonym || o.covDefaultPseudonym;
      const covenantPayload: CelebrityCovenantData = {
        sponsorName:
          sponsorType === 'PUBLIC_CELEBRITY'
            ? sponsorName || o.covDefaultSponsorName
            : resolvedPseudonym,
        sponsorType,
        pseudonym: sponsorType === 'PHANTOM_SOVEREIGN' ? resolvedPseudonym : undefined,
        organization: organization || undefined,
        specialties: selectedSpecialties,
        articlesAccepted: acceptedArticles,
        timestamp: new Date().toISOString(),
        signatureHash: generatedHash,
      };

      try {
        localStorage.setItem('noor_celebrity_covenant', JSON.stringify(covenantPayload));
        localStorage.setItem('noor_role', 'CELEBRITY');
        localStorage.setItem('noor_supporter_ghost_mode', sponsorType === 'PHANTOM_SOVEREIGN' ? 'true' : 'false');
      } catch (err) {
        console.error('Error saving covenant:', err);
      }

      setTimeout(() => {
        setIsSubmitting(false);
        setIsCompleted(true);
        if (onAcceptCovenant) {
          onAcceptCovenant(covenantPayload);
        }
      }, 700);
    },
    [
      allArticlesAccepted,
      sponsorType,
      sponsorName,
      o.covDefaultSponsorName,
      o.covDefaultPseudonym,
      pseudonym,
      organization,
      selectedSpecialties,
      acceptedArticles,
      onAcceptCovenant,
    ]
  );

  const dismissCompletion = useCallback(() => {
    setIsCompleted(false);
  }, []);

  return {
    acceptedArticles,
    sponsorType,
    setSponsorType,
    sponsorName,
    setSponsorName,
    pseudonym,
    setPseudonym,
    organization,
    setOrganization,
    selectedSpecialties,
    isSubmitting,
    isCompleted,
    signatureHash,
    allArticlesAccepted,
    toggleArticle,
    handleToggleSpecialty,
    handleSealCovenant,
    dismissCompletion,
  };
}
