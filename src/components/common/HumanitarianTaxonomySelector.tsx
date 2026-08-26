import React, { useState } from 'react';
import {
  Sparkles,
  Search,
  CheckCircle2,
  Layers,
  HeartHandshake,
  ShieldAlert,
  Users,
  AlertTriangle,
  Flame,
  Globe,
  Radio,
  ArrowRight,
  TrendingUp,
  RotateCcw,
  Check,
  Plus,
  X,
  BookOpen,
  Droplets,
  Home,
  HeartPulse,
  UtensilsCrossed,
  GraduationCap,
  Smile,
  Coins,
  Briefcase,
  Leaf,
  Sprout,
  UserCheck,
  Accessibility,
  Hammer,
  HelpCircle,
} from 'lucide-react';
import {
  HumanitarianCategory,
  HumanitarianInterventionType,
  TargetBeneficiaryGroup,
  CrisisContext,
  OperationalPhase,
  DigitalDocumentationChannel,
  ContentGoal,
  FundingModel,
  OrganizationalNature,
  HumanitarianClassificationSuggestion,
} from '../../modules/humanitarian-taxonomy/types';

export interface HumanitarianTaxonomySelectorProps {
  // Free text query & suggestion
  naturalStatement: string;
  onNaturalStatementChange: (val: string) => void;
  isAnalyzing: boolean;
  suggestion: HumanitarianClassificationSuggestion | null;
  onRunAnalysis: (text?: string) => void;
  onApplySuggestion: (sug: HumanitarianClassificationSuggestion) => void;

  // Active View Tab
  activeTab: 'NATURAL_PARSER' | 'MANUAL_MATRIX' | 'TAXONOMY_EXPLORER';
  onTabChange: (tab: 'NATURAL_PARSER' | 'MANUAL_MATRIX' | 'TAXONOMY_EXPLORER') => void;

  // Selected State
  primaryCategoryId: string;
  onSelectPrimaryCategory: (catId: string) => void;
  secondaryCategoryIds: string[];
  onToggleSecondaryCategory: (catId: string) => void;

  interventionTypeIds: string[];
  onToggleIntervention: (invId: string) => void;

  beneficiaryGroupIds: string[];
  onToggleBeneficiary: (benId: string) => void;

  crisisContextIds: string[];
  onToggleContext: (ctxId: string) => void;

  operationalPhaseId: string;
  onSelectPhase: (phaseId: string) => void;

  orgNatureId: string;
  onSelectOrgNature: (orgId: string) => void;

  selectedChannels: { platform: string; handleOrUrl: string }[];
  onToggleChannel: (platformName: string) => void;
  onUpdateChannelUrl: (platformName: string, url: string) => void;

  contentGoalIds: string[];
  onToggleContentGoal: (goalId: string) => void;

  fundingModelIds: string[];
  onToggleFundingModel: (modelId: string) => void;

  // Reference lists
  categories: HumanitarianCategory[];
  allCategories: HumanitarianCategory[];
  primaryCategory: HumanitarianCategory;
  secondaryCategories: HumanitarianCategory[];
  interventions: HumanitarianInterventionType[];
  beneficiaries: TargetBeneficiaryGroup[];
  contexts: CrisisContext[];
  phases: OperationalPhase[];
  channels: DigitalDocumentationChannel[];
  contentGoals: ContentGoal[];
  fundingModels: FundingModel[];
  orgStructures: OrganizationalNature[];

  // Search
  categorySearchQuery: string;
  onCategorySearchChange: (q: string) => void;
}

