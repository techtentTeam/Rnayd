import React, { useState, useId } from 'react';
import {
  Shield,
  ShieldCheck,
  Crown,
  Award,
  CheckCircle2,
  Lock,
  EyeOff,
  UserCheck,
  FileCheck2,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Scale,
  HeartHandshake,
  AlertTriangle,
  Building2,
  ExternalLink,
  ChevronRight,
  Printer
} from 'lucide-react';
import { Language } from '../types';

export interface CelebrityCovenantData {
  sponsorName: string;
  sponsorType: 'PUBLIC_CELEBRITY' | 'PHANTOM_SOVEREIGN';
  pseudonym?: string;
  organization?: string;
  specialties: string[];
  articlesAccepted: Record<string, boolean>;
  timestamp: string;
  signatureHash: string;
}

export interface SovereignCelebrityCovenantProps {
  lang: Language;
  onAcceptCovenant?: (data: CelebrityCovenantData) => void;
  onBackToSupporterPortal?: () => void;
  onBackToHome?: () => void;
}

interface CovenantArticle {
  id: string;
  numAr: string;
  numEn: string;
  titleAr: string;
  titleEn: string;
  badgeAr: string;
  badgeEn: string;
  bodyAr: string;
  bodyEn: string;
  coreRuleAr: string;
  coreRuleEn: string;
}

