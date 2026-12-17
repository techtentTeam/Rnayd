import React from 'react';
import { Language } from '../types';
import { useCelebrityCovenant, CelebrityCovenantData } from '../hooks/useCelebrityCovenant';
import { CovenantHeader } from './covenant/CovenantHeader';
import { CovenantArticlesList } from './covenant/CovenantArticlesList';
import { CovenantForm } from './covenant/CovenantForm';
import { CovenantCompletionModal } from './covenant/CovenantCompletionModal';

export type { CelebrityCovenantData };

export interface SovereignCelebrityCovenantProps {
  lang: Language;
  onAcceptCovenant?: (data: CelebrityCovenantData) => void;
  onBackToSupporterPortal?: () => void;
  onBackToHome?: () => void;
}

export const SovereignCelebrityCovenant: React.FC<SovereignCelebrityCovenantProps> = ({
  lang,
  onAcceptCovenant,
  onBackToSupporterPortal,
  onBackToHome,
}) => {
  const {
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
  } = useCelebrityCovenant({ lang, onAcceptCovenant });

  return (
    <div className="w-full max-w-5xl mx-auto px-2 sm:px-4 py-4 md:py-8 space-y-6 animate-fade-in text-slate-900 dark:text-slate-100">
      <CovenantHeader
        lang={lang}
        onBackToSupporterPortal={onBackToSupporterPortal}
        onBackToHome={onBackToHome}
      />

      <CovenantArticlesList
        lang={lang}
        acceptedArticles={acceptedArticles}
        onToggleArticle={toggleArticle}
      />

      <CovenantForm
        lang={lang}
        sponsorType={sponsorType}
        onSelectSponsorType={setSponsorType}
        sponsorName={sponsorName}
        onSponsorNameChange={setSponsorName}
        pseudonym={pseudonym}
        onPseudonymChange={setPseudonym}
        organization={organization}
        onOrganizationChange={setOrganization}
        selectedSpecialties={selectedSpecialties}
        onToggleSpecialty={handleToggleSpecialty}
        allArticlesAccepted={allArticlesAccepted}
        isSubmitting={isSubmitting}
        sealError={sealError}
        onSubmit={handleSealCovenant}
      />

      {isCompleted && (
        <CovenantCompletionModal
          lang={lang}
          signatureHash={signatureHash}
          sponsorType={sponsorType}
          onClose={dismissCompletion}
          onEnterSector={onBackToSupporterPortal}
        />
      )}
    </div>
  );
};
