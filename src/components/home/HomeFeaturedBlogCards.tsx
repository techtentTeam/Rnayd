import React, { useMemo } from 'react';
import { ArrowLeft, ArrowRight, BookOpen } from 'lucide-react';
import { Language } from '../../types';
import { isRTL, translations } from '../../lib/i18n';
import { CognitiveHelpButton } from '../common/CognitiveHelpButton';

interface HomeFeaturedBlogCardsProps {
  lang?: Language;
  isAr: boolean;
  onOpenBlogModal?: (sectionId?: string) => void;
}

export const HomeFeaturedBlogCards: React.FC<HomeFeaturedBlogCardsProps> = React.memo(({
  lang,
  isAr,
  onOpenBlogModal,
}) => {
  const activeLang: Language = lang || (isAr ? 'ar' : 'en');
  const t = translations[activeLang];
  const rtl = isRTL(activeLang);
  const ArrowIcon = rtl ? ArrowLeft : ArrowRight;

  const cqmLabels = useMemo(
    () => ({
      openTooltip: t.cqmOpenHelpTooltip,
      closeLabel: t.cqmCloseHelp,
      purposeLabel: t.cqmPurposeLabel,
      controlsLabel: t.cqmControlsLabel,
      instructionsLabel: t.cqmInstructionsLabel,
    }),
    [t]
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* Card 1 */}
      <div
        onClick={() => onOpenBlogModal?.('sec-title')}
        className="bg-slate-950 border border-emerald-500/30 hover:border-emerald-500/70 rounded-2xl p-5 space-y-3 cursor-pointer transition-all duration-300 hover:-translate-y-1 group relative shadow-lg"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-md border border-emerald-500/20">
            {isAr ? 'المقال المرجعي الرئيسي' : 'Featured Master Article'}
          </span>
          <div className="flex items-center gap-1.5 shrink-0">
            <ArrowIcon className="w-4 h-4 text-emerald-400 opacity-0 group-hover:opacity-100 transition duration-300" />
            <CognitiveHelpButton
              id="cqm-home-blog-1-btn"
              accent="emerald"
              isRtl={rtl}
              title={t.cqmHomeBlog1Title}
              purpose={t.cqmHomeBlog1Purpose}
              controls={t.cqmHomeBlog1Controls}
              instructions={t.cqmHomeBlog1Instructions}
              labels={cqmLabels}
            />
          </div>
        </div>

        <h3 className="text-base font-bold text-white group-hover:text-emerald-300 transition leading-snug">
          {isAr ? '1. كيف يمكن للتقنية أن تستعيد دورها الإنساني؟' : '1. How Can Technology Regain Its Human Role?'}
        </h3>
        <p className="text-xs text-slate-300 leading-relaxed font-medium">
          {isAr ? 'البعد الحضاري لنظرية اقتصاد الانتباه التبادلي - المفهوم، المبادئ، والميثاق الحضاري.' : 'The Civilizational Dimension of Reciprocal Attention Economy Theory.'}
        </p>

        <div className="pt-1 flex items-center justify-between text-xs font-bold text-emerald-400 border-t border-slate-900">
          <span className="flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5" />
            <span>{isAr ? 'اقرأ المقال كاملاً مع الفهرس' : 'Read Article & Index'}</span>
          </span>
          <span className="text-[11px] text-slate-400 font-normal">{isAr ? 'بقلم: فايز الجبالي' : 'By Fayez Al-Jebali'}</span>
        </div>
      </div>

      {/* Card 2 */}
      <div
        onClick={() => onOpenBlogModal?.('sec-1')}
        className="bg-slate-950 border border-slate-800 hover:border-teal-500/60 rounded-2xl p-5 space-y-3 cursor-pointer transition-all duration-300 hover:-translate-y-1 group relative shadow-lg"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold text-teal-400 bg-teal-500/10 px-2.5 py-0.5 rounded-md border border-teal-500/20">
            {isAr ? 'البعد الأول والرئيسي' : 'Human at the Center'}
          </span>
          <div className="flex items-center gap-1.5 shrink-0">
            <ArrowIcon className="w-4 h-4 text-teal-400 opacity-0 group-hover:opacity-100 transition duration-300" />
            <CognitiveHelpButton
              id="cqm-home-blog-2-btn"
              accent="teal"
              isRtl={rtl}
              title={t.cqmHomeBlog2Title}
              purpose={t.cqmHomeBlog2Purpose}
              controls={t.cqmHomeBlog2Controls}
              instructions={t.cqmHomeBlog2Instructions}
              labels={cqmLabels}
            />
          </div>
        </div>

        <h3 className="text-base font-bold text-white group-hover:text-teal-300 transition leading-snug">
          {isAr ? '2. إعادة الإنسان إلى مركز التقنية وتحويل الاتصال إلى علاقة' : '2. Human at Tech Center & Relations'}
        </h3>
        <p className="text-xs text-slate-300 leading-relaxed font-medium">
          {isAr ? 'الإنسان غاية التقنية الأساسية لتعزيز الكرامة والفرص وليس لزيادة معدلات الاستهلاك.' : 'Technology as a means for human dignity, not consumption.'}
        </p>

        <div className="pt-1 flex items-center justify-between text-xs font-bold text-teal-400 border-t border-slate-900">
          <span className="flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5" />
            <span>{isAr ? 'انتقل إلى القسم بداخل المدونة' : 'Jump to Section'}</span>
          </span>
          <span className="text-[11px] text-slate-400 font-normal">{isAr ? 'فايز الجبالي' : 'Fayez Al-Jebali'}</span>
        </div>
      </div>

      {/* Card 3 */}
      <div
        onClick={() => onOpenBlogModal?.('sec-3')}
        className="bg-slate-950 border border-slate-800 hover:border-amber-500/60 rounded-2xl p-5 space-y-3 cursor-pointer transition-all duration-300 hover:-translate-y-1 group relative shadow-lg"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold text-amber-400 bg-amber-500/10 px-2.5 py-0.5 rounded-md border border-amber-500/20">
            {isAr ? 'الانتباه والمسؤولية' : 'Attention & Responsibility'}
          </span>
          <div className="flex items-center gap-1.5 shrink-0">
            <ArrowIcon className="w-4 h-4 text-amber-400 opacity-0 group-hover:opacity-100 transition duration-300" />
            <CognitiveHelpButton
              id="cqm-home-blog-3-btn"
              accent="amber"
              isRtl={rtl}
              title={t.cqmHomeBlog3Title}
              purpose={t.cqmHomeBlog3Purpose}
              controls={t.cqmHomeBlog3Controls}
              instructions={t.cqmHomeBlog3Instructions}
              labels={cqmLabels}
            />
          </div>
        </div>

        <h3 className="text-base font-bold text-white group-hover:text-amber-300 transition leading-snug">
          {isAr ? '3. تحويل الانتباه إلى مسؤولية وثقافة مشاركة يومية' : '3. Attention into Daily Action'}
        </h3>
        <p className="text-xs text-slate-300 leading-relaxed font-medium">
          {isAr ? 'اعتبار الانتباه مسؤولية أخلاقية لربط التعاون الإنساني بالاستخدام اليومي للتقنية.' : 'Turning attention into ethical responsibility and social bridge.'}
        </p>

        <div className="pt-1 flex items-center justify-between text-xs font-bold text-amber-400 border-t border-slate-900">
          <span className="flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5" />
            <span>{isAr ? 'تصفح القسم في المدونة' : 'Read Section'}</span>
          </span>
          <span className="text-[11px] text-slate-400 font-normal">{isAr ? 'مدونة الفكر' : 'Blog Paper'}</span>
        </div>
      </div>

      {/* Card 4 */}
      <div
        onClick={() => onOpenBlogModal?.('sec-8')}
        className="bg-slate-950 border border-slate-800 hover:border-sky-500/60 rounded-2xl p-5 space-y-3 cursor-pointer transition-all duration-300 hover:-translate-y-1 group relative shadow-lg"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold text-sky-400 bg-sky-500/10 px-2.5 py-0.5 rounded-md border border-sky-500/20">
            {isAr ? 'الميثاق الحضاري' : 'Civilizational Covenant'}
          </span>
          <div className="flex items-center gap-1.5 shrink-0">
            <ArrowIcon className="w-4 h-4 text-sky-400 opacity-0 group-hover:opacity-100 transition duration-300" />
            <CognitiveHelpButton
              id="cqm-home-blog-4-btn"
              accent="sky"
              isRtl={rtl}
              title={t.cqmHomeBlog4Title}
              purpose={t.cqmHomeBlog4Purpose}
              controls={t.cqmHomeBlog4Controls}
              instructions={t.cqmHomeBlog4Instructions}
              labels={cqmLabels}
            />
          </div>
        </div>

        <h3 className="text-base font-bold text-white group-hover:text-sky-300 transition leading-snug">
          {isAr ? '4. الميثاق الحضاري لنظرية اقتصاد الانتباه التبادلي' : '4. Civilizational Covenant & Impact'}
        </h3>
        <p className="text-xs text-slate-300 leading-relaxed font-medium">
          {isAr ? 'وثيقة تحدد الغاية الحضارية: معيار نجاح التقنية بمدى ما تضيفه من كرامة واستدامة إنسانية.' : 'A document defining technology success by added human dignity and ecology.'}
        </p>

        <div className="pt-1 flex items-center justify-between text-xs font-bold text-sky-400 border-t border-slate-900">
          <span className="flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5" />
            <span>{isAr ? 'اقرأ الميثاق الحضاري كاملاً' : 'Read Full Covenant'}</span>
          </span>
          <span className="text-[11px] text-slate-400 font-normal">{isAr ? 'فايز الجبالي' : 'Fayez Al-Jebali'}</span>
        </div>
      </div>
    </div>
  );
});

HomeFeaturedBlogCards.displayName = 'HomeFeaturedBlogCards';
