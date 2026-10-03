import { Language } from '../types';

/**
 * Sovereign Translation Engine (Service Layer)
 * [CMD-2026-0930-SOVEREIGN-AUTO-TRANSLATE-027]
 * Protocols: Protocol 18 (Decoupled Logic), Protocol 43 (Loose Coupling), Protocol 88 (Memoization)
 * 
 * High-performance, non-blocking translation service with resilient caching.
 * Supports:
 * 1. Global Page Dynamic Translation (Google Translate Element loader without breaking React tree).
 * 2. Instant Contextual Translation for dynamic stories, descriptions, and humanitarian alerts (Facebook-style).
 */

// Memory Cache for translated texts to prevent redundant API/network overhead
const TRANSLATION_CACHE = new Map<string, string>();

/**
 * Common human-curated translations for frequent field terms across target languages
 */
const HIGH_FREQUENCY_LOCALES: Record<string, Record<string, string>> = {
  en: {
    'مبادرة تطوعية جماعية': 'Collective Initiative',
    'صانع محتوى مستقل': 'Independent Creator',
    'المنصة الرئيسية': 'Primary Platform',
    'تغطية بؤرة طوارئ أممية معتمدة': 'Certified UN Crisis Coverage',
    'جاهز للتبني الميداني': 'Adoption Ready',
    'أولوية قصوى IPC-5': 'Top Priority IPC-5',
    'طوارئ أممية': 'UN Emergency',
    'متطوع': 'Volunteers',
    'مستفيد': 'Beneficiaries',
    'استجابة مجاعة طارئة IPC-5': 'Emergency Famine Response IPC-5',
    'تبني إغاثي ميداني': 'Field Relief Adoption',
    'تسريع شروط الربح': 'Monetization Speed',
    'دعم المشاهدات والوصول': 'Reach & Views Boost',
    'هدف التبني للمشاهير والداعمين:': 'Adoption Goal (Celebrities & Supporters):',
    'هدف تمكين المحتوى والتأهيل الرقمي:': 'Content Empowerment Goal:',
    'الاحتياج الرقمي المتبقي:': 'Remaining Digital Need:',
    'فريق العمل الميداني': 'Field Team',
    'المستفيدون المستهدفون': 'Target Beneficiaries',
    'نطاق العمليات الميدانية': 'Field Operations Scope',
  },
  fr: {
    'مبادرة تطوعية جماعية': 'Initiative Collective',
    'صانع محتوى مستقل': 'Créateur Indépendant',
    'المنصة الرئيسية': 'Plateforme Principale',
    'تغطية بؤرة طوارئ أممية معتمدة': 'Couverture certifiée de crise humanitaire de l\'ONU',
    'جاهز للتبني الميداني': 'Prêt pour le parrainage sur le terrain',
    'أولوية قصوى IPC-5': 'Priorité absolue IPC-5',
    'طوارئ أممية': 'Urgence ONU',
    'متطوع': 'Bénévoles',
    'مستفيد': 'Bénéficiaires',
    'استجابة مجاعة طارئة IPC-5': 'Réponse d\'Urgence Famine IPC-5',
    'تبني إغاثي ميداني': 'Parrainage Humanitaire de Terrain',
    'تسريع شروط الربح': 'Accélération des Gains',
    'دعم المشاهدات والوصول': 'Soutien Visibilité & Portée',
    'هدف التبني للمشاهير والداعمين:': 'Objectif de Parrainage (Personnalités & Soutiens) :',
    'هدف تمكين المحتوى والتأهيل الرقمي:': 'Objectif d\'Autonomie & Qualification Numérique :',
    'الاحتياج الرقمي المتبقي:': 'Besoin Numérique Restant :',
    'فريق العمل الميداني': 'Équipe de Terrain',
    'المستفيدون المستهدفون': 'Bénéficiaires Ciblés',
    'نطاق العمليات الميدانية': 'Périmètre d\'Action',
  },
  es: {
    'مبادرة تطوعية جماعية': 'Iniciativa Colectiva',
    'صانع محتوى مستقل': 'Creador Independiente',
    'المنصة الرئيسية': 'Plataforma Principal',
    'تغطية بؤرة طوارئ أممية معتمدة': 'Cobertura certificada de crisis humanitaria de la ONU',
    'جاهز للتبني الميداني': 'Listo para apadrinamiento en el terreno',
    'أولوية قصوى IPC-5': 'Máxima Prioridad IPC-5',
    'طوارئ أممية': 'Emergencia ONU',
    'متطوع': 'Voluntarios',
    'مستفيد': 'Beneficiarios',
    'استجابة مجاعة طارئة IPC-5': 'Respuesta de Emergencia por Hambruna IPC-5',
    'تبني إغاثي ميداني': 'Adopción de Alivio en el Terreno',
    'تسريع شروط الربح': 'Aceleración de Requisitos de Monetización',
    'دعم المشاهدات والوصول': 'Impulso de Alcance y Visualizaciones',
    'هدف التبني للمشاهير والداعمين:': 'Objetivo de Adopción (Figuras Públicas y Apoyos):',
    'هدف تمكين المحتوى والتأهيل الرقمي:': 'Objetivo de Capacitación Digital:',
    'الاحتياج الرقمي المتبقي:': 'Necesidad Digital Restante:',
    'فريق العمل الميداني': 'Equipo de Campo',
    'المستفيدون المستهدفون': 'Beneficiarios Previstos',
    'نطاق العمليات الميدانية': 'Alcance Operativo',
  },
  de: {
    'مبادرة تطوعية جماعية': 'Kollektive Initiative',
    'صانع محتوى مستقل': 'Unabhängiger Urheber',
    'المنصة الرئيسية': 'Hauptplattform',
    'تغطية بؤرة طوارئ أممية معتمدة': 'Zertifizierte UN-Krisenberichterstattung',
    'جاهز للتبني الميداني': 'Bereit für Feld-Patenschaft',
    'أولوية قصوى IPC-5': 'Höchste Priorität IPC-5',
    'طوارئ أممية': 'UN-Notfall',
    'متطوع': 'Freiwillige',
    'مستفيد': 'Begünstigte',
    'استجابة مجاعة طارئة IPC-5': 'IPC-5 Hungernotfall-Reaktion',
    'تبني إغاثي ميداني': 'Feld-Hilfspatenschaft',
    'تسريع شروط الربح': 'Monetarisierungs-Beschleunigung',
    'دعم المشاهدات والوصول': 'Reichweiten- & Aufruf-Förderung',
    'هدف التبني للمشاهير والداعمين:': 'Patenschaftsziel (Prominente & Unterstützer):',
    'هدف تمكين المحتوى والتأهيل الرقمي:': 'Ziel der digitalen Selbstständigkeit:',
    'الاحتياج الرقمي المتبقي:': 'Verbleibender digitaler Bedarf:',
    'فريق العمل الميداني': 'Feldteam',
    'المستفيدون المستهدفون': 'Zielbegünstigte',
    'نطاق العمليات الميدانية': 'Einsatzgebiet',
  },
  tr: {
    'مبادرة تطوعية جماعية': 'Kolektif Gönüllü İnisiyatif',
    'صانع محتوى مستقل': 'Bağımsız İçerik Üreticisi',
    'المنصة الرئيسية': 'Ana Platform',
    'تغطية بؤرة طوارئ أممية معتمدة': 'Onaylı BM İnsani Kriz Kapsamı',
    'جاهز للتبني الميداني': 'Saha Desteklenmesine Hazır',
    'أولوية قصوى IPC-5': 'En Yüksek Öncelik IPC-5',
    'طوارئ أممية': 'BM Acil Durumu',
    'متطوع': 'Gönüllü',
    'مستفيد': 'Yararlanıcı',
    'استجابة مجاعة طارئة IPC-5': 'Acil Kıtlık Müdahalesi IPC-5',
    'تبني إغاثي ميداني': 'Saha Yardım Desteği',
    'تسريع شروط الربح': 'Para Kazanma Şartlarını Hızlandırma',
    'دعم المشاهدات والوصول': 'Görünürlük ve İzlenme Desteği',
    'هدف التبني للمشاهير والداعمين:': 'Sahiplenme Hedefi (Tanınmış Kişiler & Destekçiler):',
    'هدف تمكين المحتوى والتأهيل الرقمي:': 'Dijital Güçlendirme Hedefi:',
    'الاحتياج الرقمي المتبقي:': 'Kalan Dijital İhtiyaç:',
    'فريق العمل الميداني': 'Saha Ekibi',
    'المستفيدون المستهدفون': 'Hedef Yararlanıcılar',
    'نطاق العمليات الميدانية': 'Operasyon Alanı',
  },
};

