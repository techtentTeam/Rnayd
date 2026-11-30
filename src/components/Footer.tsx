import React from 'react';
import { Shield } from 'lucide-react';

import { Language, UserRole } from '../types';
import { translations } from '../lib/i18n';
import { COLOR_THEMES } from '../config/headerNavConfig';
import { getVisibleFooterSectorLinks } from '../lib/headerNavigationUtils';

interface FooterProps {
  lang: Language;
  role?: UserRole;
  currentTab?: string;
  onNavigate?: (tab: string) => void;
}

export const Footer: React.FC<FooterProps> = ({
  lang,
  role = 'SUPPORTER',
  currentTab = 'home',
  onNavigate,
}) => {
  const t = translations[lang];
  const isAr = lang === 'ar';
  const sectorLinks = React.useMemo(() => getVisibleFooterSectorLinks(role), [role]);

  return (
    <footer className="bg-slate-950 border-t border-slate-800 text-slate-400 text-xs pt-4 pb-20 md:pb-4 px-2 sm:px-3 lg:px-4 px-safe-edge mt-3">
      <div className="max-w-[1680px] mx-auto flex flex-col lg:flex-row justify-between items-start gap-4 lg:gap-8">
        {/* Brand & Purpose */}
        <div className="space-y-2 max-w-3xl">
          <div className="flex items-center gap-2 text-white font-bold text-sm sm:text-base">
            <Shield className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-400 shrink-0" />
            <span>{t.platformName}</span>
          </div>
          <p className="text-slate-400 leading-relaxed text-xs">
            {lang === 'ar'
              ? 'تقوم فلسفة منصة نور الأماني على حب الإنسان في تقديم المساعدة، وبسبب ذلك ورغم صعوبة دفع المال في كثير من الأحيان، بدأ الناس يستبدلون ذلك بمشاهدة فيديوهات الناشرين المحتاجين لدعم الآخرين، وهو فعل بسيط يستطيع أي شخص القيام به. الفئات في المرحلة الأولى هي غزة، بسبب الحصار وغياب فرص العمل واعتماد أهلها على المساعدات. وفي المراحل التالية تتوسع المبادرة إلى مناطق الحروب، ومناطق الكوارث، والتضامن مع الحالات المرضية، واللاجئين، والمبادرات الإنسانية والمجتمعية، وصغار المخترعين، وحماية الكوكب.'
              : 'The philosophy of Noor Al-Amani Platform is built on human compassion and helping others. Due to financial difficulties, people support publishers in need simply by watching their videos—a simple act anyone can do. The initial phase targets Gaza due to blockade, job scarcity, and reliance on aid, expanding in subsequent phases to war zones, disaster-stricken areas, medical cases, refugees, humanitarian and community initiatives, young inventors, and planetary protection.'}
          </p>
        </div>

        {/* Platform Sectors Quick Links */}
        <div className="w-full lg:w-auto lg:min-w-[360px] shrink-0">
          <h4 className="text-white font-semibold mb-2 border-b border-slate-800 pb-1">
            {t.footerSectorsTitle || (isAr ? 'قطاعات المنصة' : 'Platform Sectors')}
          </h4>
          <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-1">
            {sectorLinks.map((item) => {
              const ItemIcon = item.icon;
              const theme = COLOR_THEMES[item.color];
              const isActive = currentTab === item.tab;
              const label =
                (item.labelKey && t[item.labelKey]) ||
                (isAr ? item.labelAr : item.labelEn);
              const linkId = `footer-${item.tab}-sector-link`;
              const isElevatedItem = item.tab === 'analytics' || item.tab === 'errors' || item.tab === 'admin';

              return (
                <li key={item.tab}>
                  <button
                    id={linkId}
                    type="button"
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => onNavigate?.(item.tab)}
                    className={`w-full min-h-[40px] px-2 py-1.5 rounded-lg flex items-center gap-1.5 text-start transition-colors cursor-pointer touch-manipulation active:scale-[0.99] border ${
                      isActive
                        ? `${theme.bg} ${theme.text} ${theme.border} font-bold`
                        : isElevatedItem
                          ? `border-transparent ${theme.text} font-semibold hover:bg-slate-900/80`
                          : 'border-transparent text-slate-300 hover:bg-slate-900/80 hover:text-white'
                    }`}
                  >
                    <ItemIcon
                      className={`w-3.5 h-3.5 shrink-0 ${
                        isActive || isElevatedItem ? theme.iconColor : 'text-slate-400'
                      }`}
                    />
                    <span className="truncate">{label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="max-w-[1680px] mx-auto border-t border-slate-900 mt-4 pt-3 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-500">
        <p>
          © 2026 {t.platformName} - {lang === 'ar' ? 'قسم تحليل وتصميم النظم والحلول المؤسسية' : 'System Analysis & Enterprise Solution Architecture'}.
        </p>
        <p className="mt-1 sm:mt-0 font-mono">
          v1.0.4-GazaPilot (Enterprise Release)
        </p>
      </div>
    </footer>
  );
};
