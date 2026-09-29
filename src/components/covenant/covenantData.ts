export interface CovenantArticle {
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

export interface SpecialtyItem {
  id: string;
  ar: string;
  en: string;
}

export const COVENANT_ARTICLES: readonly CovenantArticle[] = [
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

export const SPECIALTIES_LIST: readonly SpecialtyItem[] = [
  { id: 'relief', ar: 'إغاثة وأزمات حادة', en: 'Emergency Relief' },
  { id: 'food', ar: 'إطعام ومطابخ ميدانية', en: 'Field Food Kitchens' },
  { id: 'medical', ar: 'رعاية صحية وإسعاف', en: 'Healthcare & Paramedics' },
  { id: 'orphan', ar: 'رعاية الأيتام والأسر', en: 'Orphan & Family Care' },
  { id: 'rights', ar: 'توثيق انتهاكات وشهادات', en: 'Human Rights Documentation' },
  { id: 'education', ar: 'تعليم ونور الأمل', en: 'Field Education' },
];