/**
 * Translates a dynamic string into target language with fallback and cache
 */
export async function translateDynamicText(
  text: string,
  targetLang: Language,
  sourceLang: string = 'ar'
): Promise<string> {
  if (!text || text.trim() === '') return text;
  if (targetLang === sourceLang) return text;

  const cacheKey = `${sourceLang}:${targetLang}:${text}`;
  if (TRANSLATION_CACHE.has(cacheKey)) {
    return TRANSLATION_CACHE.get(cacheKey)!;
  }

  // Check high frequency dictionary first
  if (HIGH_FREQUENCY_LOCALES[targetLang]?.[text]) {
    const result = HIGH_FREQUENCY_LOCALES[targetLang][text];
    TRANSLATION_CACHE.set(cacheKey, result);
    return result;
  }

  try {
    // Non-blocking Google Cloud / Free Web Translation Endpoint with timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);

    const endpoint = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sourceLang}&tl=${targetLang}&dt=t&q=${encodeURIComponent(text)}`;
    
    const response = await fetch(endpoint, {
      signal: controller.signal,
      headers: {
        'Accept': 'application/json',
      },
    });

    clearTimeout(timeoutId);

    if (response.ok) {
      const data = await response.json();
      if (Array.isArray(data) && Array.isArray(data[0])) {
        const translatedString = data[0].map((chunk: any) => chunk[0]).join('');
        if (translatedString && translatedString.trim() !== '') {
          TRANSLATION_CACHE.set(cacheKey, translatedString);
          return translatedString;
        }
      }
    }
  } catch (_err) {
    // Silent failover to original text - Zero app crash immunity (Protocol 29)
  }

  // Graceful fallback
  return text;
}

/**
 * Initializes Google Website Translator widget dynamically if requested by the user
 */
let googleTranslateScriptLoaded = false;

export function triggerGoogleWebTranslate(targetLang: Language) {
  if (typeof window === 'undefined') return;

  // Language mapping
  const langMap: Record<Language, string> = {
    ar: 'ar',
    en: 'en',
    fa: 'fa',
    ur: 'ur',
    fr: 'fr',
    es: 'es',
    de: 'de',
    tr: 'tr',
    id: 'id',
    ru: 'ru',
    zh: 'zh-CN',
    ja: 'ja',
    pt: 'pt',
    hi: 'hi',
    sw: 'sw',
  };

  const code = langMap[targetLang] || 'en';

  // Apply cookie recognized by Google Translate Element
  const host = window.location.hostname;
  document.cookie = `googtrans=/auto/${code}; path=/; domain=${host}`;
  document.cookie = `googtrans=/auto/${code}; path=/;`;

  // Dynamically load script only on-demand (Protocols: Zero-Waste & Protocol 88)
  if (!googleTranslateScriptLoaded) {
    const script = document.createElement('script');
    script.type = 'text/javascript';
    script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
    script.async = true;
    
    (window as any).googleTranslateElementInit = function () {
      if ((window as any).google?.translate?.TranslateElement) {
        new (window as any).google.translate.TranslateElement(
          {
            pageLanguage: 'auto',
            includedLanguages: 'ar,en,fr,es,de,tr,fa,ur,id,ru,zh-CN,ja,pt,hi,sw',
            autoDisplay: false,
          },
          'google_translate_element'
        );
      }
    };

    document.head.appendChild(script);
    googleTranslateScriptLoaded = true;
  } else {
    // If already loaded, trigger frame update
    const select = document.querySelector<HTMLSelectElement>('.goog-te-combo');
    if (select) {
      select.value = code;
      select.dispatchEvent(new Event('change'));
    }
  }
}
