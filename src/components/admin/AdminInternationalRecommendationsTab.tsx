import React, { useMemo, useState } from 'react';
import { ExternalLink, Plus, ShieldCheck, X } from 'lucide-react';
import {
  GEOPOLITICAL_REGION_DIRECTORY,
  getSuggestedLanguagesForRegions,
  normalizeCanonicalLanguages,
} from '../../../shared/adminFilterEngine';
import { AdminLanguageToggleGroup } from './AdminLanguageToggleGroup';
import type {
  CrisisNatureType,
  GeopoliticalRegionCode,
  HumanitarianClusterType,
  InternationalRecommendationRecord,
  Language,
  RecommendationOrgCategory,
  RecommendationStatus,
  UNAgencyCode,
} from '../../../shared/types';

interface AdminInternationalRecommendationsTabProps {
  recommendations: InternationalRecommendationRecord[];
  isMutating: boolean;
  onCreateRecommendation: (
    payload: Omit<
      InternationalRecommendationRecord,
      'id' | 'status' | 'linkedRadarAlertId' | 'submittedBy' | 'reviewedBy' | 'reviewedAt' | 'version' | 'createdAt' | 'updatedAt'
    > & { submitImmediately?: boolean }
  ) => Promise<boolean>;
  onUpdateStatus: (id: string, status: RecommendationStatus, reviewerNotes?: string) => Promise<boolean>;
}

const STATUS_LABELS: Record<RecommendationStatus, string> = {
  DRAFT: 'مسودة',
  SUBMITTED: 'مقدمة',
  UNDER_REVIEW: 'قيد المراجعة',
  APPROVED_LINKED: 'معتمدة ومرتبطة بالرادار',
  REJECTED: 'مرفوضة',
  ARCHIVED: 'مؤرشفة',
};

const ORG_CATEGORY_LABELS: Record<RecommendationOrgCategory, string> = {
  UN_AGENCY: 'وكالة أممية (UN)',
  GLOBAL_CIVIL_SOCIETY: 'مجتمع مدني دولي',
  REGIONAL_INTERGOV: 'منظمة إقليمية حكومية',
  HUMANITARIAN_RESEARCH: 'هيئة بحثية إنسانية',
};

