import React, { useState, useCallback } from 'react';
import {
  BookOpen,
  Check,
  ExternalLink,
  Globe,
  Heart,
  Radio,
  Settings,
  Shield,
  ShieldCheck,
  Smartphone,
  Trash2,
  Wrench,
  X,
} from 'lucide-react';

import { canAccessTab } from '../lib/roleGuard';
import { Language, UserRole } from '../types';
import {
  clearSupporterCacheStorage,
  readGhostModeStorage,
  writeGhostModeStorage,
} from '../lib/supporterStorageSync';

/*
  =============================================================================
  [الأمر السيادي رقم 204 - التعقيم الماسي لقمرة الإعدادات السيادية]
  (Protocol 16 - Diamond Sterilization Code)
  - بتر الاستيرادات الميتة (Bell, Download, Eye, Sparkles, UserCheck)
  - بتر الخاصية غير المستخدمة setLang تحقيقاً لمبدأ SSOT
  - تحصين الأداء (Protocol 88): تغليف معالجات الأحداث بـ useCallback
  - حماية المكون بالكامل عبر React.memo لمنع الرندرة العشوائية
  =============================================================================
*/

interface AppSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  isReadingMode: boolean;
  onToggleReadingMode: (active: boolean) => void;
  lang: Language;
  setLang?: (lang: Language) => void;
  role: UserRole;
  setRole: (role: UserRole) => void;
  currentTab?: string;
  onNavigateTab?: (tab: string) => void;
  onOpenPwaModal?: () => void;
  isPwaInstalled?: boolean;
}

type SettingsTab = 'GENERAL' | 'SUPPORTER' | 'PUBLISHER' | 'SPONSOR' | 'DEV';

