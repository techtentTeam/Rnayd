import React, { useMemo, useState } from 'react';
import { Bookmark, ChevronDown, ChevronUp, RotateCcw, Search, SlidersHorizontal, Trash2 } from 'lucide-react';
import {
  GEOPOLITICAL_REGION_DIRECTORY,
  SCREEN_FILTER_PROFILE_CONFIG,
  SUPPORTED_LANGUAGE_DIRECTORY,
} from '../../../shared/adminFilterEngine';
import {
  ACCOUNT_STATUS_LABELS as STATUS_LABELS,
  RESTRICTION_TARGET_ROLE_LABELS as ROLE_LABELS,
  RESTRICTION_TARGET_ROLE_TAB_LABELS,
  RESTRICTION_TARGET_ROLE_VALUES,
} from '../../../shared/adminRestrictionPolicy';
import type {
  AdminManagedAccountRow,
  SavedAdminFilterPreset,
  SmartFilterScreenProfile,
  SupervisorDesk,
  UnifiedSmartFilterCriteria,
} from '../../../shared/types';

interface AdminSmartFilterTabProps {
  criteria: UnifiedSmartFilterCriteria;
  filteredAccounts: AdminManagedAccountRow[];
  desks: SupervisorDesk[];
  savedPresets: SavedAdminFilterPreset[];
  isMutating: boolean;
  onSelectScreenProfile: (profile: SmartFilterScreenProfile) => void;
  onUpdateCriteria: (patch: Partial<UnifiedSmartFilterCriteria>) => void;
  onResetCriteria: () => void;
  onSavePreset: (name: string, isShared: boolean) => Promise<boolean>;
  onApplyPreset: (preset: SavedAdminFilterPreset) => void;
  onDeletePreset: (id: string) => Promise<boolean>;
  onOpenAccountsWithFilter: () => void;
  defaultExtendedOpen?: boolean;
}

const PROFILE_ORDER: SmartFilterScreenProfile[] = [
  'HOME',
  'DIRECTORY',
  'PUBLISHER',
  'ADOPTER',
  'SUPPORTER',
  'CUSTOM',
];

