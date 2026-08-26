import { TargetBeneficiaryGroup } from './types';

/**
 * Standard Humanitarian Target Beneficiary Groups (الفئات السكانية المستفيدة)
 */
export const HUMANITARIAN_BENEFICIARY_GROUPS: TargetBeneficiaryGroup[] = [
  {
    id: 'ben-children-orphans',
    code: 'CHILDREN_AND_ORPHANS',
    nameArabic: 'الأطفال والرضع والأيتام',
    nameEnglish: 'Children, Infants & Orphans',
    vulnerabilityFactor: 'العمر والاعتمادية والتعرض للصدمات',
    keywords: ['أطفال', 'طفل', 'أيتام', 'يتيم', 'رضع', 'طلاب مدارس', 'أطفال نازحون', 'أولاد', 'بنات صغار'],
  },
  {
    id: 'ben-women-mothers',
    code: 'WOMEN_MOTHERS_WIDOWS',
    nameArabic: 'النساء والأمهات المعيلات والأرامل',
    nameEnglish: 'Women, Female Breadwinners & Widows',
    vulnerabilityFactor: 'النوع الاجتماعي والمسؤولية الأسرية',
    keywords: ['نساء', 'أمهات', 'أرامل', 'معيلات', 'حوامل', 'مرضعات', 'فتيات', 'ربات بيوت'],
  },
  {
    id: 'ben-displaced-refugees',
    code: 'DISPLACED_REFUGEES_MIGRANTS',
    nameArabic: 'النازحون داخلياً واللاجئون في المخيمات',
    nameEnglish: 'IDPs, Camp Residents & Refugees',
    vulnerabilityFactor: 'فقدان المسكن والمجتمع الأصلي',
    keywords: ['نازحين', 'نازح', 'مهجرين', 'سكان خيام', 'مخيمات', 'لاجئين', 'طالبي لجوء', 'مطرودين'],
  },
  {
    id: 'ben-disabled-special-needs',
    code: 'PWD_SPECIAL_NEEDS',
    nameArabic: 'الأشخاص ذوو الإعاقة ومبتورو الأطراف',
    nameEnglish: 'Persons with Disabilities & Amputees',
    vulnerabilityFactor: 'القدرة الحركية والحاجة لتجهيزات خاصة',
    keywords: ['ذوي الإعاقة', 'معاقين', 'احتياجات خاصة', 'مبتوري الأطراف', 'مقعدين', 'مكفوفين', 'صم'],
  },
  {
    id: 'ben-elderly',
    code: 'ELDERLY_SENIORS',
    nameArabic: 'كبار السن والمسنون طريحو الفراش',
    nameEnglish: 'Elderly, Seniors & Bedridden',
    vulnerabilityFactor: 'الشيخوخة والعجز والأمراض المزمنة',
    keywords: ['كبار السن', 'مسنين', 'عجزة', 'أجداد', 'جدات', 'طريحي الفراش', 'شيوخ'],
  },
  {
    id: 'ben-extreme-poor-families',
    code: 'EXTREME_POOR_FAMILIES',
    nameArabic: 'الأسر الأشد فقراً وعديمة الدخل',
    nameEnglish: 'Ultra-Poor & Zero-Income Families',
    vulnerabilityFactor: 'العوز الاقتصادي الشديد وانعدام المعيل',
    keywords: ['فقراء', 'أسر متعففة', 'معدمين', 'بدون دخل', 'عاطلين عن العمل', 'غارمين'],
  },
  {
    id: 'ben-patients-injured',
    code: 'CHRONIC_PATIENTS_WAR_INJURED',
    nameArabic: 'المرضى المزمنون ومصابو الحروب والكوارث',
    nameEnglish: 'Chronically Ill, War Wounded & Trauma Patients',
    vulnerabilityFactor: 'الحالة الصحية الحرجة والحاجة لعلاج عاجل',
    keywords: ['مرضى', 'مصابين', 'جرحى', 'فشل كلوي', 'سرطان', 'عمليات حرجة', 'مصابي قصف'],
  },
  {
    id: 'ben-farmers-artisans',
    code: 'SMALL_FARMERS_LOCAL_PRODUCERS',
    nameArabic: 'صغار المزارعين والحرفيين والمنتجين',
    nameEnglish: 'Smallholder Farmers, Fishermen & Artisans',
    vulnerabilityFactor: 'فقدان أصول الإنتاج وسلاسل التوريد',
    keywords: ['مزارعين', 'فلاحين', 'حرفيين', 'صيادين', 'رعاة', 'أصحاب ورش صغيرة'],
  },
  {
    id: 'ben-general-affected-community',
    code: 'GENERAL_AFFECTED_POPULATION',
    nameArabic: 'عموم المجتمع والسكان المتضررون في المنطقة',
    nameEnglish: 'General Affected Population in Area',
    vulnerabilityFactor: 'الأثر الجماعي للكارثة أو الحصار',
    keywords: ['عموم السكان', 'أهالي المنطقة', 'سكان الحي', 'المجتمع المحلي', 'المواطنين المتضررين'],
  },
];
