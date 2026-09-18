import React, { useMemo } from 'react';
import { AlertCircle, CheckCircle2, Globe, HeartHandshake, Plus, Send, User, ShieldCheck } from 'lucide-react';

import { PlatformType, Language, ContinentCode, GeopoliticalRegionCode, CrisisNatureType, PublisherEntityType } from '../../types';

import { PublisherFormData } from '../../hooks/usePublisherPortalLogic';
import {
  getPlatformPlaceholder,
  validateUrlInline,
  suggestLocationFromCountry,
} from '../../services/publisherValidationService';
import { useCreatorTaxonomy } from '../../hooks/useCreatorTaxonomy';
import { CreatorTaxonomySelector } from '../common/CreatorTaxonomySelector';
import { useHumanitarianTaxonomy } from '../../hooks/useHumanitarianTaxonomy';
import { HumanitarianTaxonomySelector } from '../common/HumanitarianTaxonomySelector';
import { CONTINENTS, GEOPOLITICAL_REGIONS, getRegionsForContinent, getCrisisGroups, getCrisisNaturesByGroup, PLATFORMS_REGISTRY, GEOGRAPHIC_ZONES } from '../../lib/geoData';

interface PublisherRegisterFormProps {
  isAr: boolean;
  lang: Language;
  formData: PublisherFormData;
  submittedSuccess: boolean;
  formError: string | null;
  isSubmitting: boolean;
  registerPublisherTitle: string;
  officialDataForVerification: string;
  successSubmitMessage: string;
  publisherNameInput: string;
  locationInput: string;
  platformSelect: string;
  categorySelect: string;
  externalUrlInput: string;
  phoneInput: string;
  emailInput: string;
  descriptionInput: string;
  submitApplication: string;
  onUpdateField: <K extends keyof PublisherFormData>(field: K, value: PublisherFormData[K]) => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const PublisherRegisterForm: React.FC<PublisherRegisterFormProps> = ({
  isAr,
  lang,
  formData,
  submittedSuccess,
  formError,
  isSubmitting,
  registerPublisherTitle,
  officialDataForVerification,
  successSubmitMessage,
  publisherNameInput,
  locationInput,
  platformSelect,
  categorySelect,
  externalUrlInput,
  phoneInput,
  emailInput,
  descriptionInput,
  submitApplication,
  onUpdateField,
  onClose,
  onSubmit,
}) => {
  const {
    searchQuery,
    setSearchQuery,
    searchResults,
    currentLevel,
    currentParentItem,
    currentSubItem,
    rootCategories,
    subCategories,
    specializations,
    primaryCategory,
    primaryPathArabic,
    secondaryCategories,
    isAddingSecondary,
    setIsAddingSecondary,
    maxSecondaryAllowed,
    selectRoot,
    selectSub,
    goBack,
    resetNavigation,
    removeSecondary,
    handleSelectSearchResult,
    handleSelectCategoryItem,
  } = useCreatorTaxonomy({
    initialPrimaryId: formData.primaryCategoryId || 'cat-media-info',
    initialSecondaryIds: formData.secondaryCategoryIds || [],
    onSelectPrimary: (catId, pathNames) => {
      onUpdateField('primaryCategoryId', catId);
      onUpdateField('primaryCategoryPath', pathNames);
    },
    onUpdateSecondary: (catIds) => {
      onUpdateField('secondaryCategoryIds', catIds);
    },
  });

  const humanitarian = useHumanitarianTaxonomy({
    initialProfile: {
      primaryCategoryId: formData.humanitarianPrimaryCategoryId || 'hum-cat-02',
      secondaryCategoryIds: formData.humanitarianSecondaryCategoryIds || [],
      interventionTypeIds: formData.humanitarianInterventionIds || ['int-direct-aid'],
      beneficiaryGroupIds: formData.humanitarianBeneficiaryIds || ['ben-children-orphans', 'ben-displaced-refugees'],
      crisisContextIds: formData.humanitarianContextIds || ['ctx-war-armed-conflict'],
      operationalPhaseId: formData.humanitarianPhaseId || 'phase-response',
    },
  });

  const entityType: PublisherEntityType = formData.entityType || 'INDIVIDUAL_CREATOR';

  // Instant real-time URL security and platform alignment validation (Protocol 18 & 88)
  const urlValidation = useMemo(
    () => validateUrlInline(formData.externalUrl, formData.platform),
    [formData.externalUrl, formData.platform]
  );

  return (
    <div
      id="publisher-register-form"
      className="bg-slate-900 border border-emerald-500/30 rounded-xl sm:rounded-2xl p-4 sm:p-5 space-y-4 shadow-2xl animate-fade-in w-full"
    >
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Plus className="w-5 h-5 text-emerald-400" />
            <span>{registerPublisherTitle}</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">{officialDataForVerification}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-400 hover:text-white transition cursor-pointer"
        >
          ✕ {isAr ? 'إغلاق' : 'Close'}
        </button>
      </div>

      {submittedSuccess && (
        <div className="bg-emerald-950/80 border border-emerald-500/40 text-emerald-200 p-4 rounded-xl text-xs flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span>{successSubmitMessage}</span>
        </div>
      )}

      {formError && (
        <div className="bg-rose-950/90 border border-rose-500/50 text-rose-200 p-4 rounded-xl text-xs flex items-center gap-3 animate-pulse">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1">
            {publisherNameInput} *
          </label>
          <input
            type="text"
            required
            value={formData.name}
            onChange={(e) => onUpdateField('name', e.target.value)}
            placeholder={isAr ? 'مثال: فريق الإغاثة الميداني / صوت مخيم جباليا' : 'e.g. Field Relief Team / Gaza Voice'}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
          />
        </div>

        {/* Global Geopolitical & Crisis Nature Selectors + Unified Precision Location */}
        <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
              <Globe className="w-4 h-4 text-emerald-400" />
              <span>{isAr ? 'التصنيف الجغرافي الدولي وطبيعة الأزمة الإنسانية' : 'Global Geopolitical & Crisis Nature Classification'}</span>
            </div>
            <span className="text-[10px] text-slate-400 font-medium">
              📍 {formData.countryName?.replace(/\s*\(.*?\)/, '').trim() || (isAr ? 'فلسطين' : 'Palestine')}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Continent */}
            <div>
              <label className="block text-[11px] font-medium text-slate-400 mb-1">
                {isAr ? 'القارة' : 'Continent'} *
              </label>
              <select
                value={formData.continent || 'ASIA'}
                onChange={(e) => {
                  const newContinent = e.target.value as ContinentCode;
                  onUpdateField('continent', newContinent);
                  const validRegions = getRegionsForContinent(newContinent);
                  if (validRegions.length > 0) {
                    onUpdateField('geopoliticalRegion', validRegions[0].code);
                    const regionCountries = validRegions[0].countries;
                    if (regionCountries.length > 0) {
                      onUpdateField('countryName', regionCountries[0]);
                    }
                  }
                }}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-emerald-300 focus:outline-none focus:border-emerald-500 font-medium cursor-pointer"
              >
                {CONTINENTS.map((cont) => (
                  <option key={cont.code} value={cont.code}>
                    {cont.icon} {isAr ? cont.nameAr : cont.nameEn}
                  </option>
                ))}
              </select>
            </div>

            {/* Geopolitical Region */}
            <div>
              <label className="block text-[11px] font-medium text-slate-400 mb-1">
                {isAr ? 'الإقليم الجيوسياسي' : 'Geopolitical Region'} *
              </label>
              <select
                value={formData.geopoliticalRegion || 'MIDDLE_EAST_LEVANT'}
                onChange={(e) => {
                  const newRegion = e.target.value as GeopoliticalRegionCode;
                  onUpdateField('geopoliticalRegion', newRegion);
                  const regionCountries = GEOPOLITICAL_REGIONS[newRegion]?.countries || [];
                  if (regionCountries.length > 0) {
                    onUpdateField('countryName', regionCountries[0]);
                  }
                }}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-emerald-300 focus:outline-none focus:border-emerald-500 font-medium cursor-pointer"
              >
                {getRegionsForContinent(formData.continent || 'ASIA').map((reg) => (
                  <option key={reg.code} value={reg.code}>
                    {isAr ? reg.nameAr : reg.nameEn}
                  </option>
                ))}
              </select>
            </div>

            {/* Cascading Country */}
            <div>
              <label className="block text-[11px] font-medium text-slate-400 mb-1">
                {isAr ? 'الدولة / الموطن' : 'Country / Territory'} *
              </label>
              <select
                value={formData.countryName || 'فلسطين (غزة والضفة)'}
                onChange={(e) => {
                  const selectedCountry = e.target.value;
                  onUpdateField('countryName', selectedCountry);
                  const suggestedLoc = suggestLocationFromCountry(selectedCountry, formData.location);
                  if (suggestedLoc && (!formData.location || formData.location.includes(' - '))) {
                    onUpdateField('location', suggestedLoc);
                  }
                }}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-rose-300 focus:outline-none focus:border-emerald-500 font-medium cursor-pointer"
              >
                {(GEOPOLITICAL_REGIONS[formData.geopoliticalRegion || 'MIDDLE_EAST_LEVANT']?.countries || ['فلسطين (غزة والضفة)']).map((c, idx) => (
                  <option key={idx} value={c}>
                    📍 {c}
                  </option>
                ))}
              </select>
            </div>

            {/* Crisis Nature */}
            <div>
              <label className="block text-[11px] font-medium text-slate-400 mb-1">
                {isAr ? 'طبيعة الأزمة / سبب الدعم' : 'Crisis Nature / Cause'} *
              </label>
              <select
                value={formData.crisisNature || 'WAR_CONFLICT'}
                onChange={(e) => onUpdateField('crisisNature', e.target.value as CrisisNatureType)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-amber-300 focus:outline-none focus:border-emerald-500 font-medium cursor-pointer"
              >
                {getCrisisGroups().map((grp) => {
                  const groupItems = getCrisisNaturesByGroup(grp.group);
                  return (
                    <optgroup
                      key={grp.group}
                      label={`${grp.icon} ${isAr ? grp.nameAr : grp.nameEn}`}
                      className="bg-slate-900 text-slate-200 font-bold"
                    >
                      {groupItems.map((cr) => (
                        <option
                          key={cr.code}
                          value={cr.code}
                          className="bg-slate-950 text-white font-normal py-1"
                        >
                          {isAr ? cr.nameAr : cr.nameEn}
                        </option>
                      ))}
                    </optgroup>
                  );
                })}
              </select>
            </div>
          </div>

          {/* Unified Precision Field Location (City / Neighborhood / Camp) */}
          <div className="pt-2.5 border-t border-slate-800/80">
            <div className="flex items-center justify-between mb-1">
              <label className="block text-[11px] font-medium text-slate-300">
                {isAr ? 'المدينة / الحي أو المخيم الميداني (التحديد الميداني الدقيق)' : 'City / Neighborhood / Camp (Field Precision)'} *
              </label>
              <span className="text-[10px] text-emerald-400 font-medium">
                {isAr ? '📍 يدمج مع الدولة ويظهر على بطاقة القناة' : '📍 Linked to country & displayed on card'}
              </span>
            </div>
            <input
              type="text"
              required
              value={formData.location}
              onChange={(e) => onUpdateField('location', e.target.value)}
              placeholder={
                isAr
                  ? `مثال: ${formData.countryName ? formData.countryName.replace(/\s*\(.*?\)/, '').trim() : 'فلسطين'} - خانيونس / مخيم جباليا / أو بحري`
                  : 'e.g. North Gaza - Jabalia Camp / Khartoum - Bahri'
              }
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 font-medium transition"
            />
            <p className="text-[10px] text-slate-400 mt-1">
              {isAr
                ? 'يستخدم هذا التحديد الميداني لتوجيه الداعمين بدقة للبؤر الساخنة، ولتمكين لجان التدقيق الميداني من مطابقة التغطية.'
                : 'Used to guide supporters to active hotspots and enable verification auditors to confirm field coverage.'}
            </p>
          </div>
        </div>

        {/* Sovereign Entity Type Selector: Creator vs Humanitarian Initiative */}
        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
          <label className="block text-xs font-bold text-slate-200">
            {isAr ? 'نوع الكيان ونموذج العمل الميداني *' : 'Entity Type & Field Model *'}
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => onUpdateField('entityType', 'INDIVIDUAL_CREATOR')}
              className={`p-3.5 rounded-xl border text-right transition cursor-pointer flex items-start gap-3 ${
                entityType === 'INDIVIDUAL_CREATOR'
                  ? 'bg-emerald-950/60 border-emerald-500/60 shadow-lg shadow-emerald-500/10'
                  : 'bg-slate-900/80 border-slate-800 hover:border-slate-700 text-slate-400'
              }`}
            >
              <div
                className={`p-2 rounded-lg shrink-0 ${
                  entityType === 'INDIVIDUAL_CREATOR'
                    ? 'bg-emerald-500 text-slate-950 font-bold'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                <User className="w-5 h-5" />
              </div>
              <div>
                <div
                  className={`text-xs font-bold ${
                    entityType === 'INDIVIDUAL_CREATOR' ? 'text-emerald-300' : 'text-slate-200'
                  }`}
                >
                  {isAr ? 'صانع محتوى فردي مستقل' : 'Independent Content Creator'}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                  {isAr
                    ? 'سيرة يومية، إعلام مستقل، فن، تعليم، مهارات، ترفيه، ألعاب (تصنيف فئوي هرمي)'
                    : 'Daily vlog, media, art, education, lifestyle, gaming (Hierarchical taxonomy)'}
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onUpdateField('entityType', 'COLLECTIVE_VOLUNTEER_INITIATIVE')}
              className={`p-3.5 rounded-xl border text-right transition cursor-pointer flex items-start gap-3 ${
                entityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE'
                  ? 'bg-teal-950/60 border-teal-500/60 shadow-lg shadow-teal-500/10'
                  : 'bg-slate-900/80 border-slate-800 hover:border-slate-700 text-slate-400'
              }`}
            >
              <div
                className={`p-2 rounded-lg shrink-0 ${
                  entityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE'
                    ? 'bg-teal-400 text-slate-950 font-bold'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                <HeartHandshake className="w-5 h-5" />
              </div>
              <div>
                <div
                  className={`text-xs font-bold ${
                    entityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE' ? 'text-teal-300' : 'text-slate-200'
                  }`}
                >
                  {isAr ? 'مبادرة إنسانية وتطوعية' : 'Humanitarian & Volunteer Initiative'}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                  {isAr
                    ? 'إغاثة، مطابخ، مياه، إيواء، صحة، كفالات، كوارث (تصنيف متعدد المحاور ومعجم ذكي)'
                    : 'Relief, food, water, shelter, health, orphan care (Multi-axis & Semantic Lexicon)'}
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* منظومة التصنيف الفئوي المناسبة لنوع الكيان */}
        {entityType === 'INDIVIDUAL_CREATOR' ? (
          <CreatorTaxonomySelector
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            searchResults={searchResults}
            currentLevel={currentLevel}
            currentParentItem={currentParentItem}
            currentSubItem={currentSubItem}
            rootCategories={rootCategories}
            subCategories={subCategories}
            specializations={specializations}
            primaryCategory={primaryCategory}
            primaryPathArabic={primaryPathArabic}
            secondaryCategories={secondaryCategories}
            isAddingSecondary={isAddingSecondary}
            maxSecondaryAllowed={maxSecondaryAllowed}
            onSelectRoot={selectRoot}
            onSelectSub={selectSub}
            onGoBack={goBack}
            onResetNavigation={resetNavigation}
            onSelectCategoryItem={handleSelectCategoryItem}
            onSelectSearchResult={handleSelectSearchResult}
            onRemoveSecondary={removeSecondary}
            onStartAddSecondary={() => setIsAddingSecondary(true)}
            onCancelAddSecondary={() => setIsAddingSecondary(false)}
          />
        ) : (
          <HumanitarianTaxonomySelector
            naturalStatement={humanitarian.naturalStatement}
            onNaturalStatementChange={humanitarian.setNaturalStatement}
            isAnalyzing={humanitarian.isAnalyzing}
            suggestion={humanitarian.suggestion}
            onRunAnalysis={humanitarian.runNaturalAnalysis}
            onApplySuggestion={(sug) => {
              humanitarian.applySuggestion(sug);
              onUpdateField('humanitarianPrimaryCategoryId', sug.suggestedPrimaryCategory.id);
              onUpdateField(
                'humanitarianSecondaryCategoryIds',
                sug.suggestedSecondaryCategories.map((c) => c.id)
              );
              onUpdateField(
                'humanitarianInterventionIds',
                sug.suggestedInterventions.map((i) => i.id)
              );
              onUpdateField(
                'humanitarianBeneficiaryIds',
                sug.suggestedBeneficiaries.map((b) => b.id)
              );
              onUpdateField(
                'humanitarianContextIds',
                sug.suggestedContexts.map((c) => c.id)
              );
              if (sug.suggestedPhase) {
                onUpdateField('humanitarianPhaseId', sug.suggestedPhase.id);
              }
            }}
            activeTab={humanitarian.activeTab}
            onTabChange={humanitarian.setActiveTab}
            primaryCategoryId={humanitarian.primaryCategoryId}
            onSelectPrimaryCategory={(catId) => {
              humanitarian.setPrimaryCategoryId(catId);
              onUpdateField('humanitarianPrimaryCategoryId', catId);
            }}
            secondaryCategoryIds={humanitarian.secondaryCategoryIds}
            onToggleSecondaryCategory={(catId) => {
              humanitarian.toggleSecondaryCategory(catId);
            }}
            interventionTypeIds={humanitarian.interventionTypeIds}
            onToggleIntervention={humanitarian.toggleIntervention}
            beneficiaryGroupIds={humanitarian.beneficiaryGroupIds}
            onToggleBeneficiary={humanitarian.toggleBeneficiary}
            crisisContextIds={humanitarian.crisisContextIds}
            onToggleContext={humanitarian.toggleContext}
            operationalPhaseId={humanitarian.operationalPhaseId}
            onSelectPhase={humanitarian.setOperationalPhaseId}
            orgNatureId={humanitarian.orgNatureId}
            onSelectOrgNature={humanitarian.setOrgNatureId}
            selectedChannels={humanitarian.selectedChannels}
            onToggleChannel={humanitarian.toggleDigitalChannel}
            onUpdateChannelUrl={humanitarian.updateChannelUrl}
            contentGoalIds={humanitarian.contentGoalIds}
            onToggleContentGoal={humanitarian.toggleContentGoal}
            fundingModelIds={humanitarian.fundingModelIds}
            onToggleFundingModel={humanitarian.toggleFundingModel}
            categories={humanitarian.categories}
            allCategories={humanitarian.allCategories}
            primaryCategory={humanitarian.primaryCategory}
            secondaryCategories={humanitarian.secondaryCategories}
            interventions={humanitarian.interventions}
            beneficiaries={humanitarian.beneficiaries}
            contexts={humanitarian.contexts}
            phases={humanitarian.phases}
            channels={humanitarian.channels}
            contentGoals={humanitarian.contentGoals}
            fundingModels={humanitarian.fundingModels}
            orgStructures={humanitarian.orgStructures}
            categorySearchQuery={humanitarian.categorySearchQuery}
            onCategorySearchChange={humanitarian.setCategorySearchQuery}
          />
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              {platformSelect} *
            </label>
            <select
              value={formData.platform}
              onChange={(e) => onUpdateField('platform', e.target.value as PlatformType)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-emerald-300 focus:outline-none focus:border-emerald-500 font-medium cursor-pointer"
            >
              {GEOGRAPHIC_ZONES.map((zone) => {
                const zonePlatforms = PLATFORMS_REGISTRY.filter((p) => p.geographicZone === zone.id);
                if (zonePlatforms.length === 0) return null;
                return (
                  <optgroup
                    key={zone.id}
                    label={`${zone.icon} ${isAr ? zone.nameAr : zone.nameEn}`}
                    className="bg-slate-900 text-slate-200 font-bold"
                  >
                    {zonePlatforms.map((plt) => (
                      <option
                        key={plt.type}
                        value={plt.type}
                        className="bg-slate-950 text-white font-normal py-1"
                      >
                        {isAr ? plt.nameAr : plt.nameEn} ({plt.representativeCountries.slice(0, 3).join('، ')})
                      </option>
                    ))}
                  </optgroup>
                );
              })}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-medium text-slate-300">
                {externalUrlInput} *
              </label>
              {urlValidation.status === 'VALID' && (
                <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-emerald-400" />
                  {isAr ? 'نطاق موثق' : 'Verified'}
                </span>
              )}
            </div>
            <input
              type="url"
              required
              value={formData.externalUrl}
              onChange={(e) => onUpdateField('externalUrl', e.target.value)}
              placeholder={getPlatformPlaceholder(formData.platform)}
              className={`w-full bg-slate-950 border rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none font-mono transition ${
                urlValidation.status === 'VALID'
                  ? 'border-emerald-500/60 focus:border-emerald-400'
                  : urlValidation.status === 'EMPTY'
                  ? 'border-slate-800 focus:border-emerald-500'
                  : 'border-amber-500/60 focus:border-amber-400'
              }`}
            />
            {urlValidation.status === 'VALID' ? (
              <div className="flex items-center gap-1.5 mt-1.5 text-[11px] text-emerald-400 font-medium animate-fade-in">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
                <span>{isAr ? urlValidation.messageAr : urlValidation.messageEn}</span>
              </div>
            ) : urlValidation.status !== 'EMPTY' ? (
              <div className="flex items-center gap-1.5 mt-1.5 text-[11px] text-amber-400 font-medium animate-fade-in">
                <AlertCircle className="w-3.5 h-3.5 shrink-0 text-amber-400" />
                <span>{isAr ? urlValidation.messageAr : urlValidation.messageEn}</span>
              </div>
            ) : (
              <span className="block mt-1 text-[10px] text-slate-500 font-mono">
                {isAr
                  ? `الصيغة المعتمدة: ${getPlatformPlaceholder(formData.platform)}`
                  : `Pattern: ${getPlatformPlaceholder(formData.platform)}`}
              </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              {phoneInput}
            </label>
            <input
              type="text"
              value={formData.phone}
              onChange={(e) => onUpdateField('phone', e.target.value)}
              placeholder="+970 599 000 000"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              {emailInput}
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => onUpdateField('email', e.target.value)}
              placeholder="contact@gaza-relief.org"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1">
            {descriptionInput}
          </label>
          <textarea
            rows={3}
            value={formData.description}
            onChange={(e) => onUpdateField('description', e.target.value)}
            placeholder={
              isAr
                ? 'نبذة مختصرة عن القناة وأعمال التغطية الإنسانية...'
                : 'Overview of channel coverage and relief efforts...'
            }
            className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="flex items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-50 text-white font-bold px-6 py-2.5 rounded-xl text-xs transition shadow-lg flex items-center justify-center gap-2 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>
              {isSubmitting
                ? isAr
                  ? 'جاري التحقق والربط السيادي...'
                  : 'Verifying & Linking...'
                : submitApplication}
            </span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-400 hover:text-slate-200 cursor-pointer"
          >
            {isAr ? 'إلغاء' : 'Cancel'}
          </button>
        </div>
      </form>
    </div>
  );
};
