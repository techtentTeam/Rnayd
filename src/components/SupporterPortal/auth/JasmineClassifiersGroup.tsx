import React from 'react';
import { Globe, Share2, Tag, UserCheck } from 'lucide-react';


interface JasmineClassifiersGroupProps {
  isAr: boolean;
  country: string;
  supporterCategory: string;
  contentCategory: string;
  platform: string;
  onCountryChange: (val: string) => void;
  onSupporterCategoryChange: (val: string) => void;
  onContentCategoryChange: (val: string) => void;
  onPlatformChange: (val: string) => void;
}

export const JasmineClassifiersGroup: React.FC<JasmineClassifiersGroupProps> = ({
  isAr,
  country,
  supporterCategory,
  contentCategory,
  platform,
  onCountryChange,
  onSupporterCategoryChange,
  onContentCategoryChange,
  onPlatformChange,
}) => {
  return (
    <div className="p-4 rounded-2xl bg-slate-950/80 border border-amber-500/30 space-y-3.5">
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-black text-amber-300 flex items-center gap-1.5">
          <Tag className="w-4 h-4 text-amber-400" />
          <span>{isAr ? '2. المصنّفات الأربعة لفهرسة وتصنيف الداعم (Jasmine Classifiers):' : '2. Four Indexing Classifiers:'}</span>
        </h4>
        <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-amber-500/10 text-amber-300 border border-amber-500/20">
          {isAr ? 'إجباري للفرز' : 'Indexed'}
        </span>
      </div>
      <p className="text-[11px] text-slate-400 leading-relaxed">
        {isAr
          ? 'هذه المصنّفات الأربعة تضمن ظهور حسابك في محرك البحث المتقدم بقطاع الياسمين لتمكين المتابعين والجمهور من الوصول إليك بدقة.'
          : 'These four mandatory classifiers index your account inside the Jasmine Sector search engine.'}
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Classifier 1: Country / Territory */}
        <div className="space-y-1">
          <label className="text-[11px] font-bold text-emerald-300 flex items-center gap-1">
            <Globe className="w-3.5 h-3.5 text-emerald-400" />
            <span>{isAr ? 'أ. الدولة / الإقليم:' : 'A. Country:'}</span>
          </label>
          <select
            value={country}
            onChange={(e) => onCountryChange(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400 cursor-pointer min-h-[42px]"
          >
            <option value="فلسطين">{isAr ? '🇵🇸 فلسطين' : 'Palestine'}</option>
            <option value="الأردن">{isAr ? '🇯🇴 الأردن' : 'Jordan'}</option>
            <option value="مصر">{isAr ? '🇪🇬 مصر' : 'Egypt'}</option>
            <option value="الإمارات">{isAr ? '🇦🇪 الإمارات' : 'UAE'}</option>
            <option value="قطر">{isAr ? '🇶🇦 قطر' : 'Qatar'}</option>
            <option value="السعودية">{isAr ? '🇸🇦 السعودية' : 'Saudi Arabia'}</option>
            <option value="الكويت">{isAr ? '🇰🇼 الكويت' : 'Kuwait'}</option>
            <option value="العراق">{isAr ? '🇮🇶 العراق' : 'Iraq'}</option>
            <option value="دولية">{isAr ? '🌐 دولة أخرى / إقليم دولي' : 'International'}</option>
          </select>
        </div>

        {/* Classifier 2: Supporter Category */}
        <div className="space-y-1">
          <label className="text-[11px] font-bold text-purple-300 flex items-center gap-1">
            <UserCheck className="w-3.5 h-3.5 text-purple-400" />
            <span>{isAr ? 'ب. صفة الداعم:' : 'B. Category:'}</span>
          </label>
          <select
            value={supporterCategory}
            onChange={(e) => onSupporterCategoryChange(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400 cursor-pointer min-h-[42px]"
          >
            <option value="شخصية عامة">{isAr ? '🌟 شخصية عامة / مشهور' : 'Public Figure'}</option>
            <option value="سفير إنساني">{isAr ? '🎗️ سفير إنساني' : 'Humanitarian Ambassador'}</option>
            <option value="كفيل مؤسسي">{isAr ? '🏛️ كفيل مؤسسي / شركة' : 'Institutional Sponsor'}</option>
            <option value="إعلامي وصحفي">{isAr ? '📰 إعلامي / صحفي' : 'Media Professional'}</option>
            <option value="داعم محتوى">{isAr ? '🎥 داعم محتوى وصانع أثر' : 'Content Supporter'}</option>
            <option value="داعم فردي">{isAr ? '🤝 داعم فردي / متطوع' : 'Individual Supporter'}</option>
          </select>
        </div>

        {/* Classifier 3: Content Domain / Field */}
        <div className="space-y-1">
          <label className="text-[11px] font-bold text-cyan-300 flex items-center gap-1">
            <Tag className="w-3.5 h-3.5 text-cyan-400" />
            <span>{isAr ? 'ج. نوع المحتوى / المجال:' : 'C. Domain:'}</span>
          </label>
          <select
            value={contentCategory}
            onChange={(e) => onContentCategoryChange(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400 cursor-pointer min-h-[42px]"
          >
            <option value="إنساني وإغاثي">{isAr ? '❤️ إنساني وإغاثي' : 'Humanitarian & Relief'}</option>
            <option value="إعلام وصحافة">{isAr ? '📰 إعلام وصحافة ميدانية' : 'Media & Journalism'}</option>
            <option value="معرفي وتعليمي">{isAr ? '🎓 معرفي وتعليمي' : 'Educational & Knowledge'}</option>
            <option value="فني وثقافي">{isAr ? '🎨 فني وثقافي' : 'Arts & Culture'}</option>
            <option value="تقني وميداني">{isAr ? '💻 تقني وميداني' : 'Tech & Field'}</option>
          </select>
        </div>

        {/* Classifier 4: Primary Platform */}
        <div className="space-y-1">
          <label className="text-[11px] font-bold text-amber-300 flex items-center gap-1">
            <Share2 className="w-3.5 h-3.5 text-amber-400" />
            <span>{isAr ? 'د. المنصة الرئيسية:' : 'D. Primary Platform:'}</span>
          </label>
          <select
            value={platform}
            onChange={(e) => onPlatformChange(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400 cursor-pointer min-h-[42px]"
          >
            <option value="YouTube">{isAr ? '▶️ YouTube (يوتيوب)' : 'YouTube'}</option>
            <option value="TikTok">{isAr ? '🎵 TikTok (تيك توك)' : 'TikTok'}</option>
            <option value="X">{isAr ? '𝕏 X / Twitter (إكس)' : 'X / Twitter'}</option>
            <option value="Telegram">{isAr ? '✈️ Telegram (تلغرام)' : 'Telegram'}</option>
            <option value="Instagram">{isAr ? '📸 Instagram (إنستغرام)' : 'Instagram'}</option>
            <option value="Facebook">{isAr ? '📘 Facebook (فيسبوك)' : 'Facebook'}</option>
          </select>
        </div>
      </div>
    </div>
  );
};
