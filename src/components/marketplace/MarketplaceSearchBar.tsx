import React from 'react';
import { Search, Youtube, Send, X as XIcon, Facebook, Instagram, Video, Globe } from 'lucide-react';
import { Language, CategoryType, PlatformType } from '../../types';
import { translations, getCategoryLabel } from '../../lib/i18n';

interface MarketplaceSearchBarProps {
  lang: Language;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  sortBy: string;
  onSortChange: (sortBy: any) => void;
  selectedCategory: CategoryType | 'ALL';
  onSelectCategory: (category: CategoryType | 'ALL') => void;
  selectedPlatform: PlatformType | 'ALL';
  onSelectPlatform: (platform: PlatformType | 'ALL') => void;
}

export const MarketplaceSearchBar: React.FC<MarketplaceSearchBarProps> = ({
  lang,
  searchQuery,
  onSearchChange,
  sortBy,
  onSortChange,
  selectedCategory,
  onSelectCategory,
  selectedPlatform,
  onSelectPlatform,
}) => {
  const t = translations[lang];

  const getPlatformIcon = (platform: PlatformType) => {
    switch (platform) {
      case 'YouTube':
        return <Youtube className="w-4 h-4 text-red-500" />;
      case 'Telegram':
        return <Send className="w-4 h-4 text-sky-400" />;
      case 'X':
        return <XIcon className="w-4 h-4 text-slate-200" />;
      case 'Facebook':
        return <Facebook className="w-4 h-4 text-blue-500" />;
      case 'Instagram':
        return <Instagram className="w-4 h-4 text-pink-500" />;
      case 'TikTok':
        return <Video className="w-4 h-4 text-teal-400" />;
      default:
        return <Globe className="w-4 h-4 text-emerald-400" />;
    }
  };

  const categories: CategoryType[] = [
    'FIELD_REPORTING',
    'RELIEF_AND_MEDICAL',
    'SHELTER_AND_FOOD',
    'CIVIL_DEFENSE_RESCUE',
    'YOUTH_AND_RESILIENCE',
    'COMMUNITY_NEWS',
  ];

  const platforms: PlatformType[] = ['Telegram', 'YouTube', 'X', 'Instagram', 'Facebook', 'TikTok'];

  return (
    <div className="bg-slate-900/80 backdrop-blur border border-slate-800 rounded-2xl p-4 space-y-4">
      <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
        {/* Search Bar */}
        <div className="relative w-full md:w-96">
          <Search className="absolute right-3.5 top-3 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={
              lang === 'ar'
                ? 'ابحث باسم الناشر، المبادرة، الدولة، الفئة، أو المجال...'
                : 'Search by publisher, initiative, country, category, or domain...'
            }
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pr-10 pl-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition"
          />
        </div>

        {/* Sort Selector */}
        <div className="flex items-center gap-2 w-full md:w-auto justify-end">
          <span className="text-xs text-slate-400 hidden sm:inline">{t.sortByLabel}</span>
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
            className="bg-slate-950 text-xs text-emerald-300 rounded-xl border border-slate-800 px-3 py-2 focus:outline-none focus:border-emerald-500 font-medium"
          >
            <option value="FAIR">{t.fairEngineSorting}</option>
            <option value="AI_UN_URGENCY">
              ⚡ {lang === 'ar' ? 'أولوية الطوارئ والمجاعة الأممية (AI Boost)' : 'UN Famine/Emergency Priority'}
            </option>
            <option value="VISITS_ASC">{t.visitCountSorting}</option>
            <option value="VISITS_DESC">{t.mostVisitedSorting}</option>
            <option value="NEWEST">{t.newestSorting}</option>
            <option value="VERIFICATION">{t.verificationSorting}</option>
          </select>
        </div>
      </div>

      {/* Category Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
        <button
          onClick={() => onSelectCategory('ALL')}
          className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition ${
            selectedCategory === 'ALL'
              ? 'bg-emerald-500 text-slate-950 font-bold'
              : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
          }`}
        >
          {t.filterCategory}
        </button>

        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => onSelectCategory(cat)}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition ${
              selectedCategory === cat
                ? 'bg-emerald-500 text-slate-950 font-bold'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
            }`}
          >
            {getCategoryLabel(cat, lang)}
          </button>
        ))}
      </div>

      {/* Platform Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs border-t border-slate-800/60 pt-3">
        <span className="text-slate-500 text-[11px] font-medium hidden sm:inline">
          {t.platformFilterLabel}
        </span>
        <button
          onClick={() => onSelectPlatform('ALL')}
          className={`px-2.5 py-1 rounded-md text-[11px] whitespace-nowrap transition ${
            selectedPlatform === 'ALL'
              ? 'bg-slate-700 text-white font-semibold'
              : 'bg-slate-950 text-slate-400 hover:text-white'
          }`}
        >
          {t.filterPlatform}
        </button>
        {platforms.map((plat) => (
          <button
            key={plat}
            onClick={() => onSelectPlatform(plat)}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] whitespace-nowrap transition ${
              selectedPlatform === plat
                ? 'bg-slate-700 text-white font-semibold'
                : 'bg-slate-950 text-slate-400 hover:text-white'
            }`}
          >
            {getPlatformIcon(plat)}
            <span>{plat}</span>
          </button>
        ))}
      </div>
    </div>
  );
};