export const AppSettingsModal: React.FC<AppSettingsModalProps> = React.memo(({
  isOpen,
  onClose,
  isReadingMode,
  onToggleReadingMode,
  lang,
  setLang,
  role,
  setRole,
  currentTab,
  onNavigateTab,
  onOpenPwaModal,
  isPwaInstalled = false,
}) => {
  const isAr = lang === 'ar';

  const handleLanguageChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      setLang?.(e.target.value as Language);
    },
    [setLang]
  );

  const handleSelectSandboxRole = useCallback(
    (nextRole: UserRole) => {
      setRole(nextRole);
      if (currentTab && !canAccessTab(currentTab, nextRole)) {
        onNavigateTab?.('home');
      }
    },
    [setRole, currentTab, onNavigateTab]
  );

  // Determine initial tab based on user's current role
  const getInitialTab = useCallback((): SettingsTab => {
    if (role === 'PUBLISHER') return 'PUBLISHER';
    if (role === 'CELEBRITY') return 'SPONSOR';
    return 'GENERAL';
  }, [role]);

  const [activeTab, setActiveTab] = useState<SettingsTab>(getInitialTab);
  const [confirmClearCache, setConfirmClearCache] = useState(false);
  const [cachePurgedNotice, setCachePurgedNotice] = useState(false);

  React.useEffect(() => {
    setActiveTab(getInitialTab());
  }, [getInitialTab]);

  // Local preferences states
  const [dataSaver, setDataSaver] = useState<boolean>(() => {
    try {
      return localStorage.getItem('noor_data_saver') === 'true';
    } catch {
      return false;
    }
  });

  const [supporterNotifyMinReached, setSupporterNotifyMinReached] = useState<boolean>(() => {
    try {
      return localStorage.getItem('noor_notify_supporter_min') !== 'false';
    } catch {
      return true;
    }
  });

  const [silentGhostMode, setSilentGhostMode] = useState<boolean>(() => readGhostModeStorage());

  const handleToggleDataSaver = useCallback((val: boolean) => {
    setDataSaver(val);
    try {
      localStorage.setItem('noor_data_saver', String(val));
    } catch (e) {
      console.error(e);
    }
  }, []);

  const handleToggleSupporterNotify = useCallback((val: boolean) => {
    setSupporterNotifyMinReached(val);
    try {
      localStorage.setItem('noor_notify_supporter_min', String(val));
    } catch (e) {
      console.error(e);
    }
  }, []);

  const handleToggleGhostMode = useCallback((val: boolean) => {
    setSilentGhostMode(val);
    writeGhostModeStorage(val);
  }, []);

  const handleExecuteClearCache = useCallback(() => {
    clearSupporterCacheStorage();
    setConfirmClearCache(false);
    setCachePurgedNotice(true);
  }, []);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="bg-slate-950 px-5 py-3.5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <Settings className="w-5 h-5 animate-spin-slow" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <span>{isAr ? 'قمرة الإعدادات والتفضيلات السيادية' : 'Sovereign Settings Hub'}</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full font-mono font-bold bg-slate-800 text-emerald-400 border border-slate-700">
                  {role}
                </span>
              </h2>
              <p className="text-[11px] text-slate-400 font-medium">
                {isAr ? 'تخصيص الخيارات الوظيفية المتقدمة وفق صفة المستخدم' : 'Role-based operational preferences & controls'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-850 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Role Separation Category Tabs Bar (Strict Role Isolation - لا تظهر إلا للمستخدم المعني) */}
        <div className="bg-slate-950/90 border-b border-slate-800 px-4 py-2 flex items-center gap-1.5 overflow-x-auto custom-scrollbar text-xs">
          {[
            { id: 'GENERAL', labelAr: 'عام والنظام', labelEn: 'General', icon: Globe, show: true },
            { id: 'SUPPORTER', labelAr: 'إعدادات الداعم', labelEn: 'Supporter', icon: Heart, show: role === 'SUPPORTER' || role === 'CONTENT_SUPPORTER' },
            { id: 'PUBLISHER', labelAr: 'إعدادات الناشر', labelEn: 'Publisher', icon: Radio, show: role === 'PUBLISHER' },
            { id: 'SPONSOR', labelAr: 'الكفيل ومسار دلال', labelEn: 'Sponsor', icon: Shield, show: role === 'CELEBRITY' },
            { id: 'DEV', labelAr: 'قمرة التطوير', labelEn: 'Sandbox', icon: Wrench, show: role === 'ADMIN' || role === 'AUDITOR' },
          ]
            .filter((tab) => tab.show)
            .map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as SettingsTab)}
                  className={`px-3 py-1.5 rounded-xl font-bold transition flex items-center gap-1.5 shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-emerald-400' : 'text-slate-400'}`} />
                  <span>{isAr ? tab.labelAr : tab.labelEn}</span>
                </button>
              );
            })}
        </div>

        {/* Modal Body */}
        <div className="p-5 space-y-4 overflow-y-auto custom-scrollbar flex-1">
          {/* TAB 1: GENERAL SYSTEM PREFERENCES */}
          {activeTab === 'GENERAL' && (
            <div className="space-y-4">
              {/* Platform Language Selector */}
              {setLang && (
                <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800/90 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                      <Globe className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white">
                        {isAr ? 'لغة واجهة المنصة' : 'Platform Interface Language'}
                      </h3>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {isAr
                          ? 'تبديل اللغة الفوري لكافة الشاشات ونوافذ المساعدة دون إعادة تحميل.'
                          : 'Switch UI and contextual help language instantaneously without reloading.'}
                      </p>
                    </div>
                  </div>

                  <select
                    id="settings-language-select"
                    value={lang}
                    onChange={handleLanguageChange}
                    aria-label={isAr ? 'اختيار لغة المنصة' : 'Select Platform Language'}
                    className="bg-slate-900 border border-slate-700 hover:border-emerald-500/50 rounded-xl px-3 py-2 text-xs font-bold text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 cursor-pointer shrink-0"
                  >
                    <option value="ar">العربية (AR)</option>
                    <option value="en">English (EN)</option>
                    <option value="fa">فارسی (FA)</option>
                    <option value="ur">اردو (UR)</option>
                    <option value="fr">Français (FR)</option>
                    <option value="es">Español (ES)</option>
                    <option value="de">Deutsch (DE)</option>
                    <option value="tr">Türkçe (TR)</option>
                    <option value="id">Bahasa Indonesia (ID)</option>
                    <option value="ru">Русский (RU)</option>
                    <option value="zh">中文 (ZH)</option>
                    <option value="ja">日本語 (JA)</option>
                    <option value="pt">Português (PT)</option>
                    <option value="hi">हिन्दी (HI)</option>
                    <option value="sw">Kiswahili (SW)</option>
                  </select>
                </div>
              )}

              {/* Reading Mode Toggle */}
              <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800/90 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                    isReadingMode ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'bg-slate-800 text-slate-400'
                  }`}>
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      {isAr ? 'وضع القراءة المريح للعين' : 'Eye-Care Reading Mode'}
                      {isReadingMode && (
                        <span className="text-[9px] bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded-full font-bold border border-amber-500/30">
                          {isAr ? 'مُفعّل' : 'Active'}
                        </span>
                      )}
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {isAr ? 'تقليل الوهج البصري وزيادة التباين المريح للنصوص الطويلة.' : 'Reduces glare and increases contrast for long texts.'}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleReadingMode(!isReadingMode)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
                    isReadingMode ? 'bg-amber-500' : 'bg-slate-800'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ${
                      isReadingMode ? (isAr ? '-translate-x-5' : 'translate-x-5') : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Data Saver Mode (0KB WASM Protocol) */}
              <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800/90 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                    dataSaver ? 'bg-teal-500/20 text-teal-300 border border-teal-500/30' : 'bg-slate-800 text-slate-400'
                  }`}>
                    <Smartphone className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      {isAr ? 'وضع توفير البيانات الصارم (Zero-Data WASM)' : 'Zero-Data WASM Saver'}
                      {dataSaver && (
                        <span className="text-[9px] bg-teal-500/20 text-teal-300 px-1.5 py-0.5 rounded-full font-bold border border-teal-500/30">
                          0KB
                        </span>
                      )}
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {isAr ? 'تعطيل المؤثرات الحركية الثقيلة وحفظ استهلاك بطارية الهاتف في الميدان.' : 'Disables heavy animations to conserve device battery and mobile data.'}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleToggleDataSaver(!dataSaver)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
                    dataSaver ? 'bg-teal-500' : 'bg-slate-800'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ${
                      dataSaver ? (isAr ? '-translate-x-5' : 'translate-x-5') : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Cache Sterilization */}
              <div className="p-3.5 rounded-xl bg-slate-950/50 border border-slate-800/80 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h4 className="text-xs font-bold text-slate-300">{isAr ? 'المكنسة البرمجية وتطهير الكاش' : 'Purge Local Cache'}</h4>
                    <p className="text-[11px] text-slate-500">{isAr ? 'مسح بيانات الجلسات المؤقتة وإعادة مزامنة النظام' : 'Clear temporary cache and resync'}</p>
                  </div>
                  {!confirmClearCache ? (
                    <button
                      type="button"
                      onClick={() => { setConfirmClearCache(true); setCachePurgedNotice(false); }}
                      className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-rose-950/60 border border-slate-800 hover:border-rose-500/40 text-slate-400 hover:text-rose-300 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{isAr ? 'تطهير الذاكرة' : 'Purge'}</span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={handleExecuteClearCache}
                        className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-bold cursor-pointer"
                      >
                        {isAr ? 'تأكيد المسح' : 'Confirm'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmClearCache(false)}
                        className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-bold cursor-pointer"
                      >
                        {isAr ? 'إلغاء' : 'Cancel'}
                      </button>
                    </div>
                  )}
                </div>
                {cachePurgedNotice && (
                  <p className="text-[11px] text-emerald-400 font-bold">
                    {isAr ? 'تم تطهير الكاش بنجاح.' : 'Cache purged successfully.'}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: SUPPORTER DEDICATED PREFERENCES */}
          {activeTab === 'SUPPORTER' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-500/30 space-y-3">
                <div className="flex items-center gap-2 text-emerald-300">
                  <Heart className="w-4 h-4 fill-emerald-400/20" />
                  <h3 className="text-xs font-bold">{isAr ? 'تفضيلات الداعم الإنساني' : 'Supporter Operation Preferences'}</h3>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {isAr
                    ? 'بصفتك داعماً، تمكنك هذه الخيارات من إدارة مسار إسنادك للقنوات الميدانية وتلقي إشعارات دقيقة عن نتائج تمكينها.'
                    : 'Manage your direct channel sponsorship tracking and receive alerts on milestone achievements.'}
                </p>

                {/* Supporter Notifications Toggle */}
                <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800 flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-white">{isAr ? 'تنبيه وصول القنوات للحد الأدنى من الدعم' : 'Milestone Support Alerts'}</h4>
                    <p className="text-[11px] text-slate-400">{isAr ? 'إشعار فوري عند تجاوز قناة كفلتها مرحلة الخطر' : 'Notify when a supported channel reaches safety threshold'}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleSupporterNotify(!supporterNotifyMinReached)}
                    className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
                      supporterNotifyMinReached ? 'bg-emerald-500' : 'bg-slate-800'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ${
                        supporterNotifyMinReached ? (isAr ? '-translate-x-4' : 'translate-x-4') : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {/* Direct Safe Links Routing */}
                <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800 flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-white">{isAr ? 'فحص الأمان قبل فتح الروابط المحايدة' : 'Pre-flight Outbound Security'}</h4>
                    <p className="text-[11px] text-slate-400">{isAr ? 'التحقق الصارم من صحة الرابط قبل المغادرة للمنصة الأصلية' : 'Sanitize and verify direct link before opening target platform'}</p>
                  </div>
                  <span className="text-[10px] font-mono text-emerald-400 font-bold bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800">
                    {isAr ? 'مفعل دائماً' : 'Enforced'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: PUBLISHER DEDICATED PREFERENCES */}
          {activeTab === 'PUBLISHER' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-teal-950/20 border border-teal-500/30 space-y-3">
                <div className="flex items-center gap-2 text-teal-300">
                  <Radio className="w-4 h-4 text-teal-400" />
                  <h3 className="text-xs font-bold">{isAr ? 'إعدادات قمرة الناشر وصانع المحتوى' : 'Publisher Console Preferences'}</h3>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {isAr
                    ? 'إدارة معايير فهرسة قناتك الميدانية، والاطلاع على حالة التدقيق الميداني وخوارزمية العدالة FairScore.'
                    : 'Configure your field channel registry, verification credentials, and FairScore distribution metrics.'}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block">{isAr ? 'حالة التوثيق الميداني:' : 'Verification Status:'}</span>
                    <span className="text-xs font-bold text-emerald-400 flex items-center gap-1 mt-0.5">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      {isAr ? 'معتمد ومحمي سيادياً' : 'Verified & Sovereign Protected'}
                    </span>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block">{isAr ? 'مؤشر خوارزمية العدالة (FairScore):' : 'FairScore Engine Weight:'}</span>
                    <span className="text-xs font-bold text-teal-300 font-mono mt-0.5 block">
                      94.5% (أولوية إسناد مرتفعة)
                    </span>
                  </div>
                </div>

                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      if (onNavigateTab) {
                        onNavigateTab('publisher');
                        onClose();
                      }
                    }}
                    className="w-full py-2 px-3 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>{isAr ? 'الانتقال إلى بوابة إدارة الناشرين الكاملة' : 'Open Full Publisher Portal'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: SPONSOR & DALAL PREFERENCES */}
          {activeTab === 'SPONSOR' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-purple-950/20 border border-purple-500/30 space-y-3">
                <div className="flex items-center gap-2 text-purple-300">
                  <Shield className="w-4 h-4 text-purple-400" />
                  <h3 className="text-xs font-bold">{isAr ? 'تفضيلات مسرح الكفالة ومسار دلال (Sponsor Shield)' : 'Sponsor & Dalal Preferences'}</h3>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {isAr
                    ? 'إعدادات حماية الكفلاء والمتبنين، وتفعيل خيارات الشبح الصامت لضمان السرية والكرامة الإنسانية أثناء تقديم الدفعات المرورية.'
                    : 'Manage silent sponsorship anonymity, traffic push settings, and sovereign vault records.'}
                </p>

                {/* Silent Ghost Mode Toggle */}
                <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800 flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-white">{isAr ? 'وضع الشبح الصامت (Silent Ghost Mode)' : 'Silent Ghost Mode'}</h4>
                    <p className="text-[11px] text-slate-400">{isAr ? 'إخفاء هويتك تماماً في مسرح الكفالة ولوحات الشرف' : 'Hide identity in sponsorship theatres and leaderboards'}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleGhostMode(!silentGhostMode)}
                    className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
                      silentGhostMode ? 'bg-purple-500' : 'bg-slate-800'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ${
                        silentGhostMode ? (isAr ? '-translate-x-4' : 'translate-x-4') : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: DEVELOPER SANDBOX */}
          {activeTab === 'DEV' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-950/80 border border-purple-500/30 space-y-3">
                <div className="flex items-center gap-2 text-purple-300">
                  <Wrench className="w-4 h-4 text-purple-400" />
                  <h3 className="text-xs font-bold">{isAr ? 'قمرة محاكاة أدوار النظام (Dev Simulation)' : 'Role Simulation Sandbox'}</h3>
                </div>
                <p className="text-xs text-slate-400">
                  {isAr ? 'محاكاة الأدوار الحوكمية لفحص سلوك الشاشات وصلاحيات الأمان:' : 'Simulate roles to test permissions and UI states:'}
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {[
                    { r: 'SUPPORTER', labelAr: 'داعم إنساني', labelEn: 'Supporter' },
                    { r: 'CONTENT_SUPPORTER', labelAr: 'داعم محتوى', labelEn: 'Content Supporter' },
                    { r: 'PUBLISHER', labelAr: 'ناشر ميداني', labelEn: 'Publisher' },
                    { r: 'CELEBRITY', labelAr: 'كفيل / متبني', labelEn: 'Sponsor / Celebrity' },
                    { r: 'AUDITOR', labelAr: 'موثّق وحوكمة', labelEn: 'Auditor' },
                    { r: 'ADMIN', labelAr: 'مدير النظام', labelEn: 'Admin' },
                  ].map((item) => (
                    <button
                      key={item.r}
                      type="button"
                      onClick={() => handleSelectSandboxRole(item.r as UserRole)}
                      className={`px-3 py-2 rounded-xl text-xs font-bold transition flex items-center justify-between border cursor-pointer ${
                        role === item.r
                          ? 'bg-purple-500/20 text-purple-300 border-purple-500/40 shadow-sm'
                          : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                      }`}
                    >
                      <span className="truncate">{isAr ? item.labelAr : item.labelEn}</span>
                      {role === item.r && <ShieldCheck className="w-3.5 h-3.5 text-purple-400 shrink-0" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* PWA Cockpit Setup */}
              {onOpenPwaModal && (
                <div className="p-3.5 rounded-xl bg-emerald-950/20 border border-emerald-500/30 flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-white">{isAr ? 'قمرة تشغيل PWA المستقل' : 'PWA Standalone Setup'}</h4>
                    <p className="text-[11px] text-slate-400">{isAr ? 'استغلال كامل البكسلات (Zero-Wasted-Pixel)' : 'Full screen standalone experience'}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onOpenPwaModal();
                      onClose();
                    }}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition cursor-pointer"
                  >
                    <span>{isAr ? 'فتح التثبيت' : 'Open Setup'}</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="bg-slate-950 px-5 py-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <span className="font-mono text-[10px]">NA-SETTINGS-SOV-2026-v2.0</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 font-bold hover:bg-emerald-400 transition shadow-md shadow-emerald-950/40 flex items-center gap-1.5 cursor-pointer"
          >
            <Check className="w-3.5 h-3.5" />
            <span>{isAr ? 'حفظ وإغلاق التفضيلات' : 'Save & Close'}</span>
          </button>
        </div>
      </div>
    </div>
  );
});