const COVENANT_ARTICLES: CovenantArticle[] = [
  {
    id: 'art-1',
    numAr: 'المادة الأولى',
    numEn: 'Article I',
    titleAr: 'الوساطة المعلوماتية والحياد المرجعي المطلق',
    titleEn: 'Information Mediation & Absolute Neutrality',
    badgeAr: 'دستور HCDS',
    badgeEn: 'HCDS Law',
    bodyAr:
      'يُقر الكفيل أو المتبني بأن منصة "نور الأماني" هي وسيط معلوماتي محايد ودليل مرجعي لصناع المحتوى الإنساني، ولا تنتمي إلى منصات الاستضافة أو البث، ولا تجمع أي تبرعات نقدية أو تدير شحنات وقوافل مادية، بل تمكّن الناشر من التسييل الذاتي في منصته الأصلية.',
    bodyEn:
      'The sponsor acknowledges that Noor Al-Amani is an impartial information mediator and reference directory, not a streaming or hosting platform. It collects no cash donations, ensuring publishers achieve sustainable self-monetization directly on native platforms.',
    coreRuleAr: 'حظر جمع الأموال النقدية • الوساطة المعلوماتية المرجعية حصراً',
    coreRuleEn: 'No cash donations • Information mediator only',
  },
  {
    id: 'art-2',
    numAr: 'المادة الثانية',
    numEn: 'Article II',
    titleAr: 'استقلال المحتوى المكفول وحظر فرض الأجندات',
    titleEn: 'Editorial Independence & No Coercive Agendas',
    badgeAr: 'النزاهة التحريرية',
    badgeEn: 'Editorial Sovereignty',
    bodyAr:
      'تلتزم الكفالة باحترام كامل لسيادة القرار التحريري لصانع المحتوى الميداني. يُحظر على الكفيل فرض أي أجندة سياسية أو حزبية أو ترويجية أو إيديولوجية، أو مقايضة التبني بتوجيه الرسالة الإعلامية بما يخالف الحقيقة الميدانية أو يمس كرامة الضحايا.',
    bodyEn:
      'Sponsorship guarantees full editorial independence for field publishers. The sponsor must never impose partisan, political, or promotional agendas, nor trade adoption for narrative distortion.',
    coreRuleAr: 'سيادة الناشر الميداني المطلقة • حظر التوجيه القسري',
    coreRuleEn: 'Field creator autonomy • Zero coercive directives',
  },
  {
    id: 'art-3',
    numAr: 'المادة الثالثة',
    numEn: 'Article III',
    titleAr: 'التوجيه الميداني أحادي الاتجاه ورفع الكفاءة الفنية',
    titleEn: 'One-Way Field Guidance & Technical Uplift',
    badgeAr: 'بروتوكول الياسمين',
    badgeEn: 'Jasmine Protocol',
    bodyAr:
      'تقتصر توجيهات المتبني على النصائح الفنية واللوجستية التخصصية (تحسين جودة الصوت، الإضاءة، سرد القصة الإنسانية، التوثيق الحقوقي، إدارة قنوات البث) عبر قناة التوجيه أحادية الاتجاه الآمنة (One-Way Guidance) لرفع فرص تسييل القناة وقبولها لدى الجمهور العالمي.',
    bodyEn:
      'Sponsor directives are strictly confined to specialized technical and logistic guidance (audio, optics, human storytelling, legal documentation) through the sovereign one-way channel to maximize organic reach and viewer trust.',
    coreRuleAr: 'توجيه أحادي بنّاء • دعم تقني وفني بلا تسلط',
    coreRuleEn: 'Constructive one-way guidance • Technical support without dominance',
  },
  {
    id: 'art-4',
    numAr: 'المادة الرابعة',
    numEn: 'Article IV',
    titleAr: 'التسييل النظيف وحظر الزيارات المصطنعة (Anti-Bot Law)',
    titleEn: 'Clean Monetization & Anti-Traffic Farming',
    badgeAr: 'النزاهة الرقمية',
    badgeEn: 'Digital Integrity',
    bodyAr:
      'يُحظر منعاً باتاً استخدام برمجيات الزيارات الوهمية (Bots)، مزارع المشاهدات (Click Farms)، أو الترويج المضلل. يجب أن يظل الدعم حقيقياً، عضوياً، ويعتمد على الحشد الجماهيري الشريف والمشاهدات الطبيعية داخل المنصات العالمية الأصلية (YouTube, TikTok, Facebook...).',
    bodyEn:
      'Strict prohibition of bot traffic, click farms, or deceptive manipulation. Support must remain 100% authentic, organic, and driven by legitimate viewers directly on original platforms.',
    coreRuleAr: 'حظر مزارع الترافيك • تفاعل إنساني عضوي نزيه',
    coreRuleEn: 'No traffic farming • Authentic human engagement',
  },
  {
    id: 'art-5',
    numAr: 'المادة الخامسة',
    numEn: 'Article V',
    titleAr: 'نمط التخفي السيادي والأمان الميداني (Phantom Supporter)',
    titleEn: 'Sovereign Phantom Mode & Field Security',
    badgeAr: 'الحصانة الرقمية',
    badgeEn: 'Digital Sanctuary',
    bodyAr:
      'توفّر المنصة حق التبني الميداني تحت "نمط التخفي السيادي" (Phantom Supporter)، لحماية هوية الكفلاء ورجال الأعمال وصناع المحتوى في مناطق الصراعات الساخنة، صوناً لأرواحهم وأمان عائلاتهم ومنعاً لأي استهداف أمني أو رقمي.',
    bodyEn:
      'The platform affords full adoption rights under "Sovereign Phantom Mode" to safeguard sponsors and front-line creators in hostile zones, protecting lives and digital identities from retaliation.',
    coreRuleAr: 'حق التخفي الكامل • حماية الأرواح والكرامة الميدانية',
    coreRuleEn: 'Full anonymity rights • Protection of lives in conflict zones',
  },
  {
    id: 'art-6',
    numAr: 'المادة السادسة',
    numEn: 'Article VI',
    titleAr: 'ميثاق الشرف الأخلاقي والمسؤولية الإنسانية المستدامة',
    titleEn: 'Ethical Oath of Honor & Sustainable Impact',
    badgeAr: 'العهد السيادي',
    badgeEn: 'Sovereign Oath',
    bodyAr:
      'يُعد توقيع هذا الميثاق عهداً أخلاقياً ملزماً أمام الله والإنسانية، لتمكين صناع المحتوى من الصمود والاستمرار ونقل معاناة وأمل الفئات المستضعفة بكل شرف ومسؤولية وشفافية دون ابتغاء ربح غير مشروع.',
    bodyEn:
      'Signing this covenant constitutes a solemn ethical oath to bolster creators in upholding the truth and dignity of vulnerable communities with honor, transparency, and selfless devotion.',
    coreRuleAr: 'عهد الشرف والكرامة • تمكين الإنسان دون استغلال',
    coreRuleEn: 'Oath of honor • Human empowerment without exploitation',
  },
];

