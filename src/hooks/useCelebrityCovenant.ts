import { useState, useCallback } from 'react';
import { COVENANT_ARTICLES } from '../components/covenant/covenantData';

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
  isAr: boolean;
  onAcceptCovenant?: (data: CelebrityCovenantData) => void;
}

export function useCelebrityCovenant({ isAr, onAcceptCovenant }: UseCelebrityCovenantOptions) {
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
  const [pseudonym, setPseudonym] = useState('كفيل سيادي مجهول');
  const [organization, setOrganization] = useState('');
  const [selectedSpecialties, setSelectedSpecialties] = useState<string[]>([
    'إغاثة وأزمات حادة',
    'توثيق انتهاكات وشهادات',
    'إطعام ومطابخ ميدانية',
  ]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [signatureHash, setSignatureHash] = useState('');

  const allArticlesAccepted = COVENANT_ARTICLES.every((art) => acceptedArticles[art.id]);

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

      const covenantPayload: CelebrityCovenantData = {
        sponsorName: sponsorType === 'PUBLIC_CELEBRITY' ? (sponsorName || (isAr ? 'كفيل مؤثر' : 'Celebrity Sponsor')) : pseudonym,
        sponsorType,
        pseudonym: sponsorType === 'PHANTOM_SOVEREIGN' ? pseudonym : undefined,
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
      isAr,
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
