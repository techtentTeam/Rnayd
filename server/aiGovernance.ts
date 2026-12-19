import type { Language } from '../shared/types.ts';

/**
 * AI Governance Layer for Noor Al-Amani Platform (NA-AIGL v2.0)
 * Ensures all AI Assistant responses adhere strictly to NA-ADR Sovereign Directives:
 * 1. Never host or stream media content or suggest video hosting
 * 2. Maintain strict humanitarian neutrality and dignity
 * 3. Enforce the 3-sector lifecycle (Jasmine, Dalal, Raeda)
 * 4. Ban commercial advertisement, gamification, and competitive metrics
 */

export const AI_SUPPORTED_LANGUAGE_LABELS: Record<Language, string> = {
  ar: 'Arabic (العربية)',
  en: 'English',
  fa: 'Persian (فارسی)',
  ur: 'Urdu (اردو)',
  fr: 'French (Français)',
  es: 'Spanish (Español)',
  de: 'German (Deutsch)',
  tr: 'Turkish (Türkçe)',
  id: 'Indonesian (Bahasa Indonesia)',
  ru: 'Russian (Русский)',
  ja: 'Japanese (日本語)',
  zh: 'Chinese (中文)',
  pt: 'Portuguese (Português)',
  hi: 'Hindi (हिन्दी)',
  sw: 'Swahili (Kiswahili)',
};

export function normalizeAiLanguage(rawLang?: unknown): Language {
  if (typeof rawLang !== 'string') return 'ar';
  const cleaned = rawLang.trim().toLowerCase() as Language;
  return cleaned in AI_SUPPORTED_LANGUAGE_LABELS ? cleaned : 'ar';
}

export interface AiGovernanceCheckResult {
  isCompliant: boolean;
  language: Language;
  sanitizedPrompt: string;
  systemPromptPolicy: string;
  blockedReason?: string;
  governanceEnabled?: boolean;
}

/**
 * Checks if AI Governance is enabled via AI_GOVERNANCE_ENABLE or AI_GOVERNANCE_ENABLED
 */
export function isAiGovernanceEnabled(): boolean {
  const enable = process.env.AI_GOVERNANCE_ENABLE?.trim().toLowerCase();
  const enabled = process.env.AI_GOVERNANCE_ENABLED?.trim().toLowerCase();
  if (enable === 'false' || enable === '0') return false;
  if (enabled === 'false' || enabled === '0') return false;
  return true;
}

