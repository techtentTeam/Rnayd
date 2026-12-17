import {
  ContentCreatorCategoryItem,
  CategoryPathItem,
  TaxonomySearchResult,
} from '../types';
import { CREATOR_TAXONOMY_ITEMS } from '../data/creatorTaxonomyData';
import { getCreatorLocalizedSearchText } from './i18n/taxonomy';

/**
 * دالة تطبيع النصوص العربية وإزالة التشكيل والفروق الإملائية الشائعة
 */
export function normalizeArabicText(text: string): string {
  if (!text) return '';
  return text
    // إزالة التشكيل والحركات والتنوين
    .replace(/[\u064B-\u065F\u0670]/g, '')
    // إزالة التطويل (الكشيدة)
    .replace(/\u0640/g, '')
    // توحيد الهمزات والألف
    .replace(/[أإآء]/g, 'ا')
    // توحيد التاء المربوطة والهاء
    .replace(/ة/g, 'ه')
    // توحيد الياء والألف المقصورة
    .replace(/[ىي]/g, 'ي')
    // توحيد الواو المهموزة
    .replace(/ؤ/g, 'و')
    // توحيد الياء المهموزة
    .replace(/ئ/g, 'ي')
    // تحويل الأحرف اللاتينية إلى أحرف صغيرة
    .toLowerCase()
    // تنظيف المسافات الزائدة
    .trim();
}

/**
 * خريطة مفردات دلالية شائعة لاستخراج النية من الجمل الطبيعية
 */
const INTENT_SYNONYM_MAP: Record<string, string[]> = {
  اصور: ['تصوير', 'فيديو', 'كاميرا', 'سينمائي'],
  تصوير: ['فوتوغرافي', 'سينمائي', 'كاميرا', 'فيديو'],
  فيديوهات: ['فيديو', 'ريلز', 'مونتاج', 'يوتيوب', 'شورتس'],
  فيديو: ['مونتاج', 'ريلز', 'شورتس', 'سينمائي'],
  برمجة: ['كود', 'تطوير', 'مبرمج', 'ويب', 'تطبيقات', 'python', 'javascript', 'react'],
  مبرمج: ['برمجة', 'كود', 'تطوير', 'برمجيات'],
  طبخ: ['طهي', 'وصفات', 'اكل', 'مطبخ', 'شيف', 'حلويات', 'خبز'],
  اكل: ['طبخ', 'طهي', 'وصفات', 'مطاعم'],
  سفر: ['سياحة', 'رحلات', 'رحالة', 'تخييم', 'طيران', 'مغامرة'],
  سياحة: ['سفر', 'رحلات', 'استكشاف', 'طبيعة'],
  تعليم: ['تدريب', 'دروس', 'شرح', 'كورسات', 'مناهج', 'معلم'],
  تدريس: ['تعليم', 'معلم', 'دروس', 'شروحات'],
  رسم: ['ريشة', 'فن', 'لوحات', 'رسم رقمي', 'ديجيتال', 'الوان'],
  العاب: ['جيمنج', 'بث', 'ستريمر', 'تويتش', 'بلايستيشن'],
  جيمنج: ['العاب', 'ستريم', 'بث مباشر', 'تويتش', 'تحديات'],
  رياضة: ['تمارين', 'جيم', 'لياقة', 'عضلات', 'كرة قدم', 'كاليسثنكس'],
  جيم: ['حديد', 'تمارين', 'لياقة', 'كمال اجسام'],
  صحة: ['طب', 'تغذية', 'دايت', 'اسعافات', 'طبيب', 'علاج'],
  طب: ['طبيب', 'صحة', 'اسعافات اولية', 'وقاية'],
  بودكاست: ['حوارات', 'صوتي', 'مقابلات', 'اذاعة'],
  قران: ['تلاوة', 'تجويد', 'تدبر', 'ايات', 'قارئ'],
  اخبار: ['صحافة', 'مراسل', 'ميداني', 'تحقيقات', 'نشرة'],
  يوميات: ['فلوج', 'سيرة', 'واقعي', 'روتين'],
  تسويق: ['تجارة الكترونية', 'بزنس', 'اعلانات', 'سيو', 'مبيعات'],
  ذكاء: ['ai', 'ذكاء اصطناعي', 'chatgpt', 'برومبت', 'اتمتة'],
};