export const HumanitarianTaxonomySelector: React.FC<HumanitarianTaxonomySelectorProps> = ({
  naturalStatement,
  onNaturalStatementChange,
  isAnalyzing,
  suggestion,
  onRunAnalysis,
  onApplySuggestion,
  activeTab,
  onTabChange,
  primaryCategoryId,
  onSelectPrimaryCategory,
  secondaryCategoryIds,
  onToggleSecondaryCategory,
  interventionTypeIds,
  onToggleIntervention,
  beneficiaryGroupIds,
  onToggleBeneficiary,
  crisisContextIds,
  onToggleContext,
  operationalPhaseId,
  onSelectPhase,
  orgNatureId,
  onSelectOrgNature,
  selectedChannels,
  onToggleChannel,
  onUpdateChannelUrl,
  contentGoalIds,
  onToggleContentGoal,
  fundingModelIds,
  onToggleFundingModel,
  categories,
  allCategories,
  primaryCategory,
  secondaryCategories,
  interventions,
  beneficiaries,
  contexts,
  phases,
  channels,
  contentGoals,
  fundingModels,
  orgStructures,
  categorySearchQuery,
  onCategorySearchChange,
}) => {
  const [activeMatrixSection, setActiveMatrixSection] = useState<
    'AXIS_CATEGORY' | 'AXIS_INTERVENTION' | 'AXIS_BENEFICIARIES' | 'AXIS_CONTEXT' | 'AXIS_PHASE' | 'LAYER_DIGITAL'
  >('AXIS_CATEGORY');

  // Quick Preset Sentences
  const PRESET_EXAMPLES = [
    'نحن نساعد أطفالاً نازحين من خلال توفير الطعام والتعليم وننشر ما نفعله على يوتيوب للحصول على مشاهدات ودعم.',
    'توزيع وجبات يومية ومياه شرب للأسر المحاصرة في المخيمات وتوثيق العمليات عبر تيك توك وإنستغرام.',
    'إنشاء عيادة متنقلة وتوفير أدوية مجانية لمرضى الفشل الكلوي والأمراض المزمنة في مناطق الحرب.',
    'ترميم المنازل المتضررة بعد الزلزال وتوفير خيام ومستلزمات الشتاء للأسر التي فقدت بيوتها.',
    'تمكين الأمهات والأرامل من خلال ورش خياطة وتمليك أدوات إنتاج لتحقيق دخل مستدام.',
  ];

  // Helper to render Category Icon
  const renderCategoryIcon = (iconName: string, className = 'w-5 h-5') => {
    switch (iconName) {
      case 'HeartPulse':
        return <HeartPulse className={className} />;
      case 'UtensilsCrossed':
        return <UtensilsCrossed className={className} />;
      case 'Droplets':
        return <Droplets className={className} />;
      case 'Home':
        return <Home className={className} />;
      case 'ShieldAlert':
        return <ShieldAlert className={className} />;
      case 'Smile':
        return <Smile className={className} />;
      case 'GraduationCap':
        return <GraduationCap className={className} />;
      case 'MapPinOff':
        return <Globe className={className} />;
      case 'Coins':
        return <Coins className={className} />;
      case 'Briefcase':
        return <Briefcase className={className} />;
      case 'Flame':
        return <Flame className={className} />;
      case 'AlertOctagon':
        return <AlertTriangle className={className} />;
      case 'Leaf':
        return <Leaf className={className} />;
      case 'Sprout':
        return <Sprout className={className} />;
      case 'UserCheck':
        return <UserCheck className={className} />;
      case 'Accessibility':
        return <Accessibility className={className} />;
      case 'Users':
        return <Users className={className} />;
      case 'Hammer':
        return <Hammer className={className} />;
      default:
        return <HeartHandshake className={className} />;
    }
  };

  return (
    <div className="space-y-6" dir="rtl">
      {/* Top Selector Navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-2 bg-slate-900/90 border border-slate-800 rounded-2xl">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onTabChange('NATURAL_PARSER')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'NATURAL_PARSER'
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg shadow-emerald-950/40'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>المحلل الذكي للوصف البشري (NLP)</span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange('MANUAL_MATRIX')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'MANUAL_MATRIX'
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg shadow-emerald-950/40'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <Layers className="w-4 h-4 text-emerald-400" />
            <span>المصفوفة الخماسية + طبقة المحتوى</span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange('TAXONOMY_EXPLORER')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'TAXONOMY_EXPLORER'
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg shadow-emerald-950/40'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <BookOpen className="w-4 h-4 text-cyan-400" />
            <span>دليل الأمهات الـ 18 والمعايير الدولية</span>
          </button>
        </div>

        <div className="flex items-center gap-2 px-3 py-1 bg-slate-950/80 rounded-lg border border-slate-800/80 text-[11px] text-slate-400">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>معايير WHO & UN Cluster System</span>
        </div>
      </div>

      {/* TAB 1: NATURAL LANGUAGE PARSER */}
      {activeTab === 'NATURAL_PARSER' && (
        <div className="bg-gradient-to-b from-slate-900/90 to-slate-950/90 border border-slate-800/90 rounded-2xl p-5 sm:p-6 space-y-6 shadow-xl">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400">
                <Sparkles className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-slate-100">
                  ما القضية التي تعمل مبادرتك على معالجتها؟ (باللغة الطبيعية)
                </h3>
                <p className="text-xs text-slate-400">
                  اكتب وصفاً عفوياً لما تقدمه مبادرتك، وسيقوم المحرك الذكي بتحليله واقتراح كافة الأبعاد الإنسانية والرقمية.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="relative">
              <textarea
                value={naturalStatement}
                onChange={(e) => onNaturalStatementChange(e.target.value)}
                placeholder="مثال: نحن فريق شبابي نساعد أطفالاً نازحين في المخيمات عبر توفير وجبات طعام ساخنة وصفوف تعليم بديلة، ونوثق ذلك على يوتيوب وتيك توك لحشد الدعم..."
                rows={3}
                className="w-full bg-slate-950/90 border border-slate-800 rounded-xl p-4 text-xs sm:text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-all resize-none shadow-inner"
              />
              <button
                type="button"
                onClick={() => onRunAnalysis()}
                disabled={isAnalyzing || !naturalStatement.trim()}
                className="absolute bottom-3 left-3 flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-lg text-xs font-bold transition-all shadow-md cursor-pointer"
              >
                {isAnalyzing ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>جارٍ الاستخلاص والتصنيف...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                    <span>تحليل واقتراح الأبعاد الإنسانية</span>
                  </>
                )}
              </button>
            </div>

            {/* Quick Example Chips */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-medium text-slate-400">أو جرب أحد النماذج الميدانية الجاهزة:</span>
              <div className="flex flex-wrap gap-2">
                {PRESET_EXAMPLES.map((ex, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      onNaturalStatementChange(ex);
                      onRunAnalysis(ex);
                    }}
                    className="text-[11px] text-slate-300 bg-slate-800/60 hover:bg-slate-700/70 border border-slate-700/60 px-3 py-1.5 rounded-lg text-right transition-all hover:border-emerald-500/50"
                  >
                    «{ex.slice(0, 48)}...»
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Suggestion Card (Rule 10: "اقترحنا لك...") */}
          {suggestion && (
            <div className="bg-slate-950 border border-emerald-500/30 rounded-xl p-5 space-y-4 shadow-xl">
              <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 rounded-lg text-xs font-bold">
                    اقترحنا لك (نسبة الثقة: {suggestion.confidenceScore}%)
                  </span>
                  <span className="text-xs text-slate-400">
                    بناءً على الأبعاد المعيارية للعمل الإنساني
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onApplySuggestion(suggestion)}
                  className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition-all shadow-md cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>اعتماد الاقتراح وتعبئة الأبعاد</span>
                </button>
              </div>

              <p className="text-xs text-slate-300 bg-slate-900/80 p-3 rounded-lg border border-slate-800">
                {suggestion.explanationArabic}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800 space-y-1">
                  <span className="text-[11px] font-semibold text-emerald-400 block">
                    1. القضية الإنسانية الأساسية
                  </span>
                  <span className="text-xs font-bold text-slate-100">
                    {suggestion.suggestedPrimaryCategory.nameArabic}
                  </span>
                  {suggestion.suggestedSecondaryCategories.length > 0 && (
                    <div className="text-[10px] text-slate-400 pt-1">
                      ثانوية: {suggestion.suggestedSecondaryCategories.map((c) => c.nameArabic).join('، ')}
                    </div>
                  )}
                </div>

                <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800 space-y-1">
                  <span className="text-[11px] font-semibold text-amber-400 block">
                    2. نوع التدخل الإنساني
                  </span>
                  <span className="text-xs font-bold text-slate-100">
                    {suggestion.suggestedInterventions.map((i) => i.nameArabic).join(' + ')}
                  </span>
                </div>

                <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800 space-y-1">
                  <span className="text-[11px] font-semibold text-cyan-400 block">
                    3. الفئات السكانية المستفيدة
                  </span>
                  <span className="text-xs font-bold text-slate-100">
                    {suggestion.suggestedBeneficiaries.map((b) => b.nameArabic).join(' + ')}
                  </span>
                </div>

                <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800 space-y-1">
                  <span className="text-[11px] font-semibold text-rose-400 block">
                    4. سياق الأزمة / الحاجة
                  </span>
                  <span className="text-xs font-bold text-slate-100">
                    {suggestion.suggestedContexts.map((c) => c.nameArabic).join(' + ')}
                  </span>
                </div>

                <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800 space-y-1">
                  <span className="text-[11px] font-semibold text-indigo-400 block">
                    5. قنوات التوثيق والوصول
                  </span>
                  <span className="text-xs font-bold text-slate-100">
                    {suggestion.suggestedChannels.join(' • ')}
                  </span>
                </div>

                <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800 space-y-1">
                  <span className="text-[11px] font-semibold text-purple-400 block">
                    6. الهدف والنموذج الاقتصادي
                  </span>
                  <span className="text-xs font-bold text-slate-100">
                    {suggestion.suggestedContentGoals.map((g) => g.nameArabic).slice(0, 1).join(', ')} / {suggestion.suggestedFundingModels.map((m) => m.nameArabic).slice(0, 1).join(', ')}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: MANUAL MULTI-DIMENSIONAL MATRIX */}
      {activeTab === 'MANUAL_MATRIX' && (
        <div className="bg-slate-900/90 border border-slate-800/90 rounded-2xl p-5 sm:p-6 space-y-6 shadow-xl">
          {/* Section Selector Tabs */}
          <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
            {[
              { id: 'AXIS_CATEGORY', label: 'المحور 1: القضية الإنسانية (الأم)', icon: Layers },
              { id: 'AXIS_INTERVENTION', label: 'المحور 2: نوع التدخل', icon: HeartHandshake },
              { id: 'AXIS_BENEFICIARIES', label: 'المحور 3: الفئات المستفيدة', icon: Users },
              { id: 'AXIS_CONTEXT', label: 'المحور 4: سياق الأزمة', icon: AlertTriangle },
              { id: 'AXIS_PHASE', label: 'المحور 5: مرحلة التدخل', icon: TrendingUp },
              { id: 'LAYER_DIGITAL', label: 'الطبقة الرقمية: القنوات والتمويل', icon: Radio },
            ].map((tab) => {
              const IconComp = tab.icon;
              const isActive = activeMatrixSection === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveMatrixSection(tab.id as any)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                    isActive
                      ? 'bg-emerald-600 text-white shadow-md'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                  }`}
                >
                  <IconComp className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* AXIS 1: HUMANITARIAN ISSUE (ROOT & SECONDARY) */}
          {activeMatrixSection === 'AXIS_CATEGORY' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h4 className="text-sm font-bold text-slate-100">
                    المحور الأول — ماذا تعالج المبادرة؟ (الأمهات الـ 18)
                  </h4>
                  <p className="text-xs text-slate-400">
                    اختر <strong className="text-emerald-400">أماً رئيسية واحدة</strong> تمثل جوهر التدخل، ويمكنك إضافة حتى 4 قضايا إنسانية مساندة.
                  </p>
                </div>

                <div className="relative w-64">
                  <input
                    type="text"
                    value={categorySearchQuery}
                    onChange={(e) => onCategorySearchChange(e.target.value)}
                    placeholder="ابحث بين الأمهات الـ 18..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500 pr-8"
                  />
                  <Search className="w-3.5 h-3.5 text-slate-500 absolute right-2.5 top-2.5" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {categories.map((cat) => {
                  const isPrimary = cat.id === primaryCategoryId;
                  const isSecondary = secondaryCategoryIds.includes(cat.id);

                  return (
                    <div
                      key={cat.id}
                      className={`p-3.5 rounded-xl border transition-all text-right space-y-2 relative flex flex-col justify-between ${
                        isPrimary
                          ? 'bg-emerald-950/40 border-emerald-500/80 shadow-lg shadow-emerald-950/50 ring-1 ring-emerald-500/40'
                          : isSecondary
                          ? 'bg-slate-950/90 border-amber-500/60'
                          : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <div
                            className="p-2 rounded-lg border text-white"
                            style={{
                              backgroundColor: `${cat.accentColor}25`,
                              borderColor: `${cat.accentColor}50`,
                              color: cat.accentColor,
                            }}
                          >
                            {renderCategoryIcon(cat.iconName, 'w-4 h-4')}
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-500 font-mono block">
                              الأم {cat.order < 10 ? `0${cat.order}` : cat.order}
                            </span>
                            <span className="text-xs font-bold text-slate-100 block">
                              {cat.nameArabic}
                            </span>
                          </div>
                        </div>

                        {isPrimary && (
                          <span className="px-2 py-0.5 bg-emerald-500 text-slate-950 rounded-md text-[10px] font-extrabold">
                            رئيسية
                          </span>
                        )}
                        {isSecondary && (
                          <span className="px-2 py-0.5 bg-amber-500 text-slate-950 rounded-md text-[10px] font-extrabold">
                            مساندة
                          </span>
                        )}
                      </div>

                      <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
                        {cat.shortDescription}
                      </p>

                      <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => onSelectPrimaryCategory(cat.id)}
                          className={`text-[11px] px-2.5 py-1 rounded-lg font-bold transition-all ${
                            isPrimary
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                          }`}
                        >
                          {isPrimary ? 'تم التعيين كأم رئيسية' : 'تعيين كأم رئيسية'}
                        </button>

                        {!isPrimary && (
                          <button
                            type="button"
                            onClick={() => onToggleSecondaryCategory(cat.id)}
                            className={`text-[11px] px-2 py-1 rounded-lg font-semibold transition-all ${
                              isSecondary
                                ? 'bg-amber-500/20 text-amber-300 hover:bg-amber-500/30'
                                : 'text-slate-400 hover:text-slate-200'
                            }`}
                          >
                            {isSecondary ? 'إلغاء المساندة' : '+ إضافة كمساندة'}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* AXIS 2: TYPE OF INTERVENTION */}
          {activeMatrixSection === 'AXIS_INTERVENTION' && (
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-bold text-slate-100">
                  المحور الثاني — ماذا تفعل المبادرة تحديداً؟ (نوع التدخل)
                </h4>
                <p className="text-xs text-slate-400">
                  حدد أشكال التدخل العملي التي تقدمها المبادرة للمستفيدين (يمكن اختيار أكثر من نوع).
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {interventions.map((inv) => {
                  const isSelected = interventionTypeIds.includes(inv.id);
                  return (
                    <button
                      key={inv.id}
                      type="button"
                      onClick={() => onToggleIntervention(inv.id)}
                      className={`p-3.5 rounded-xl border text-right transition-all flex items-start gap-3 ${
                        isSelected
                          ? 'bg-amber-950/30 border-amber-500/80 shadow-md ring-1 ring-amber-500/40 text-amber-200'
                          : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 text-slate-300'
                      }`}
                    >
                      <div
                        className={`p-2 rounded-lg border mt-0.5 ${
                          isSelected
                            ? 'bg-amber-500/20 border-amber-500/40 text-amber-400'
                            : 'bg-slate-900 border-slate-800 text-slate-500'
                        }`}
                      >
                        <HeartHandshake className="w-4 h-4" />
                      </div>
                      <div className="space-y-1">
                        <span className="text-xs font-bold text-slate-100 block">
                          {inv.nameArabic}
                        </span>
                        <p className="text-[11px] text-slate-400 leading-relaxed">
                          {inv.description}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* AXIS 3: TARGET BENEFICIARIES */}
          {activeMatrixSection === 'AXIS_BENEFICIARIES' && (
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-bold text-slate-100">
                  المحور الثالث — لمن تتدخل المبادرة؟ (الفئات السكانية المستفيدة)
                </h4>
                <p className="text-xs text-slate-400">
                  حدد الفئات التي تستهدفها المبادرة بحمايتها أو تقديم الدعم لها.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {beneficiaries.map((ben) => {
                  const isSelected = beneficiaryGroupIds.includes(ben.id);
                  return (
                    <button
                      key={ben.id}
                      type="button"
                      onClick={() => onToggleBeneficiary(ben.id)}
                      className={`p-3.5 rounded-xl border text-right transition-all flex items-start gap-3 ${
                        isSelected
                          ? 'bg-cyan-950/30 border-cyan-500/80 shadow-md ring-1 ring-cyan-500/40 text-cyan-200'
                          : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 text-slate-300'
                      }`}
                    >
                      <div
                        className={`p-2 rounded-lg border mt-0.5 ${
                          isSelected
                            ? 'bg-cyan-500/20 border-cyan-500/40 text-cyan-400'
                            : 'bg-slate-900 border-slate-800 text-slate-500'
                        }`}
                      >
                        <Users className="w-4 h-4" />
                      </div>
                      <div className="space-y-1">
                        <span className="text-xs font-bold text-slate-100 block">
                          {ben.nameArabic}
                        </span>
                        <p className="text-[10px] text-slate-400">
                          عامل الهشاشة: {ben.vulnerabilityFactor}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* AXIS 4: CRISIS CONTEXT */}
          {activeMatrixSection === 'AXIS_CONTEXT' && (
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-bold text-slate-100">
                  المحور الرابع — في أي سياق تعمل المبادرة؟ (سياق الأزمة أو الحاجة)
                </h4>
                <p className="text-xs text-slate-400">
                  فصل سياق الكارثة عن نوع المساعدة يمنح المنصة قدرة فريدة على التحليل وتوجيه الدعم.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {contexts.map((ctx) => {
                  const isSelected = crisisContextIds.includes(ctx.id);
                  return (
                    <button
                      key={ctx.id}
                      type="button"
                      onClick={() => onToggleContext(ctx.id)}
                      className={`p-3.5 rounded-xl border text-right transition-all flex items-start gap-3 ${
                        isSelected
                          ? 'bg-rose-950/30 border-rose-500/80 shadow-md ring-1 ring-rose-500/40 text-rose-200'
                          : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 text-slate-300'
                      }`}
                    >
                      <div
                        className={`p-2 rounded-lg border mt-0.5 ${
                          isSelected
                            ? 'bg-rose-500/20 border-rose-500/40 text-rose-400'
                            : 'bg-slate-900 border-slate-800 text-slate-500'
                        }`}
                      >
                        <AlertTriangle className="w-4 h-4" />
                      </div>
                      <div className="space-y-1">
                        <span className="text-xs font-bold text-slate-100 block">
                          {ctx.nameArabic}
                        </span>
                        <span className="text-[10px] text-slate-500 block">
                          طبيعة الأزمة: {ctx.nature}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* AXIS 5: OPERATIONAL PHASE & ORG NATURE */}
          {activeMatrixSection === 'AXIS_PHASE' && (
            <div className="space-y-6">
              <div className="space-y-3">
                <h4 className="text-sm font-bold text-slate-100">
                  مرحلة دورة العمل الإنساني (Preparedness → Response → Recovery → Resilience)
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {phases.map((ph) => {
                    const isSelected = ph.id === operationalPhaseId;
                    return (
                      <button
                        key={ph.id}
                        type="button"
                        onClick={() => onSelectPhase(ph.id)}
                        className={`p-3.5 rounded-xl border text-right transition-all space-y-1 ${
                          isSelected
                            ? 'bg-emerald-950/30 border-emerald-500/80 ring-1 ring-emerald-500/40 text-emerald-200'
                            : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 text-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-100">
                            {ph.nameArabic}
                          </span>
                          <span className="text-[10px] text-slate-500 font-mono">
                            مرحلة {ph.standardCycleStep}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400">{ph.description}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t border-slate-800">
                <h4 className="text-sm font-bold text-slate-100">
                  الطبيعة التنظيمية لمن يقف وراء المبادرة
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {orgStructures.map((org) => {
                    const isSelected = org.id === orgNatureId;
                    return (
                      <button
                        key={org.id}
                        type="button"
                        onClick={() => onSelectOrgNature(org.id)}
                        className={`p-3.5 rounded-xl border text-right transition-all space-y-1 ${
                          isSelected
                            ? 'bg-indigo-950/30 border-indigo-500/80 ring-1 ring-indigo-500/40 text-indigo-200'
                            : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 text-slate-300'
                        }`}
                      >
                        <span className="text-xs font-bold text-slate-100 block">
                          {org.nameArabic}
                        </span>
                        <p className="text-[11px] text-slate-400">{org.description}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* LAYER: DIGITAL CHANNELS, CONTENT GOALS & FUNDING */}
          {activeMatrixSection === 'LAYER_DIGITAL' && (
            <div className="space-y-6">
              {/* Digital Channels */}
              <div className="space-y-3">
                <h4 className="text-sm font-bold text-slate-100">
                  قنوات النشر وتوثيق المحتوى الرقمي
                </h4>
                <p className="text-xs text-slate-400">
                  المنصات التي تنشر المبادرة إنجازاتها عبرها (ليست جزءاً من التصنيف الإنساني بل قنوات وصول).
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
                  {channels.map((ch) => {
                    const isSelected = selectedChannels.some((c) => c.platform === ch.platform);
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => onToggleChannel(ch.platform)}
                        className={`p-2.5 rounded-xl border text-center transition-all flex flex-col items-center justify-center gap-1.5 ${
                          isSelected
                            ? 'bg-emerald-950/40 border-emerald-500 text-emerald-300 font-bold'
                            : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        <Radio className="w-4 h-4 text-emerald-400" />
                        <span className="text-xs">{ch.nameArabic}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Content Goals */}
              <div className="space-y-3 pt-4 border-t border-slate-800">
                <h4 className="text-sm font-bold text-slate-100">
                  ما الهدف الوظيفي من المحتوى الرقمي للمبادرة؟
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {contentGoals.map((cg) => {
                    const isSelected = contentGoalIds.includes(cg.id);
                    return (
                      <button
                        key={cg.id}
                        type="button"
                        onClick={() => onToggleContentGoal(cg.id)}
                        className={`p-3 rounded-xl border text-right transition-all space-y-1 ${
                          isSelected
                            ? 'bg-purple-950/30 border-purple-500/80 text-purple-200'
                            : 'bg-slate-950/60 border-slate-800 text-slate-400'
                        }`}
                      >
                        <span className="text-xs font-bold text-slate-100 block">
                          {cg.nameArabic}
                        </span>
                        <p className="text-[10px] text-slate-400">{cg.description}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Funding Models */}
              <div className="space-y-3 pt-4 border-t border-slate-800">
                <h4 className="text-sm font-bold text-slate-100">
                  كيف تستمر المبادرة مالياً؟ (نموذج الاستدامة والتمويل)
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {fundingModels.map((fm) => {
                    const isSelected = fundingModelIds.includes(fm.id);
                    return (
                      <button
                        key={fm.id}
                        type="button"
                        onClick={() => onToggleFundingModel(fm.id)}
                        className={`p-3 rounded-xl border text-right transition-all space-y-1 ${
                          isSelected
                            ? 'bg-amber-950/30 border-amber-500/80 text-amber-200'
                            : 'bg-slate-950/60 border-slate-800 text-slate-400'
                        }`}
                      >
                        <span className="text-xs font-bold text-slate-100 block">
                          {fm.nameArabic}
                        </span>
                        <p className="text-[10px] text-slate-400">{fm.description}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: TAXONOMY EXPLORER (18 ROOTS WITH WHO/UN REFERENCES) */}
      {activeTab === 'TAXONOMY_EXPLORER' && (
        <div className="bg-slate-900/90 border border-slate-800/90 rounded-2xl p-5 sm:p-6 space-y-6 shadow-xl">
          <div className="space-y-2">
            <h4 className="text-sm sm:text-base font-bold text-slate-100 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-cyan-400" />
              <span>الدليل المعرفي لأمهات التصنيف الإنساني الـ 18 ومعايير WHO & UN Cluster System</span>
            </h4>
            <p className="text-xs text-slate-400">
              توصيف كامل وشامل لكل أم تصنيفية مع نطاقاتها الفرعية ومراجع الاستجابة للطوارئ الدولية.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {allCategories.map((cat) => (
              <div
                key={cat.id}
                className="bg-slate-950 border border-slate-800/80 rounded-xl p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div
                      className="p-2 rounded-lg border text-white"
                      style={{
                        backgroundColor: `${cat.accentColor}25`,
                        borderColor: `${cat.accentColor}50`,
                        color: cat.accentColor,
                      }}
                    >
                      {renderCategoryIcon(cat.iconName, 'w-5 h-5')}
                    </div>
                    <div>
                      <span className="text-xs font-mono text-slate-500">
                        الأم {cat.order < 10 ? `0${cat.order}` : cat.order} • {cat.code}
                      </span>
                      <h5 className="text-sm font-bold text-slate-100">{cat.nameArabic}</h5>
                      <span className="text-[11px] text-slate-400 font-sans">{cat.nameEnglish}</span>
                    </div>
                  </div>

                  <span className="px-2 py-0.5 bg-slate-900 text-slate-300 border border-slate-700 rounded text-[10px]">
                    {cat.standardReference}
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed bg-slate-900/40 p-2.5 rounded-lg">
                  {cat.shortDescription}
                </p>

                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold text-emerald-400 block">
                    المجالات والنطاقات الفرعية:
                  </span>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[10px] text-slate-400">
                    {cat.subDomains.map((sub, idx) => (
                      <li key={idx} className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                        <span>{sub}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CONSOLIDATED SOVEREIGN FORMULA STRIP (Rule 18) */}
      <div className="bg-slate-950 border border-emerald-500/30 rounded-2xl p-4 sm:p-5 shadow-xl space-y-2">
        <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
          <CheckCircle2 className="w-4 h-4" />
          <span>الوحدة المعلوماتية المعتمدة للمبادرة في نور الأماني:</span>
        </div>
        <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-medium">
          «مبادرة <strong className="text-emerald-300">{primaryCategory?.nameArabic || 'الغذاء والتغذية'}</strong>{' '}
          مستهدفةً{' '}
          <strong className="text-cyan-300">
            {beneficiaries
              .filter((b) => beneficiaryGroupIds.includes(b.id))
              .map((b) => b.nameArabic)
              .join(' و ') || 'المتضررين'}
          </strong>{' '}
          في سياق{' '}
          <strong className="text-rose-300">
            {contexts
              .filter((c) => crisisContextIds.includes(c.id))
              .map((c) => c.nameArabic)
              .join(' و ') || 'الأزمة'}
          </strong>
          ، تقدم{' '}
          <strong className="text-amber-300">
            {interventions
              .filter((i) => interventionTypeIds.includes(i.id))
              .map((i) => i.nameArabic)
              .join(' و ') || 'مساعدات إنسانية'}
          </strong>
          ، وتوثق أثرها عبر{' '}
          <strong className="text-indigo-300">
            {selectedChannels.map((c) => c.platform).join(' و ') || 'المنصات الرقمية'}
          </strong>{' '}
          لـ{' '}
          <strong className="text-purple-300">
            {contentGoals
              .filter((g) => contentGoalIds.includes(g.id))
              .map((g) => g.nameArabic)
              .join(' و ') || 'توثيق الأثر وحشد الدعم'}
          </strong>
          .»
        </p>
      </div>
    </div>
  );
};