export const AdminInternationalRecommendationsTab: React.FC<AdminInternationalRecommendationsTabProps> = React.memo(({
  recommendations,
  isMutating,
  onCreateRecommendation,
  onUpdateStatus,
}) => {
  const [formOpen, setFormOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'ALL' | RecommendationStatus>('ALL');

  const [orgCategory, setOrgCategory] = useState<RecommendationOrgCategory>('UN_AGENCY');
  const [agencyCode, setAgencyCode] = useState<UNAgencyCode>('UN_OCHA');
  const [orgNameAr, setOrgNameAr] = useState('');
  const [orgNameEn, setOrgNameEn] = useState('');
  const [officialRef, setOfficialRef] = useState('');
  const [officialUrl, setOfficialUrl] = useState('');
  const [urgencyLevel, setUrgencyLevel] = useState<InternationalRecommendationRecord['urgencyLevel']>('HIGH_EMERGENCY');
  const [region, setRegion] = useState<GeopoliticalRegionCode>('MIDDLE_EAST_LEVANT');
  const [countryName, setCountryName] = useState('');
  const [targetLangs, setTargetLangs] = useState<Language[]>(['ar', 'en']);
  const [crisisNature, setCrisisNature] = useState<CrisisNatureType>('WAR_CONFLICT');
  const [cluster, setCluster] = useState<HumanitarianClusterType>('FOOD_SECURITY_NUTRITION');
  const [headlineAr, setHeadlineAr] = useState('');
  const [headlineEn, setHeadlineEn] = useState('');
  const [summaryAr, setSummaryAr] = useState('');
  const [summaryEn, setSummaryEn] = useState('');
  const [boost, setBoost] = useState(1.35);
  const [issuedDate, setIssuedDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [expiresAt, setExpiresAt] = useState('');
  const [submitImmediately, setSubmitImmediately] = useState(true);

  const suggestedRecLanguages = useMemo(
    () => getSuggestedLanguagesForRegions([region]),
    [region]
  );

  const visibleRecs =
    statusFilter === 'ALL' ? recommendations : recommendations.filter((r) => r.status === statusFilter);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const meta = GEOPOLITICAL_REGION_DIRECTORY.find((r) => r.code === region);
    const ok = await onCreateRecommendation({
      orgCategory,
      agencyCode,
      organizationNameAr: orgNameAr.trim(),
      organizationNameEn: orgNameEn.trim(),
      officialRefNumber: officialRef.trim(),
      officialReportUrl: officialUrl.trim(),
      urgencyLevel,
      continent: meta?.continent || 'ASIA',
      geopoliticalRegion: region,
      countryName: countryName.trim(),
      targetLanguages: targetLangs.length > 0 ? normalizeCanonicalLanguages(targetLangs) : ['ar', 'en'],
      crisisNature,
      humanitarianCluster: cluster,
      headlineAr: headlineAr.trim(),
      headlineEn: headlineEn.trim(),
      summaryAr: summaryAr.trim(),
      summaryEn: summaryEn.trim(),
      aiUrgencyWeightBoost: boost,
      issuedDate,
      expiresAt: expiresAt ? new Date(expiresAt).toISOString() : null,
      submitImmediately,
    });
    if (ok) {
      setFormOpen(false);
      setOrgNameAr('');
      setOrgNameEn('');
      setOfficialRef('');
      setOfficialUrl('');
      setCountryName('');
      setHeadlineAr('');
      setHeadlineEn('');
      setSummaryAr('');
      setSummaryEn('');
      setExpiresAt('');
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl bg-white dark:bg-slate-900 border border-neutral-200 dark:border-neutral-800 overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-3 border-b border-neutral-200 dark:border-neutral-800">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>مركز رفع ومراجعة التوصيات الدولية (مرتبط برادار الأمم المتحدة)</span>
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              يستقبل تقارير وكالات الأمم المتحدة ومؤسسات المجتمع المدني العالمية؛ وبمجرد الاعتماد تُدرج تلقائياً في تغذية الرادار الأممي.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setFormOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950 text-xs font-medium cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>رفع توصية دولية</span>
          </button>
        </div>

        {/* Status Filter Strip */}
        <div className="flex flex-wrap items-center gap-1 px-4 pt-2 border-b border-neutral-200 dark:border-neutral-800">
          {(['ALL', 'SUBMITTED', 'UNDER_REVIEW', 'APPROVED_LINKED', 'REJECTED', 'ARCHIVED'] as const).map(
            (st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 text-xs font-medium border-b-2 cursor-pointer whitespace-nowrap ${
                  statusFilter === st
                    ? 'border-slate-900 text-slate-900 dark:border-white dark:text-white'
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                {st === 'ALL' ? 'الكل' : STATUS_LABELS[st]}
              </button>
            )
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead>
              <tr className="border-b border-neutral-200 dark:border-neutral-800 text-slate-500 dark:text-slate-400 bg-neutral-50/70 dark:bg-slate-950/50">
                <th className="py-2.5 px-4 font-medium">التوصية / العنوان</th>
                <th className="py-2.5 px-3 font-medium">الجهة المصدِرة</th>
                <th className="py-2.5 px-3 font-medium">الدولة · المرجع</th>
                <th className="py-2.5 px-3 font-medium text-center">الأولوية</th>
                <th className="py-2.5 px-3 font-medium text-center">الحالة</th>
                <th className="py-2.5 px-4 font-medium text-left">قرار المراجعة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200/70 dark:divide-neutral-800">
              {visibleRecs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500 dark:text-slate-400">
                    لا توجد توصيات دولية في هذا التصنيف حالياً.
                  </td>
                </tr>
              ) : (
                visibleRecs.map((rec) => (
                  <tr key={rec.id} className="hover:bg-neutral-50 dark:hover:bg-neutral-800/40">
                    <td className="px-4 py-2.5 max-w-[280px]">
                      <div className="font-medium text-slate-900 dark:text-slate-100 truncate">
                        {rec.headlineAr}
                      </div>
                      <a
                        href={rec.officialReportUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] text-sky-600 dark:text-sky-400 hover:underline"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>التقرير الرسمي</span>
                      </a>
                    </td>
                    <td className="px-3 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      <div>{rec.organizationNameAr}</div>
                      <div className="text-[11px] text-slate-500">{ORG_CATEGORY_LABELS[rec.orgCategory]}</div>
                    </td>
                    <td className="px-3 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                      <div>{rec.countryName}</div>
                      <div className="text-[11px] font-mono tabular-nums">{rec.officialRefNumber}</div>
                    </td>
                    <td className="px-3 text-center font-mono tabular-nums whitespace-nowrap text-slate-700 dark:text-slate-200">
                      ×{rec.aiUrgencyWeightBoost.toFixed(2)}
                    </td>
                    <td
                      className={`px-3 text-center font-medium whitespace-nowrap ${
                        rec.status === 'APPROVED_LINKED'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : rec.status === 'REJECTED'
                            ? 'text-rose-600 dark:text-rose-400'
                            : 'text-amber-600 dark:text-amber-400'
                      }`}
                    >
                      {STATUS_LABELS[rec.status]}
                    </td>
                    <td className="px-4 text-left whitespace-nowrap space-x-1 space-x-reverse">
                      {rec.status !== 'APPROVED_LINKED' && rec.status !== 'ARCHIVED' && (
                        <button
                          type="button"
                          disabled={isMutating}
                          onClick={() => void onUpdateStatus(rec.id, 'APPROVED_LINKED')}
                          className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-medium hover:bg-emerald-700 cursor-pointer"
                        >
                          اعتماد وربط بالرادار
                        </button>
                      )}
                      {rec.status !== 'REJECTED' && rec.status !== 'ARCHIVED' && (
                        <button
                          type="button"
                          disabled={isMutating}
                          onClick={() => void onUpdateStatus(rec.id, 'REJECTED')}
                          className="px-2.5 py-1 rounded-lg border border-neutral-200 dark:border-neutral-700 text-[11px] text-rose-700 dark:text-rose-400 cursor-pointer"
                        >
                          رفض
                        </button>
                      )}
                      {rec.status === 'APPROVED_LINKED' && (
                        <button
                          type="button"
                          disabled={isMutating}
                          onClick={() => void onUpdateStatus(rec.id, 'ARCHIVED')}
                          className="px-2.5 py-1 rounded-lg border border-neutral-200 dark:border-neutral-700 text-[11px] text-slate-600 dark:text-slate-300 cursor-pointer"
                        >
                          أرشفة
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Recommendation Modal */}
      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-2xl rounded-xl bg-white dark:bg-slate-900 border border-neutral-200 dark:border-neutral-800 p-5 space-y-3.5 shadow-2xl my-auto"
          >
            <div className="flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 pb-3">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                رفع توصية أو تقرير من مؤسسة دولية / أممية
              </h4>
              <button type="button" onClick={() => setFormOpen(false)} className="text-slate-400 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <select
                value={orgCategory}
                onChange={(e) => setOrgCategory(e.target.value as RecommendationOrgCategory)}
                className="px-3 py-2 rounded-lg bg-neutral-50 dark:bg-slate-950 border border-neutral-200 dark:border-neutral-800 text-xs"
              >
                {Object.entries(ORG_CATEGORY_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
              <select
                value={agencyCode}
                onChange={(e) => setAgencyCode(e.target.value as UNAgencyCode)}
                className="px-3 py-2 rounded-lg bg-neutral-50 dark:bg-slate-950 border border-neutral-200 dark:border-neutral-800 text-xs"
              >
                <option value="UN_OCHA">UN OCHA — أوتشا</option>
                <option value="WHO">WHO — الصحة العالمية</option>
                <option value="FAO_IPC">FAO / IPC — الأمن الغذائي</option>
                <option value="UNHCR">UNHCR — اللاجئون</option>
                <option value="UNICEF">UNICEF — اليونيسف</option>
                <option value="WFP">WFP — الأغذية العالمي</option>
                <option value="CIVIL_SOCIETY">مجتمع مدني عالمي</option>
              </select>
              <input
                required
                value={orgNameAr}
                onChange={(e) => setOrgNameAr(e.target.value)}
                placeholder="اسم الجهة بالعربية"
                className="px-3 py-2 rounded-lg bg-neutral-50 dark:bg-slate-950 border border-neutral-200 dark:border-neutral-800 text-xs"
              />
              <input
                required
                value={orgNameEn}
                onChange={(e) => setOrgNameEn(e.target.value)}
                placeholder="Organization Name (EN)"
                className="px-3 py-2 rounded-lg bg-neutral-50 dark:bg-slate-950 border border-neutral-200 dark:border-neutral-800 text-xs"
              />
              <input
                required
                value={officialRef}
                onChange={(e) => setOfficialRef(e.target.value)}
                placeholder="الرقم المرجعي الرسمي (مثال: OCHA-2026-104)"
                className="px-3 py-2 rounded-lg bg-neutral-50 dark:bg-slate-950 border border-neutral-200 dark:border-neutral-800 text-xs font-mono"
              />
              <input
                required
                type="url"
                value={officialUrl}
                onChange={(e) => setOfficialUrl(e.target.value)}
                placeholder="https://... الرابط الرسمي الموثق"
                className="px-3 py-2 rounded-lg bg-neutral-50 dark:bg-slate-950 border border-neutral-200 dark:border-neutral-800 text-xs font-mono"
              />
              <select
                value={region}
                onChange={(e) => setRegion(e.target.value as GeopoliticalRegionCode)}
                className="px-3 py-2 rounded-lg bg-neutral-50 dark:bg-slate-950 border border-neutral-200 dark:border-neutral-800 text-xs"
              >
                {GEOPOLITICAL_REGION_DIRECTORY.map((r) => (
                  <option key={r.code} value={r.code}>
                    {r.labelAr}
                  </option>
                ))}
              </select>
              <input
                required
                value={countryName}
                onChange={(e) => setCountryName(e.target.value)}
                placeholder="الدولة (مثال: Sudan, Yemen, Palestine)"
                className="px-3 py-2 rounded-lg bg-neutral-50 dark:bg-slate-950 border border-neutral-200 dark:border-neutral-800 text-xs"
              />
              <select
                value={urgencyLevel}
                onChange={(e) =>
                  setUrgencyLevel(e.target.value as InternationalRecommendationRecord['urgencyLevel'])
                }
                className="px-3 py-2 rounded-lg bg-neutral-50 dark:bg-slate-950 border border-neutral-200 dark:border-neutral-800 text-xs"
              >
                <option value="CRITICAL_MAX">حرجة قصوى</option>
                <option value="HIGH_EMERGENCY">طوارئ عالية</option>
                <option value="ALERT">تنبيه</option>
                <option value="MONITORING">مراقبة</option>
              </select>
              <select
                value={crisisNature}
                onChange={(e) => setCrisisNature(e.target.value as CrisisNatureType)}
                className="px-3 py-2 rounded-lg bg-neutral-50 dark:bg-slate-950 border border-neutral-200 dark:border-neutral-800 text-xs"
              >
                <option value="WAR_CONFLICT">حرب / نزاع</option>
                <option value="FAMINE_FOOD_CRISIS">مجاعة / أزمة غذاء</option>
                <option value="SIEGE_MANUFACTURED_FAMINE">حصار وتجويع ممنهج</option>
                <option value="HEALTH_EMERGENCY">طوارئ صحية</option>
                <option value="REFUGEE_DISPLACEMENT">نزوح ولجوء</option>
                <option value="STATE_EXPROPRIATION_DISPLACEMENT">تهجير ومصادرة قسرية</option>
                <option value="ECONOMIC_COLLAPSE">انهيار اقتصادي</option>
                <option value="CLIMATE_DROUGHT">جفاف ومناخ</option>
                <option value="NATURAL_DISASTER">كارثة طبيعية</option>
              </select>
              <select
                value={cluster}
                onChange={(e) => setCluster(e.target.value as HumanitarianClusterType)}
                className="px-3 py-2 rounded-lg bg-neutral-50 dark:bg-slate-950 border border-neutral-200 dark:border-neutral-800 text-xs"
              >
                <option value="FOOD_SECURITY_NUTRITION">الأمن الغذائي والتغذية</option>
                <option value="HEALTH_EPIDEMIC">الصحة والأوبئة</option>
                <option value="WASH_WATER_SANITATION">المياه والإصحاح</option>
                <option value="SHELTER_NFI">الإيواء</option>
                <option value="CHILD_PROTECTION_EDUCATION">حماية الطفل والتعليم</option>
                <option value="EARLY_RECOVERY_LIVELIHOODS">التعافي المبكر</option>
              </select>
              <input
                type="number"
                step="0.05"
                min={1}
                max={2.5}
                value={boost}
                onChange={(e) => setBoost(Number(e.target.value) || 1.3)}
                placeholder="معامل الرفع الترجيحي"
                className="px-3 py-2 rounded-lg bg-neutral-50 dark:bg-slate-950 border border-neutral-200 dark:border-neutral-800 text-xs font-mono"
              />
              <input
                required
                value={headlineAr}
                onChange={(e) => setHeadlineAr(e.target.value)}
                placeholder="عنوان التوصية بالعربية"
                className="px-3 py-2 rounded-lg bg-neutral-50 dark:bg-slate-950 border border-neutral-200 dark:border-neutral-800 text-xs"
              />
              <input
                required
                value={headlineEn}
                onChange={(e) => setHeadlineEn(e.target.value)}
                placeholder="Headline (English)"
                className="px-3 py-2 rounded-lg bg-neutral-50 dark:bg-slate-950 border border-neutral-200 dark:border-neutral-800 text-xs"
              />
              <textarea
                required
                minLength={8}
                rows={2}
                value={summaryAr}
                onChange={(e) => setSummaryAr(e.target.value)}
                placeholder="ملخص تنفيذي بالعربية..."
                className="px-3 py-2 rounded-lg bg-neutral-50 dark:bg-slate-950 border border-neutral-200 dark:border-neutral-800 text-xs"
              />
              <textarea
                required
                minLength={8}
                rows={2}
                value={summaryEn}
                onChange={(e) => setSummaryEn(e.target.value)}
                placeholder="Executive summary (English)..."
                className="px-3 py-2 rounded-lg bg-neutral-50 dark:bg-slate-950 border border-neutral-200 dark:border-neutral-800 text-xs"
              />
              <div className="space-y-1">
                <label className="text-[11px] text-slate-500">تاريخ الإصدار</label>
                <input
                  required
                  type="date"
                  value={issuedDate}
                  onChange={(e) => setIssuedDate(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg bg-neutral-50 dark:bg-slate-950 border border-neutral-200 dark:border-neutral-800 text-xs"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] text-slate-500">تاريخ انتهاء الصلاحية (اختياري)</label>
                <input
                  type="date"
                  value={expiresAt}
                  onChange={(e) => setExpiresAt(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg bg-neutral-50 dark:bg-slate-950 border border-neutral-200 dark:border-neutral-800 text-xs"
                />
              </div>
            </div>

            <AdminLanguageToggleGroup
              label="اللغات المستهدفة"
              selectedLanguages={targetLangs}
              onChange={setTargetLangs}
              suggestedLanguages={suggestedRecLanguages}
              compact
              labelClassName="text-[11px] text-slate-500"
            />

            <label className="inline-flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={submitImmediately}
                onChange={(e) => setSubmitImmediately(e.target.checked)}
              />
              <span>إرسال مباشرة للمراجعة والاعتماد</span>
            </label>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-neutral-200 dark:border-neutral-800">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 text-xs cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="submit"
                disabled={isMutating}
                className="px-4 py-1.5 rounded-lg bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950 text-xs font-medium disabled:opacity-50 cursor-pointer"
              >
                حفظ ورفع التوصية
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
});

AdminInternationalRecommendationsTab.displayName = 'AdminInternationalRecommendationsTab';