/**
 * بناء خريطة مسار التصنيف الهرمي للعنصر من الجذور إلى المستوى المطلوب
 */
export function getCategoryPath(
  categoryId: string,
  allItems: ContentCreatorCategoryItem[] = CREATOR_TAXONOMY_ITEMS
): CategoryPathItem[] {
  const path: CategoryPathItem[] = [];
  let current: ContentCreatorCategoryItem | undefined = allItems.find(
    (item) => item.id === categoryId
  );

  while (current) {
    path.unshift({
      id: current.id,
      nameAr: current.nameAr,
      nameEn: current.nameEn,
      level: current.level,
    });

    if (current.parentId) {
      current = allItems.find((item) => item.id === current?.parentId);
    } else {
      break;
    }
  }

  return path;
}

/**
 * تنسيق المسار العربي الهرمي (مثال: صانع الفن والإبداع ← التصوير ← التصوير الفوتوغرافي)
 */
export function formatPathArabic(path: CategoryPathItem[]): string {
  return path.map((p) => p.nameAr).join(' ← ');
}

/**
 * استخراج الكلمات والدلالات المفتاحية من عبارة المستخدم
 */
export function extractIntentTokens(rawQuery: string): string[] {
  const normalized = normalizeArabicText(rawQuery);
  const words = normalized
    .split(/\s+/)
    .filter((w) => w.length > 1);

  const tokens = new Set<string>(words);

  for (const word of words) {
    for (const [key, synonyms] of Object.entries(INTENT_SYNONYM_MAP)) {
      const normalizedKey = normalizeArabicText(key);
      if (word.includes(normalizedKey) || normalizedKey.includes(word)) {
        tokens.add(normalizedKey);
        synonyms.forEach((syn) => tokens.add(normalizeArabicText(syn)));
      }
    }
  }

  return Array.from(tokens);
}

/**
 * محرك البحث والتصنيف الذكي عبر شجرة التصنيف بأكملها
 */