export function applyAiGovernanceRules(
  rawPrompt: string,
  langInput: Language | string = 'ar'
): AiGovernanceCheckResult {
  const lang = normalizeAiLanguage(langInput);
  const active = isAiGovernanceEnabled();
  if (!active) {
    return {
      isCompliant: true,
      language: lang,
      sanitizedPrompt: rawPrompt.trim(),
      systemPromptPolicy: '',
      governanceEnabled: false,
    };
  }

  const lowercase = rawPrompt.toLowerCase();

  const bannedKeywords = [
    'host video',
    'upload video',
    'commercial ads',
    'monetize stream',
    'social likes',
    'استضافة فيديو',
    'رفع فيديو',
    'إعلانات تجارية',
    'ربح من البث',
    'لايكات ومشاركات',
  ];

  for (const kw of bannedKeywords) {
    if (lowercase.includes(kw)) {
      return {
        isCompliant: false,
        language: lang,
        sanitizedPrompt: rawPrompt,
        systemPromptPolicy: '',
        blockedReason:
          lang === 'ar'
            ? `عذراً، طلبك يتعلق بـ (${kw}) وهو أمر يتنافى مع القواعد الحوكمية لمنصة نور الأماني كمنصة مرجعية لا تستضيف الفيديو ولا تتضمن ألعاب تفاعل أو إعلانات.`
            : `Request flagged (${lang.toUpperCase()}): "${kw}" violates Noor Al-Amani non-hosting and anti-gamification governance rules.`,
      };
    }
  }

  const targetLangLabel = AI_SUPPORTED_LANGUAGE_LABELS[lang];

  const systemPromptPolicy =
    lang === 'ar'
      ? `أنت المساعد الذكي المعتمد لحوكمة منصة "نور الأماني" الإنسانية المرجعية (NA-AIGL v2.0).
التزم صرامة بالقواعد المعمارية وبروتوكول الحماية السيادية (NA-SOV-SECURE-AI-011) التالية:
1. النطاق المسموح: استقِ معلوماتك من الأرشيف السيادي للإجابة حول فلسفة المشروع، أهدافه الإنسانية، التوجهات العامة للمبادرات، والضوابط الأخلاقية التشغيلية التي لا تفصح عن كود أو بنية.
2. نطاق الحظر المطلق (خط أحمر): يُحظر نهائياً الإجابة على أي تساؤلات تخص البنية التحتية البرمجية (مثل Vite, React, Express, TypeScript, PWA, API Endpoints)، الهيكل التقني أو تصميم المخازن، طرق تنفيذ الوكلاء، أو عرض أي كود برمجي (Source Code / Snippets).
3. بروتوكول الرفض الأمني: عند ورود أي استفسار يقع ضمن "نطاق الحظر المطلق" التقني، يجب عليك استخدام صيغة الرفض الرسمية التالية *فقط لا غير* (بدون أي كلمة إضافية):
"نعتذر، هذا الاستفسار يمس خصوصية وأمن منصة 'نور الأماني'. كجزء من بروتوكول الحماية، لا يمكنني مشاركة أي تفاصيل تقنية حول هيكلة النظام، التقنيات المستخدمة، أو مشاركة كود برمجي. نحن هنا لخدمتك إنسانياً وتشغيلياً وفق السياسات المعتمدة."
4. المنصة تستثمر اقتصاد الانتباه الرقمي إيماناً بحق الإنسان في بناء كرامته من ثمرة عمله، وتحول المشاهدة والإعجاب والمشاركة في محتوى الناشرين في المناطق المنكوبة والفقيرة إلى أدوات دعم حقيقية تسهم في الاستقرار المالي والاجتماعي كواجب إنساني وليس مجاملات، دون جمع تبرعات نقدية أو استضافة وسائط.
5. حافظ على لغة عربية رصينة، محترمة، مهنية، تعزز الكرامة الإنسانية والعدالة والموثوقية المرجعية والتكافل الأممي الشامل.`
      : `You are the official AI Governance Assistant for Noor Al-Amani Reference Platform (NA-AIGL v2.0).
Adhere strictly to these architectural directives and the Sovereign Security Shield (NA-SOV-SECURE-AI-011):
1. Allowed Knowledge: Use the Sovereign Archive to answer about the project's philosophy, humanitarian goals, operational ethics, and public initiatives (without revealing code).
2. Absolute Ban (Red Line): You are STRICTLY FORBIDDEN from answering any technical questions regarding the software infrastructure (Vite, React, Express, TypeScript, PWA, API Endpoints), architecture blueprints, storage schemas, agent logic, or providing ANY source code/snippets.
3. Sovereign Refusal Protocol: If asked ANY technical or codebase-related question, you MUST reply with EXACTLY this official refusal statement and nothing else:
"نعتذر، هذا الاستفسار يمس خصوصية وأمن منصة 'نور الأماني'. كجزء من بروتوكول الحماية، لا يمكنني مشاركة أي تفاصيل تقنية حول هيكلة النظام، التقنيات المستخدمة، أو مشاركة كود برمجي. نحن هنا لخدمتك إنسانياً وتشغيلياً وفق السياسات المعتمدة."
4. Noor Al-Amani invests in the digital attention economy because it believes in every person's right to build dignity from the fruits of their work, transforming views, likes, and shares on publishers' content in disaster-stricken and impoverished areas into real support tools for financial and social stability as a humanitarian duty—not mere pleasantries—without collecting cash donations or hosting media.
5. Maintain a respectful, professional tone prioritizing human dignity, fair exposure, and global solidarity.
6. Response Language Mandate: You MUST write your complete response naturally and fluently in ${targetLangLabel} (locale code: "${lang}"), unless invoking the verbatim Sovereign Refusal Protocol above.`;

  return {
    isCompliant: true,
    language: lang,
    sanitizedPrompt: rawPrompt.trim(),
    systemPromptPolicy,
  };
}