export const AdminSmartFilterTab: React.FC<AdminSmartFilterTabProps> = React.memo(({
  criteria,
  filteredAccounts,
  desks,
  savedPresets,
  isMutating,
  onSelectScreenProfile,
  onUpdateCriteria,
  onResetCriteria,
  onSavePreset,
  onApplyPreset,
  onDeletePreset,
  onOpenAccountsWithFilter,
  defaultExtendedOpen = false,
}) => {
  const [presetName, setPresetName] = useState('');
  const [sharePreset, setSharePreset] = useState(true);
  const [showExtended, setShowExtended] = useState(defaultExtendedOpen);

  const selectedDesk = useMemo(
    () => (criteria.deskId === 'ALL' ? undefined : desks.find((d) => d.id === criteria.deskId)),
    [criteria.deskId, desks]
  );

  const isLanguageOutsideSelectedDesk = Boolean(
    selectedDesk && criteria.language !== 'ALL' && !selectedDesk.languages.includes(criteria.language)
  );

  const activeExtendedCount = [
    criteria.crisisNature,
    criteria.humanitarianCluster,
    criteria.category,
    criteria.entityType,
    criteria.platform,
    criteria.lifecycleStage,
  ].filter((val) => val !== 'ALL').length;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!presetName.trim()) return;
    const ok = await onSavePreset(presetName.trim(), sharePreset);
    if (ok) setPresetName('');
  };

  return (
    <div className="space-y-4">
      {/* Screen Profile Mirror Switcher */}
      <div className="rounded-xl bg-white dark:bg-slate-900 border border-neutral-200 dark:border-neutral-800 p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              محرك الفلترة الذكي الموحّد (محاكاة شاشات المنصة)
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {SCREEN_FILTER_PROFILE_CONFIG[criteria.screenProfile].descriptionAr}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onResetCriteria}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-neutral-50 dark:hover:bg-neutral-800 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>إعادة ضبط</span>
            </button>
            <button
              type="button"
              onClick={onOpenAccountsWithFilter}
              className="px-3 py-1.5 rounded-lg bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950 text-xs font-medium cursor-pointer whitespace-nowrap"
            >
              فتح النتائج في الحسابات
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {PROFILE_ORDER.map((prof) => {
            const active = criteria.screenProfile === prof;
            return (
              <button
                key={prof}
                type="button"
                onClick={() => onSelectScreenProfile(prof)}
                className={`px-3 py-2 rounded-lg border text-xs font-medium transition cursor-pointer whitespace-nowrap truncate ${
                  active
                    ? 'bg-slate-900 text-white border-slate-900 dark:bg-slate-100 dark:text-slate-950 dark:border-slate-100'
                    : 'bg-neutral-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-neutral-200 dark:border-neutral-800 hover:border-slate-400'
                }`}
              >
                {SCREEN_FILTER_PROFILE_CONFIG[prof].labelAr}
              </button>
            );
          })}
        </div>

        {/* Filter Inputs Matrix */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-2 border-t border-neutral-200 dark:border-neutral-800">
          <div className="relative sm:col-span-2 lg:col-span-2">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={criteria.searchQuery}
              onChange={(e) => onUpdateCriteria({ searchQuery: e.target.value })}
              placeholder="بحث بالاسم، المعرف، البريد، الدولة، المنصة..."
              className="w-full pr-9 pl-3 py-2 rounded-lg bg-neutral-50 dark:bg-slate-950 border border-neutral-200 dark:border-neutral-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-slate-500"
            />
          </div>

          <select
            value={criteria.accountRole}
            onChange={(e) =>
              onUpdateCriteria({ accountRole: e.target.value as UnifiedSmartFilterCriteria['accountRole'] })
            }
            className="px-2.5 py-2 rounded-lg bg-neutral-50 dark:bg-slate-950 border border-neutral-200 dark:border-neutral-800 text-xs text-slate-900 dark:text-white"
          >
            <option value="ALL">كل الأدوار</option>
            {RESTRICTION_TARGET_ROLE_VALUES.map((roleId) => (
              <option key={roleId} value={roleId}>
                {RESTRICTION_TARGET_ROLE_TAB_LABELS[roleId]}
              </option>
            ))}
          </select>

          <select
            value={criteria.accountStatus}
            onChange={(e) =>
              onUpdateCriteria({ accountStatus: e.target.value as UnifiedSmartFilterCriteria['accountStatus'] })
            }
            className="px-2.5 py-2 rounded-lg bg-neutral-50 dark:bg-slate-950 border border-neutral-200 dark:border-neutral-800 text-xs text-slate-900 dark:text-white"
          >
            <option value="ALL">كل الحالات</option>
            <option value="ACTIVE">نشط</option>
            <option value="PENDING">بانتظار المراجعة</option>
            <option value="DORMANT">خامل</option>
            <option value="RESTRICTED">مقيد</option>
            <option value="SUSPENDED">موقوف</option>
          </select>

          <select
            value={criteria.language}
            onChange={(e) =>
              onUpdateCriteria({ language: e.target.value as UnifiedSmartFilterCriteria['language'] })
            }
            className="px-2.5 py-2 rounded-lg bg-neutral-50 dark:bg-slate-950 border border-neutral-200 dark:border-neutral-800 text-xs text-slate-900 dark:text-white"
          >
            <option value="ALL">كل اللغات (15)</option>
            {SUPPORTED_LANGUAGE_DIRECTORY.map((l) => {
              const outsideDesk = selectedDesk ? !selectedDesk.languages.includes(l.code) : false;
              return (
                <option key={l.code} value={l.code}>
                  {l.labelAr} ({l.nativeName}){outsideDesk ? ' — خارج نطاق المكتب' : ''}
                </option>
              );
            })}
          </select>

          <select
            value={criteria.continent}
            onChange={(e) =>
              onUpdateCriteria({ continent: e.target.value as UnifiedSmartFilterCriteria['continent'] })
            }
            className="px-2.5 py-2 rounded-lg bg-neutral-50 dark:bg-slate-950 border border-neutral-200 dark:border-neutral-800 text-xs text-slate-900 dark:text-white"
          >
            <option value="ALL">كل القارات</option>
            <option value="ASIA">آسيا</option>
            <option value="AFRICA">أفريقيا</option>
            <option value="EUROPE">أوروبا</option>
            <option value="NORTH_AMERICA">أمريكا الشمالية</option>
            <option value="SOUTH_AMERICA">أمريكا الجنوبية</option>
            <option value="OCEANIA">أوقيانوسيا</option>
          </select>

          <select
            value={criteria.geopoliticalRegion}
            onChange={(e) =>
              onUpdateCriteria({
                geopoliticalRegion: e.target.value as UnifiedSmartFilterCriteria['geopoliticalRegion'],
              })
            }
            className="px-2.5 py-2 rounded-lg bg-neutral-50 dark:bg-slate-950 border border-neutral-200 dark:border-neutral-800 text-xs text-slate-900 dark:text-white"
          >
            <option value="ALL">كل الأقاليم الجيوسياسية</option>
            {GEOPOLITICAL_REGION_DIRECTORY.map((r) => (
              <option key={r.code} value={r.code}>
                {r.labelAr}
              </option>
            ))}
          </select>

          <input
            type="text"
            value={criteria.country}
            onChange={(e) => onUpdateCriteria({ country: e.target.value })}
            placeholder="الدولة (مثال: Yemen, Sudan)"
            className="px-2.5 py-2 rounded-lg bg-neutral-50 dark:bg-slate-950 border border-neutral-200 dark:border-neutral-800 text-xs text-slate-900 dark:text-white"
          />

          <select
            value={criteria.deskId}
            onChange={(e) => onUpdateCriteria({ deskId: e.target.value })}
            className="px-2.5 py-2 rounded-lg bg-neutral-50 dark:bg-slate-950 border border-neutral-200 dark:border-neutral-800 text-xs text-slate-900 dark:text-white"
          >
            <option value="ALL">كل مكاتب الإشراف</option>
            {desks.map((d) => (
              <option key={d.id} value={d.id}>
                {d.nameAr}
                {d.status === 'PAUSED' ? ' (موقوف مؤقتاً)' : d.status === 'ARCHIVED' ? ' (مؤرشف)' : ''}
              </option>
            ))}
          </select>
          {isLanguageOutsideSelectedDesk && selectedDesk && (
            <p className="text-[11px] text-amber-600 dark:text-amber-400 self-center">
              تنبيه: اللغة المختارة خارج لغات «{selectedDesk.nameAr}»، مما قد يُظهر نتائج فارغة.
            </p>
          )}

          <select
            value={criteria.verificationTier}
            onChange={(e) =>
              onUpdateCriteria({
                verificationTier: e.target.value as UnifiedSmartFilterCriteria['verificationTier'],
              })
            }
            className="px-2.5 py-2 rounded-lg bg-neutral-50 dark:bg-slate-950 border border-neutral-200 dark:border-neutral-800 text-xs text-slate-900 dark:text-white"
          >
            <option value="ALL">كل مستويات التوثيق</option>
            <option value="PLATINUM">بلاتيني</option>
            <option value="GOLD">ذهبي</option>
            <option value="BASIC">أساسي</option>
          </select>

          <select
            value={criteria.hasActiveRestrictions}
            onChange={(e) =>
              onUpdateCriteria({
                hasActiveRestrictions: e.target.value as UnifiedSmartFilterCriteria['hasActiveRestrictions'],
              })
            }
            className="px-2.5 py-2 rounded-lg bg-neutral-50 dark:bg-slate-950 border border-neutral-200 dark:border-neutral-800 text-xs text-slate-900 dark:text-white"
          >
            <option value="ALL">حالة القيود (الكل)</option>
            <option value="YES">لديهم قيود نشطة فقط</option>
            <option value="NO">بدون قيود نشطة</option>
          </select>

          <select
            value={criteria.sortBy}
            onChange={(e) =>
              onUpdateCriteria({ sortBy: e.target.value as UnifiedSmartFilterCriteria['sortBy'] })
            }
            className="px-2.5 py-2 rounded-lg bg-neutral-50 dark:bg-slate-950 border border-neutral-200 dark:border-neutral-800 text-xs text-slate-900 dark:text-white"
          >
            <option value="FAIR">الأعلى في العدالة (FairScore)</option>
            <option value="AI_UN_URGENCY">الأولوية الأممية والأثر</option>
            <option value="VERIFICATION">مستوى التوثيق</option>
            <option value="VISITS_DESC">الأكثر زيارات مرجعية</option>
            <option value="VISITS_ASC">الأقل زيارات مرجعية</option>
            <option value="MOST_RESTRICTIONS">الأكثر قيوداً</option>
            <option value="NEWEST_ACCOUNT">الأحدث تحديثاً</option>
            <option value="NAME_ASC">الاسم أبجدياً</option>
          </select>
        </div>

        {/* Extended Filters Toggle & Collapsible Matrix */}
        <div className="pt-2 border-t border-neutral-200 dark:border-neutral-800 space-y-2.5">
          <button
            type="button"
            id="btn-toggle-extended-smart-filters"
            onClick={() => setShowExtended((prev) => !prev)}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-slate-950 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-slate-400 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
            <span>أدوات الفلترة الموسّعة (الأزمة، التصنيف، الكيان، المنصة، المرحلة)</span>
            {activeExtendedCount > 0 && (
              <span className="px-1.5 py-0.5 rounded bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950 font-mono text-[10px]">
                {activeExtendedCount}
              </span>
            )}
            {showExtended ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {showExtended && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              <select
                value={criteria.crisisNature}
                onChange={(e) =>
                  onUpdateCriteria({ crisisNature: e.target.value as UnifiedSmartFilterCriteria['crisisNature'] })
                }
                className="px-2.5 py-2 rounded-lg bg-neutral-50 dark:bg-slate-950 border border-neutral-200 dark:border-neutral-800 text-xs text-slate-900 dark:text-white"
              >
                <option value="ALL">كل طبائع الأزمات</option>
                <option value="WAR_CONFLICT">حرب / نزاع</option>
                <option value="SIEGE_MANUFACTURED_FAMINE">حصار وتجويع ممنهج</option>
                <option value="STATE_EXPROPRIATION_DISPLACEMENT">تهجير ومصادرة قسرية</option>
                <option value="REFUGEE_DISPLACEMENT">نزوح ولجوء</option>
                <option value="ECONOMIC_COLLAPSE">انهيار اقتصادي</option>
                <option value="NATURAL_DISASTER">كارثة طبيعية</option>
                <option value="CLIMATE_DROUGHT">جفاف ومناخ</option>
                <option value="HEALTH_EMERGENCY">طوارئ صحية</option>
                <option value="FAMINE_FOOD_CRISIS">مجاعة / أزمة غذاء</option>
              </select>

              <select
                value={criteria.humanitarianCluster}
                onChange={(e) =>
                  onUpdateCriteria({
                    humanitarianCluster: e.target.value as UnifiedSmartFilterCriteria['humanitarianCluster'],
                  })
                }
                className="px-2.5 py-2 rounded-lg bg-neutral-50 dark:bg-slate-950 border border-neutral-200 dark:border-neutral-800 text-xs text-slate-900 dark:text-white"
              >
                <option value="ALL">كل القطاعات الإنسانية</option>
                <option value="FOOD_SECURITY_NUTRITION">الأمن الغذائي والتغذية</option>
                <option value="HEALTH_EPIDEMIC">الصحة والأوبئة</option>
                <option value="WASH_WATER_SANITATION">المياه والإصحاح</option>
                <option value="SHELTER_NFI">الإيواء</option>
                <option value="CHILD_PROTECTION_EDUCATION">حماية الطفل والتعليم</option>
                <option value="EARLY_RECOVERY_LIVELIHOODS">التعافي المبكر وسبل العيش</option>
              </select>

              <select
                value={criteria.category}
                onChange={(e) =>
                  onUpdateCriteria({ category: e.target.value as UnifiedSmartFilterCriteria['category'] })
                }
                className="px-2.5 py-2 rounded-lg bg-neutral-50 dark:bg-slate-950 border border-neutral-200 dark:border-neutral-800 text-xs text-slate-900 dark:text-white"
              >
                <option value="ALL">كل فئات المحتوى</option>
                <option value="FIELD_REPORTING">تغطية ميدانية</option>
                <option value="RELIEF_AND_MEDICAL">إغاثة وطب</option>
                <option value="SHELTER_AND_FOOD">إيواء وغذاء</option>
                <option value="CIVIL_DEFENSE_RESCUE">دفاع مدني وإنقاذ</option>
                <option value="YOUTH_AND_RESILIENCE">شباب وصمود</option>
                <option value="COMMUNITY_NEWS">أخبار مجتمعية</option>
                <option value="CRISIS_ZONE">مناطق أزمات</option>
                <option value="HUMANITARIAN_AID">مساعدات إنسانية</option>
                <option value="ECO_INITIATIVE">مبادرات بيئية</option>
                <option value="INNOVATION_HUB">ابتكار وتمكين</option>
              </select>

              <select
                value={criteria.entityType}
                onChange={(e) =>
                  onUpdateCriteria({ entityType: e.target.value as UnifiedSmartFilterCriteria['entityType'] })
                }
                className="px-2.5 py-2 rounded-lg bg-neutral-50 dark:bg-slate-950 border border-neutral-200 dark:border-neutral-800 text-xs text-slate-900 dark:text-white"
              >
                <option value="ALL">كل أنواع الكيانات</option>
                <option value="INDIVIDUAL_CREATOR">صانع محتوى فردي</option>
                <option value="COLLECTIVE_VOLUNTEER_INITIATIVE">مبادرة تطوعية جماعية</option>
              </select>

              <select
                value={criteria.platform}
                onChange={(e) =>
                  onUpdateCriteria({ platform: e.target.value as UnifiedSmartFilterCriteria['platform'] })
                }
                className="px-2.5 py-2 rounded-lg bg-neutral-50 dark:bg-slate-950 border border-neutral-200 dark:border-neutral-800 text-xs text-slate-900 dark:text-white"
              >
                <option value="ALL">كل المنصات</option>
                <option value="YouTube">YouTube</option>
                <option value="TikTok">TikTok</option>
                <option value="Facebook">Facebook</option>
                <option value="Instagram">Instagram</option>
                <option value="Telegram">Telegram</option>
                <option value="X">X</option>
                <option value="WhatsApp">WhatsApp</option>
                <option value="Rumble">Rumble</option>
                <option value="Vimeo">Vimeo</option>
                <option value="Twitch">Twitch</option>
                <option value="Kick">Kick</option>
                <option value="Substack">Substack</option>
                <option value="Website">Website</option>
                <option value="Dailymotion">Dailymotion</option>
                <option value="PeerTube">PeerTube</option>
                <option value="Odysee">Odysee</option>
                <option value="Bilibili">Bilibili</option>
                <option value="VKVideo">VKVideo</option>
                <option value="Kwai">Kwai</option>
              </select>

              <select
                value={criteria.lifecycleStage}
                onChange={(e) =>
                  onUpdateCriteria({
                    lifecycleStage: e.target.value as UnifiedSmartFilterCriteria['lifecycleStage'],
                  })
                }
                className="px-2.5 py-2 rounded-lg bg-neutral-50 dark:bg-slate-950 border border-neutral-200 dark:border-neutral-800 text-xs text-slate-900 dark:text-white"
              >
                <option value="ALL">كل مراحل دورة الحياة</option>
                <option value="REGISTRATION">التسجيل</option>
                <option value="VERIFICATION_PENDING">بانتظار التحقق</option>
                <option value="ACTIVE_SUPPORT">مدرج بقوائم الدعم</option>
                <option value="GROWTH">النمو</option>
                <option value="DALAL_TRANSITION">الانتقال إلى دلال</option>
                <option value="STABILIZATION">الاستقرار</option>
                <option value="RAEDA_SUCCESS">الانتقال إلى رائدة</option>
                <option value="GRADUATED">خروج مكتمل</option>
              </select>
            </div>
          )}
        </div>

        {/* Save Filter Preset Row */}
        <form onSubmit={handleSave} className="flex flex-wrap items-center gap-2 pt-2 border-t border-neutral-200 dark:border-neutral-800">
          <input
            type="text"
            value={presetName}
            onChange={(e) => setPresetName(e.target.value)}
            placeholder="اسم قالب الفلترة لحفظه..."
            className="flex-1 min-w-[200px] px-3 py-1.5 rounded-lg bg-neutral-50 dark:bg-slate-950 border border-neutral-200 dark:border-neutral-800 text-xs text-slate-900 dark:text-white"
          />
          <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={sharePreset}
              onChange={(e) => setSharePreset(e.target.checked)}
            />
            <span>مشاركة مع المشرفين</span>
          </label>
          <button
            type="submit"
            disabled={isMutating || !presetName.trim()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 text-xs font-medium text-slate-800 dark:text-slate-200 hover:bg-neutral-50 dark:hover:bg-neutral-800 disabled:opacity-50 cursor-pointer"
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>حفظ القالب</span>
          </button>
        </form>

        {savedPresets.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-[11px] text-slate-500 dark:text-slate-400">القوالب المحفوظة:</span>
            {savedPresets.map((p) => (
              <div
                key={p.id}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-neutral-100 dark:bg-slate-800 border border-neutral-200 dark:border-neutral-700 text-xs"
              >
                <button
                  type="button"
                  onClick={() => onApplyPreset(p)}
                  className="text-slate-800 dark:text-slate-200 hover:underline cursor-pointer"
                >
                  {p.name}
                </button>
                <button
                  type="button"
                  onClick={() => void onDeletePreset(p.id)}
                  className="text-slate-400 hover:text-rose-600 cursor-pointer"
                  aria-label="حذف القالب"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Live Preview Results */}
      <div className="rounded-xl bg-white dark:bg-slate-900 border border-neutral-200 dark:border-neutral-800 overflow-hidden">
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-neutral-200 dark:border-neutral-800 text-xs">
          <span className="font-bold text-slate-900 dark:text-white">
            نتائج المعاينة الفورية
          </span>
          <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
            {filteredAccounts.length} سجل مطابق
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead>
              <tr className="border-b border-neutral-200 dark:border-neutral-800 text-slate-500 dark:text-slate-400 bg-neutral-50/70 dark:bg-slate-950/50">
                <th className="py-2 px-4 font-medium">الاسم</th>
                <th className="py-2 px-3 font-medium">الدور</th>
                <th className="py-2 px-3 font-medium">الدولة · المنصة</th>
                <th className="py-2 px-3 font-medium text-center">التوثيق</th>
                <th className="py-2 px-3 font-medium text-center">العدالة</th>
                <th className="py-2 px-3 font-medium text-center">القيود</th>
                <th className="py-2 px-3 font-medium text-center">الحالة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200/70 dark:divide-neutral-800">
              {filteredAccounts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500 dark:text-slate-400">
                    لا توجد سجلات تطابق معايير الفلترة الحالية.
                  </td>
                </tr>
              ) : (
                filteredAccounts.slice(0, 40).map((row) => (
                  <tr key={`${row.role}:${row.id}`} className="h-10 hover:bg-neutral-50 dark:hover:bg-neutral-800/40">
                    <td className="px-4 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {row.name}
                    </td>
                    <td className="px-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {ROLE_LABELS[row.role] || row.role}
                    </td>
                    <td className="px-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {[row.country, row.platform].filter(Boolean).join(' · ') || '—'}
                    </td>
                    <td className="px-3 text-center text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {row.verificationTier || '—'}
                    </td>
                    <td className="px-3 text-center font-mono tabular-nums text-slate-700 dark:text-slate-200">
                      {row.fairScore ?? '—'}
                    </td>
                    <td
                      className={`px-3 text-center font-mono tabular-nums ${
                        row.activeRestrictionsCount > 0
                          ? 'text-rose-600 dark:text-rose-400 font-semibold'
                          : 'text-slate-500'
                      }`}
                    >
                      {row.activeRestrictionsCount}
                    </td>
                    <td
                      className={`px-3 text-center font-medium whitespace-nowrap ${
                        row.status === 'ACTIVE'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : row.status === 'SUSPENDED'
                            ? 'text-rose-600 dark:text-rose-400'
                            : 'text-amber-600 dark:text-amber-400'
                      }`}
                    >
                      {STATUS_LABELS[row.status] || row.status}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
});

AdminSmartFilterTab.displayName = 'AdminSmartFilterTab';