export function searchCreatorTaxonomy(
  rawQuery: string,
  options: {
    items?: ContentCreatorCategoryItem[];
    limit?: number;
    parentFilterId?: string | null;
    levelFilter?: 1 | 2 | 3;
    includeInactive?: boolean;
  } = {}
): TaxonomySearchResult[] {
  const {
    items = CREATOR_TAXONOMY_ITEMS,
    limit = 12,
    parentFilterId,
    levelFilter,
    includeInactive = false,
  } = options;

  const cleanQuery = rawQuery.trim();
  if (!cleanQuery) return [];

  const normalizedQuery = normalizeArabicText(cleanQuery);
  const intentTokens = extractIntentTokens(cleanQuery);

  const activeItems = includeInactive
    ? items
    : items.filter((item) => item.isActive);

  // تصفية بحسب الأب أو المستوى إن وجد
  const candidateItems = activeItems.filter((item) => {
    if (levelFilter && item.level !== levelFilter) return false;
    if (parentFilterId !== undefined && item.parentId !== parentFilterId) return false;
    return true;
  });

  const results: TaxonomySearchResult[] = [];

  for (const item of candidateItems) {
    const normNameAr = normalizeArabicText(item.nameAr);
    const normNameEn = item.nameEn.toLowerCase();
    const normSlug = item.slug.toLowerCase();
    const normKeywords = (item.keywords || []).map(normalizeArabicText);
    const normAliases = (item.aliases || []).map(normalizeArabicText);
    const normDesc = normalizeArabicText(item.descriptionAr || '');

    let score = 0;
    let matchType: TaxonomySearchResult['matchType'] = 'TOKEN_INTENT';
    let matchedToken: string | undefined;

    // 1. تطابق الاسم الكامل (أعلى أولوية)
    if (normNameAr === normalizedQuery) {
      score = 100;
      matchType = 'EXACT_NAME';
    } else if (normNameAr.startsWith(normalizedQuery)) {
      score = 85;
      matchType = 'PREFIX_NAME';
    } else if (normNameAr.includes(normalizedQuery)) {
      score = 75;
      matchType = 'EXACT_NAME';
    }

    // 2. تطابق الكلمات المفتاحية
    if (score < 75) {
      const exactKeyword = normKeywords.find((kw) => kw === normalizedQuery);
      if (exactKeyword) {
        score = 70;
        matchType = 'KEYWORD';
        matchedToken = exactKeyword;
      } else {
        const prefixKeyword = normKeywords.find((kw) => kw.startsWith(normalizedQuery) || normalizedQuery.startsWith(kw));
        if (prefixKeyword) {
          score = 65;
          matchType = 'KEYWORD';
          matchedToken = prefixKeyword;
        }
      }
    }

    // 3. تطابق المرادفات والألقاب
    if (score < 65) {
      const aliasMatch = normAliases.find(
        (alias) => alias.includes(normalizedQuery) || normalizedQuery.includes(alias)
      );
      if (aliasMatch) {
        score = 60;
        matchType = 'ALIAS';
        matchedToken = aliasMatch;
      }
    }

    // 4. تطابق الاسم الإنجليزي أو المعرّف أو الترجمات العالمية الـ 15
    if (score < 60) {
      const lowerQuery = cleanQuery.toLowerCase();
      if (normNameEn.includes(lowerQuery) || normSlug.includes(lowerQuery)) {
        score = 50;
        matchType = 'ENGLISH';
      } else {
        const localizedBlob = getCreatorLocalizedSearchText(item.id);
        if (localizedBlob.includes(lowerQuery) || localizedBlob.includes(normalizedQuery)) {
          score = 48;
          matchType = 'ENGLISH';
          matchedToken = cleanQuery;
        }
      }
    }

    // 5. تطابق الدلالات والرموز المستخرجة (Multi-token / Intent matching)
    if (score < 48) {
      const localizedBlob = getCreatorLocalizedSearchText(item.id);
      let tokenOverlapCount = 0;
      for (const token of intentTokens) {
        if (
          normNameAr.includes(token) ||
          normKeywords.some((kw) => kw.includes(token)) ||
          normAliases.some((al) => al.includes(token)) ||
          normDesc.includes(token) ||
          normNameEn.includes(token) ||
          localizedBlob.includes(token)
        ) {
          tokenOverlapCount++;
          if (!matchedToken) matchedToken = token;
        }
      }

      if (tokenOverlapCount > 0) {
        score = 30 + Math.min(tokenOverlapCount * 8, 25);
        matchType = 'TOKEN_INTENT';
      }
    }

    // ترجيح طفيف للتخصصات الأدق (Level 3) لإظهار الهدف الأقرب لصانع المحتوى
    if (score > 0) {
      if (item.level === 3) score += 3;
      else if (item.level === 2) score += 1;

      const path = getCategoryPath(item.id, items);
      results.push({
        item,
        path,
        pathAr: formatPathArabic(path),
        score,
        matchType,
        matchedToken,
      });
    }
  }

  // ترتيب النتائج حسب الأولوية وتطبيق الحد الأقصى
  return results
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

/**
 * الحصول على قائمة الأمهات التصنيفية (المستوى الأول)
 */
export function getRootCategories(
  items: ContentCreatorCategoryItem[] = CREATOR_TAXONOMY_ITEMS
): ContentCreatorCategoryItem[] {
  return items
    .filter((item) => item.level === 1 && item.isActive)
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

/**
 * الحصول على الفئات الفرعية التابعة لأم تصنيفية
 */
export function getSubCategories(
  parentId: string,
  items: ContentCreatorCategoryItem[] = CREATOR_TAXONOMY_ITEMS
): ContentCreatorCategoryItem[] {
  return items
    .filter((item) => item.parentId === parentId && item.isActive)
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

/**
 * الحصول على عنصر تصنيفي بواسطة المعرّف
 */
export function getCategoryById(
  id: string,
  items: ContentCreatorCategoryItem[] = CREATOR_TAXONOMY_ITEMS
): ContentCreatorCategoryItem | undefined {
  return items.find((item) => item.id === id);
}