export const SovereignCelebrityCovenant: React.FC<SovereignCelebrityCovenantProps> = ({
  lang,
  onAcceptCovenant,
  onBackToSupporterPortal,
  onBackToHome,
}) => {
  const isAr = lang === 'ar';
  const nameInputId = useId();
  const pseudonymInputId = useId();
  const orgInputId = useId();

  // Acceptance state for each article
  const [acceptedArticles, setAcceptedArticles] = useState<Record<string, boolean>>({
    'art-1': true,
    'art-2': true,
    'art-3': true,
    'art-4': true,
    'art-5': true,
    'art-6': true,
  });

  const [sponsorType, setSponsorType] = useState<'PUBLIC_CELEBRITY' | 'PHANTOM_SOVEREIGN'>('PUBLIC_CELEBRITY');
  const [sponsorName, setSponsorName] = useState('');
  const [pseudonym, setPseudonym] = useState('كفيل سيادي مجهول');
  const [organization, setOrganization] = useState('');
  const [selectedSpecialties, setSelectedSpecialties] = useState<string[]>([
    'غاثة وأزمات حادة',
    'توثيق انتهاكات وشهادات',
    'إطعام ومطابخ ميدانية'
  ]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [signatureHash, setSignatureHash] = useState('');

  const allArticlesAccepted = COVENANT_ARTICLES.every((art) => acceptedArticles[art.id]);

  const toggleArticle = (id: string) => {
    setAcceptedArticles((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleToggleSpecialty = (spec: string) => {
    setSelectedSpecialties((prev) =>
      prev.includes(spec) ? prev.filter((s) => s !== spec) : [...prev, spec]
    );
  };

  const handleSealCovenant = (e: React.FormEvent) => {
    e.preventDefault();
    if (!allArticlesAccepted) return;

    setIsSubmitting(true);
    const generatedHash = `SOV-COV-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
    setSignatureHash(generatedHash);

    const covenantPayload: CelebrityCovenantData = {
      sponsorName: sponsorType === 'PUBLIC_CELEBRITY' ? (sponsorName || (isAr ? 'كفيل مؤثر' : 'Celebrity Sponsor')) : pseudonym,
      sponsorType,
      pseudonym: sponsorType === 'PHANTOM_SOVEREIGN' ? pseudonym : undefined,
      organization: organization || undefined,
      specialties: selectedSpecialties,
      articlesAccepted: acceptedArticles,
      timestamp: new Date().toISOString(),
      signatureHash: generatedHash,
    };

    try {
      localStorage.setItem('noor_celebrity_covenant', JSON.stringify(covenantPayload));
      localStorage.setItem('noor_role', 'CELEBRITY');
      localStorage.setItem('noor_supporter_ghost_mode', sponsorType === 'PHANTOM_SOVEREIGN' ? 'true' : 'false');
    } catch (err) {
      console.error('Error saving covenant:', err);
    }

    setTimeout(() => {
      setIsSubmitting(false);
      setIsCompleted(true);
      if (onAcceptCovenant) {
        onAcceptCovenant(covenantPayload);
      }
    }, 700);
  };

  const specialtiesList = [
    { id: 'relief', ar: 'إغاثة وأزمات حادة', en: 'Emergency Relief' },
    { id: 'food', ar: 'إطعام ومطابخ ميدانية', en: 'Field Food Kitchens' },
    { id: 'medical', ar: 'رعاية صحية وإسعاف', en: 'Healthcare & Paramedics' },
    { id: 'orphan', ar: 'رعاية الأيتام والأسر', en: 'Orphan & Family Care' },
    { id: 'rights', ar: 'توثيق انتهاكات وشهادات', en: 'Human Rights Documentation' },
    { id: 'education', ar: 'تعليم ونور الأمل', en: 'Field Education' },
  ];

  return (
    <div className="w-full max-w-5xl mx-auto px-2 sm:px-4 py-4 md:py-8 space-y-6 animate-fade-in text-slate-100">
      {/* 
        =======================================================================
        👑 SOVEREIGN CREST & SEPARATION HEADER (الترويسة السيادية المميزة)
        =======================================================================
      */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 border-2 border-blue-500/40 p-5 sm:p-7 shadow-2xl shadow-blue-950/50">
        {/* Decorative Sovereign Glow */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div className="flex items-start sm:items-center gap-4">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-700 to-slate-950 border-2 border-blue-400/50 flex items-center justify-center text-amber-300 shadow-xl shadow-blue-900/60 shrink-0">
              <Crown className="w-7 h-7 sm:w-8 sm:h-8" />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-500/20 text-blue-300 border border-blue-400/40">
                  [CMD-2026-0828-HCDS-SOVEREIGN-LAW-001]
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-400/40">
                  {isAr ? 'قطاع المتبني والكفيل • منصة سيادية مستقلة' : 'Adoption & Sponsorship Sector • Autonomous Gate'}
                </span>
              </div>
              <h1 className="text-lg sm:text-2xl font-black text-white tracking-wide">
                {isAr ? 'ميثاق الشرف والسيادة لقطاع المتبني والكفيل' : 'Sovereign Celebrity & Sponsor Covenant'}
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
                {isAr
                  ? 'بوابة الكفالة والتبني المؤسسي للمؤثرين والمشاهير الراغبين في تبني قنوات المحتوى الإنساني الميداني، والتوجيه الفني دون المساس بسيادتها أو جمع أموال نقدية.'
                  : 'The institutional adoption and sponsorship covenant for influencers and public figures championing field humanitarian content creators.'}
              </p>
            </div>
          </div>

          {/* Quick Navigation Back */}
          <div className="flex items-center gap-2 self-stretch md:self-auto shrink-0">
            {onBackToSupporterPortal && (
              <button
                type="button"
                onClick={onBackToSupporterPortal}
                className="flex-1 md:flex-initial px-3.5 py-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700 text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
              >
                {isAr ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
                <span>{isAr ? 'العودة لقطاع الكفيل' : 'Back to Sector'}</span>
              </button>
            )}
            {onBackToHome && (
              <button
                type="button"
                onClick={onBackToHome}
                className="px-3.5 py-2.5 rounded-xl bg-blue-950/60 hover:bg-blue-900/60 text-blue-300 border border-blue-500/40 text-xs font-bold transition flex items-center justify-center cursor-pointer active:scale-95"
                title={isAr ? 'الرئيسية' : 'Home'}
              >
                <span>{isAr ? 'الرئيسية' : 'Home'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Explicit Independence Banner (الاستقلالية التامة عن جناح الداعم الإنساني) */}
        <div className="mt-5 pt-4 border-t border-blue-500/20 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="flex items-start gap-2 bg-blue-950/40 border border-blue-500/30 rounded-xl p-3">
            <ShieldCheck className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
            <div>
              <strong className="text-blue-300 block font-bold">
                {isAr ? 'استقلال قطاع المتبني والكفيل (Sponsorship Sector)' : 'Sponsorship Sector Independence'}
              </strong>
              <span className="text-slate-300 text-[11px]">
                {isAr
                  ? 'مخصص للتبني الرسمي، إرسال التوجيهات الميدانية الأحادية، وإصدار شهادات الكفالة السيادية المحمية.'
                  : 'Dedicated to official adoption, one-way field guidance, and sovereign certificates.'}
              </span>
            </div>
          </div>

          <div className="flex items-start gap-2 bg-slate-950/60 border border-slate-800 rounded-xl p-3">
            <Award className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <strong className="text-emerald-400 block font-bold">
                {isAr ? 'بوابة الداعم الإنساني الفردي (Supporter Gate)' : 'Individual Supporter Gate'}
              </strong>
              <span className="text-slate-400 text-[11px]">
                {isAr
                  ? 'جناح مستقل منفصل تماماً مخصص للمشاهدة اليومية السريعة والتبرع بالوقت في المنصات الأصلية دون التزامات تبني.'
                  : 'Completely separated gate for individual time donation and direct viewing without sponsorship pledges.'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 
        =======================================================================
        📜 THE SIX SOVEREIGN COVENANT ARTICLES (المواد السيادية الست)
        =======================================================================
      */}
      <div className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <Scale className="w-5 h-5 text-amber-400" />
            <h2 className="text-base sm:text-lg font-black text-white">
              {isAr ? 'بنود ومواد ميثاق الكفالة السيادي (إلزامية القبول)' : 'Sovereign Covenant Articles (Mandatory)'}
            </h2>
          </div>
          <span className="text-xs font-mono font-bold text-blue-300 bg-blue-950/60 border border-blue-500/30 px-2.5 py-1 rounded-lg">
            {Object.values(acceptedArticles).filter(Boolean).length} / {COVENANT_ARTICLES.length} {isAr ? 'مقبولة' : 'Accepted'}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3">
          {COVENANT_ARTICLES.map((art) => {
            const isAccepted = !!acceptedArticles[art.id];
            return (
              <div
                key={art.id}
                onClick={() => toggleArticle(art.id)}
                className={`group cursor-pointer rounded-2xl p-4 sm:p-5 border transition-all duration-200 ${
                  isAccepted
                    ? 'bg-slate-900/90 border-blue-500/40 shadow-lg shadow-blue-950/30 hover:border-blue-400'
                    : 'bg-slate-950/60 border-slate-800/80 opacity-75 hover:opacity-100 hover:border-slate-700'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-black text-amber-400 font-mono">
                        {isAr ? art.numAr : art.numEn}
                      </span>
                      <span className="text-xs font-bold text-slate-400">•</span>
                      <h3 className="text-sm sm:text-base font-black text-white group-hover:text-blue-200 transition-colors">
                        {isAr ? art.titleAr : art.titleEn}
                      </h3>
                      <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-blue-500/15 text-blue-300 border border-blue-400/30">
                        {isAr ? art.badgeAr : art.badgeEn}
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      {isAr ? art.bodyAr : art.bodyEn}
                    </p>

                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-950/80 border border-slate-800 text-[11px] font-bold text-amber-300/90">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span>{isAr ? art.coreRuleAr : art.coreRuleEn}</span>
                    </div>
                  </div>

                  {/* Toggle Checkbox */}
                  <div className="pt-1 shrink-0">
                    <div
                      className={`w-7 h-7 rounded-xl flex items-center justify-center border-2 transition-all ${
                        isAccepted
                          ? 'bg-blue-600 border-blue-400 text-white shadow-md shadow-blue-500/30'
                          : 'border-slate-700 bg-slate-900 text-transparent'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 
        =======================================================================
        ✍️ SPONSOR DECLARATION & IDENTITY FORM (استمارة الكفيل والمصادقة)
        =======================================================================
      */}
      <form
        onSubmit={handleSealCovenant}
        className="rounded-3xl bg-slate-900/90 border border-blue-500/30 p-5 sm:p-7 space-y-6 shadow-2xl"
      >
        <div className="border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2">
            <HeartHandshake className="w-5 h-5 text-blue-400" />
            <h2 className="text-base sm:text-lg font-black text-white">
              {isAr ? 'تحديد هوية وصفة المتبني أو الكفيل' : 'Sponsor Identity & Role Configuration'}
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            {isAr
              ? 'اختر بين الظهور العلني بصفتك مؤثراً، أو اعتماد نمط التخفي السيادي لصيانة الخصوصية والأمان الميداني.'
              : 'Select between public figure advocacy or sovereign phantom mode for ultimate field discretion.'}
          </p>
        </div>

        {/* Sponsor Mode Switcher */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setSponsorType('PUBLIC_CELEBRITY')}
            className={`p-4 rounded-2xl border text-right transition-all cursor-pointer flex flex-col justify-between gap-3 ${
              sponsorType === 'PUBLIC_CELEBRITY'
                ? 'bg-blue-950/50 border-blue-500 shadow-lg shadow-blue-950/40 text-white ring-1 ring-blue-400'
                : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <div className="flex items-center justify-between w-full">
              <div className="flex items-center gap-2">
                <Crown className={`w-5 h-5 ${sponsorType === 'PUBLIC_CELEBRITY' ? 'text-amber-400' : 'text-slate-500'}`} />
                <span className="font-black text-sm">
                  {isAr ? 'كفيل / مؤثر علني (Public Celebrity)' : 'Public Celebrity Sponsor'}
                </span>
              </div>
              <div className={`w-4 h-4 rounded-full border-2 ${sponsorType === 'PUBLIC_CELEBRITY' ? 'border-blue-400 bg-blue-500' : 'border-slate-600'}`} />
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {isAr
                ? 'إشهار التبني باسمك الرسمي أو قناتك/شركتك لحشد المتابعين ودعم القناة علانية.'
                : 'Publicly endorse field creators under your brand or official channel to rally global reach.'}
            </p>
          </button>

          <button
            type="button"
            onClick={() => setSponsorType('PHANTOM_SOVEREIGN')}
            className={`p-4 rounded-2xl border text-right transition-all cursor-pointer flex flex-col justify-between gap-3 ${
              sponsorType === 'PHANTOM_SOVEREIGN'
                ? 'bg-blue-950/50 border-blue-500 shadow-lg shadow-blue-950/40 text-white ring-1 ring-blue-400'
                : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <div className="flex items-center justify-between w-full">
              <div className="flex items-center gap-2">
                <EyeOff className={`w-5 h-5 ${sponsorType === 'PHANTOM_SOVEREIGN' ? 'text-blue-400' : 'text-slate-500'}`} />
                <span className="font-black text-sm">
                  {isAr ? 'نمط التخفي السيادي (Phantom Sovereign)' : 'Sovereign Phantom Mode'}
                </span>
              </div>
              <div className={`w-4 h-4 rounded-full border-2 ${sponsorType === 'PHANTOM_SOVEREIGN' ? 'border-blue-400 bg-blue-500' : 'border-slate-600'}`} />
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {isAr
                ? 'كفالة محجوبة الهوية لوجه الله أو لدواعٍ أمنية لحماية عائلتك والناشرين في مناطق النزاع.'
                : 'Anonymous sponsorship to safeguard identity and protect field correspondents in conflict zones.'}
            </p>
          </button>
        </div>

        {/* Input Fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {sponsorType === 'PUBLIC_CELEBRITY' ? (
            <div>
              <label htmlFor={nameInputId} className="block text-xs font-bold text-slate-300 mb-1.5">
                {isAr ? 'الاسم الرسمي أو اللقب الإعلامي *' : 'Official / Stage Name *'}
              </label>
              <input
                id={nameInputId}
                type="text"
                required
                value={sponsorName}
                onChange={(e) => setSponsorName(e.target.value)}
                placeholder={isAr ? 'مثال: د. مجد توفيق / قناة الأمل الدولية' : 'e.g. Hope Global Channel'}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-blue-400 transition"
              />
            </div>
          ) : (
            <div>
              <label htmlFor={pseudonymInputId} className="block text-xs font-bold text-slate-300 mb-1.5">
                {isAr ? 'الاسم الرمزي أو اللقب المستعار للتخفي *' : 'Sovereign Pseudonym *'}
              </label>
              <input
                id={pseudonymInputId}
                type="text"
                required
                value={pseudonym}
                onChange={(e) => setPseudonym(e.target.value)}
                placeholder={isAr ? 'مثال: غريب الدار / صقر الميدان' : 'e.g. Sovereign Phantom 01'}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-blue-400 transition"
              />
            </div>
          )}

          <div>
            <label htmlFor={orgInputId} className="block text-xs font-bold text-slate-300 mb-1.5">
              {isAr ? 'الجهة الراعية أو المنظمة (اختياري)' : 'Affiliation / Organization (Optional)'}
            </label>
            <input
              id={orgInputId}
              type="text"
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              placeholder={isAr ? 'مبادرة صناع الأمل / مؤسسة إنسانية' : 'e.g. Independent Humanitarian Guild'}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-blue-400 transition"
            />
          </div>
        </div>

        {/* Humanitarian Focus Specialties */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-slate-300">
            {isAr ? 'التخصصات الإنسانية المستهدفة بالتبني الميداني:' : 'Target Humanitarian Adoption Specialties:'}
          </label>
          <div className="flex flex-wrap gap-2">
            {specialtiesList.map((spec) => {
              const isSelected = selectedSpecialties.includes(spec.ar);
              return (
                <button
                  type="button"
                  key={spec.id}
                  onClick={() => handleToggleSpecialty(spec.ar)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                    isSelected
                      ? 'bg-blue-600/30 border border-blue-400 text-blue-200'
                      : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full ${isSelected ? 'bg-blue-400' : 'bg-slate-700'}`} />
                  <span>{isAr ? spec.ar : spec.en}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Solemn Pledge Box */}
        <div className="p-4 rounded-2xl bg-blue-950/30 border border-blue-500/30 space-y-2">
          <div className="flex items-center gap-2 text-amber-400 font-bold text-xs">
            <Lock className="w-4 h-4" />
            <span>{isAr ? 'إقرار الحصانة والمصادقة الرقمية السيادية' : 'Solemn Sovereignty & Non-Custodial Pledge'}</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            {isAr
              ? 'بالضغط على "المصادقة وتوقيع الميثاق السيادي"، أُقر بالتزامي الكامل ببنود ميثاق نور الأماني، وبأن هذه الكفالة دعم معنوي وفني وإعلامي حر، دون طلب أي مقابل مادي، وبما يخدم استقلالية الناشرين وكرامة المستضعفين.'
              : 'By sealing this sovereign covenant, I swear full adherence to Noor Al-Amani principles, offering moral and technical sponsorship with zero financial extortion, upholding publishers’ autonomy.'}
          </p>
        </div>

        {/* Submit Actions */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-2">
          <div className="text-xs text-slate-400">
            {!allArticlesAccepted && (
              <span className="text-amber-400 font-bold flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{isAr ? 'يجب الموافقة على جميع مواد الميثاق الست لتفعيل الختم.' : 'All six covenant articles must be accepted.'}</span>
              </span>
            )}
            {allArticlesAccepted && (
              <span className="text-emerald-400 font-bold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{isAr ? 'تم استيفاء جميع شروط الميثاق • جاهز للمصادقة' : 'All articles accepted • Ready for seal'}</span>
              </span>
            )}
          </div>

          <button
            type="submit"
            disabled={!allArticlesAccepted || isSubmitting}
            className={`px-6 py-3.5 rounded-2xl font-black text-xs sm:text-sm transition-all shadow-xl flex items-center justify-center gap-2 cursor-pointer active:scale-95 ${
              allArticlesAccepted && !isSubmitting
                ? 'bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-blue-600/30 border border-blue-400/50'
                : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed opacity-60'
            }`}
          >
            {isSubmitting ? (
              <span>{isAr ? 'جاري توثيق الختم السيادي...' : 'Sealing Sovereign Covenant...'}</span>
            ) : (
              <>
                <FileCheck2 className="w-5 h-5 text-amber-300" />
                <span>{isAr ? 'المصادقة وتوقيع ميثاق الكفيل السيادي' : 'Sign & Seal Sovereign Covenant'}</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Completion Modal / Notice */}
      {isCompleted && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border-2 border-blue-500 rounded-3xl p-6 sm:p-8 max-w-lg w-full text-center space-y-5 shadow-2xl shadow-blue-950/80 animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 rounded-full bg-blue-500/20 border-2 border-blue-400 text-amber-400 mx-auto flex items-center justify-center shadow-lg">
              <Crown className="w-8 h-8" />
            </div>

            <div className="space-y-1">
              <span className="text-[11px] font-bold text-blue-300 uppercase tracking-widest">
                {isAr ? 'توثيق سيادي معتمد' : 'Verified Sovereign Covenant'}
              </span>
              <h3 className="text-xl font-black text-white">
                {isAr ? 'تم اعتماد ميثاق الكفيل وتوثيقه بنجاح' : 'Covenant Successfully Sealed & Verified'}
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                {isAr
                  ? 'أهلاً بك في قطاع المتبني والكفيل. أصبحت صلاحياتك جاهزة لإدارة الكفالات، إرسال التوجيهات الميدانية، واستعراض الخزانة السيادية.'
                  : 'Welcome to the Adoption & Sponsorship Sector. Your credentials are now active to guide channels and inspect sovereign records.'}
              </p>
            </div>

            <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800 text-xs font-mono text-slate-400 space-y-1 text-right">
              <div className="flex justify-between">
                <span className="text-slate-500">{isAr ? 'الرقم المرجعي:' : 'Hash:'}</span>
                <span className="text-blue-400 font-bold">{signatureHash}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{isAr ? 'نمط الكفالة:' : 'Mode:'}</span>
                <span className="text-amber-400">{sponsorType === 'PHANTOM_SOVEREIGN' ? (isAr ? 'تخفي سيادي' : 'Phantom') : (isAr ? 'مؤثر علني' : 'Public')}</span>
              </div>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsCompleted(false);
                  if (onBackToSupporterPortal) onBackToSupporterPortal();
                }}
                className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold py-3 rounded-xl text-xs transition shadow-lg cursor-pointer"
              >
                {isAr ? 'الدخول فوراً إلى قطاع المتبني والكفيل' : 'Enter Sponsorship Sector'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
