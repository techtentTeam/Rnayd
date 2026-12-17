import { useState, useCallback, useMemo } from 'react';
import type { Language } from '../types';
import { resolveUiLang } from '../lib/i18n/bundles/bundle3a';
import {
  getBundle3cOps,
  getLocalizedCovenantArticles,
  getLocalizedCovenantSpecialties,
} from '../lib/i18n/bundles/bundle3c/opsResolvers';
import { vaultV1Api } from '../services/vaultV1Api';

export interface CelebrityCovenantData {
  sponsorName: string;
  sponsorType: 'PUBLIC_CELEBRITY' | 'PHANTOM_SOVEREIGN';
  pseudonym?: string;
  organization?: string;
  specialties: string[];
  articlesAccepted: Record<string, boolean>;
  timestamp: string;
  signatureHash: string;
  hmacSignature?: string;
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
  const specialtyCatalog = useMemo(
    () => getLocalizedCovenantSpecialties(effectiveLang),
    [effectiveLang]
  );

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
  const [selectedSpecialties, setSelectedSpecialties] = useState<string[]>(() => [
    specialtyCatalog[0].valueKey,
    specialtyCatalog[4].valueKey,
    specialtyCatalog[1].valueKey,
  ]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [signatureHash, setSignatureHash] = useState('');
  const [sealError, setSealError] = useState<string | null>(null);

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
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!allArticlesAccepted || isSubmitting) return;

      setIsSubmitting(true);
      setSealError(null);

      const resolvedPseudonym = pseudonym || o.covDefaultPseudonym;
      const resolvedSponsorName =
        sponsorType === 'PUBLIC_CELEBRITY'
          ? sponsorName.trim() || o.covDefaultSponsorName
          : resolvedPseudonym;

      const sealed = await vaultV1Api.sealCelebrityCovenant({
        sponsorName: resolvedSponsorName,
        sponsorType,
        pseudonym: sponsorType === 'PHANTOM_SOVEREIGN' ? resolvedPseudonym : undefined,
        organization: organization.trim() || undefined,
        specialties: selectedSpecialties,
        articlesAccepted: acceptedArticles,
      });

      if (!sealed.success || !sealed.covenant) {
        setIsSubmitting(false);
        setSealError(sealed.error || 'COVENANT_SEAL_FAILED');
        return;
      }

      const covenantPayload: CelebrityCovenantData = {
        sponsorName: sealed.covenant.sponsorName,
        sponsorType: sealed.covenant.sponsorType,
        pseudonym: sealed.covenant.pseudonym,
        organization: sealed.covenant.organization,
        specialties: sealed.covenant.specialties,
        articlesAccepted: sealed.covenant.articlesAccepted,
        timestamp: sealed.covenant.timestamp,
        signatureHash: sealed.covenant.signatureHash,
        hmacSignature: sealed.covenant.hmacSignature,
      };

      setSignatureHash(sealed.covenant.signatureHash);

      try {
        localStorage.setItem('noor_celebrity_covenant', JSON.stringify(covenantPayload));
        localStorage.setItem('noor_role', 'CELEBRITY');
        localStorage.setItem(
          'noor_supporter_ghost_mode',
          sponsorType === 'PHANTOM_SOVEREIGN' ? 'true' : 'false'
        );
      } catch (err) {
        console.error('Error saving covenant cache:', err);
      }

      setIsSubmitting(false);
      setIsCompleted(true);
      if (onAcceptCovenant) {
        onAcceptCovenant(covenantPayload);
      }
    },
    [
      allArticlesAccepted,
      isSubmitting,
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
    sealError,
    allArticlesAccepted,
    toggleArticle,
    handleToggleSpecialty,
    handleSealCovenant,
    dismissCompletion,
  };
}
