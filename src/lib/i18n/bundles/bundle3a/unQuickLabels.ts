import type { HumanitarianClusterType, Language, UNAgencyAlert } from '../../../../types';
import { getLocalizedCountryLabel } from '../../publisher/countryLabels';

type LangMap = Record<Language, string>;

const UN_AGENCY_SHORT_LABELS: Record<string, LangMap> = {
  FAO_IPC: {
    ar: 'منظمة الأغذية والزراعة (FAO / IPC)',
    en: 'FAO & IPC Global',
    fa: 'فائو و شبکه IPC',
    ur: 'ایف اے او و آئی پی سی',
    fr: 'FAO et IPC Mondial',
    es: 'FAO e IPC Global',
    de: 'FAO & IPC Global',
    tr: 'FAO ve IPC Küresel',
    id: 'FAO & IPC Global',
    ru: 'ФАО и IPC',
    ja: 'FAO・IPC食料安全監視',
    zh: '粮农组织与IPC全球预警',
    pt: 'FAO e IPC Global',
    hi: 'FAO व IPC वैश्विक',
    sw: 'FAO na IPC Global',
  },
  WHO: {
    ar: 'منظمة الصحة العالمية (WHO)',
    en: 'World Health Organization',
    fa: 'سازمان جهانی بهداشت',
    ur: 'عالمی ادارۂ صحت',
    fr: 'OMS (Santé mondiale)',
    es: 'Organización Mundial de la Salud',
    de: 'Weltgesundheitsorganisation',
    tr: 'Dünya Sağlık Örgütü',
    id: 'Organisasi Kesehatan Dunia',
    ru: 'ВОЗ',
    ja: '世界保健機関 (WHO)',
    zh: '世界卫生组织 (WHO)',
    pt: 'OMS (Saúde Mundial)',
    hi: 'विश्व स्वास्थ्य संगठन',
    sw: 'Shirika la Afya Duniani',
  },
  UN_OCHA: {
    ar: 'مكتب تنسيق الشؤون الإنسانية (UN OCHA)',
    en: 'UN OCHA Flash Appeal',
    fa: 'دفتر هماهنگی بشردوستانه (OCHA)',
    ur: 'اقوام متحدہ اوچا (UN OCHA)',
    fr: 'ONU OCHA',
    es: 'ONU OCHA',
    de: 'UN OCHA',
    tr: 'BM OCHA',
    id: 'PBB OCHA',
    ru: 'УКГВ ООН (OCHA)',
    ja: '国連OCHA緊急調整局',
    zh: '联合国人道协调厅 (OCHA)',
    pt: 'ONU OCHA',
    hi: 'UN OCHA मानवीय कार्यालय',
    sw: 'UN OCHA',
  },
  UNICEF: {
    ar: 'منظمة اليونيسف (UNICEF)',
    en: 'UNICEF Global Alert',
    fa: 'یونیسف (UNICEF)',
    ur: 'یونیسف (UNICEF)',
    fr: 'UNICEF',
    es: 'UNICEF',
    de: 'UNICEF',
    tr: 'UNICEF',
    id: 'UNICEF',
    ru: 'ЮНИСЕФ',
    ja: '国連児童基金 (UNICEF)',
    zh: '联合国儿童基金会 (UNICEF)',
    pt: 'UNICEF',
    hi: 'यूनिसेफ (UNICEF)',
    sw: 'UNICEF',
  },
  UNHCR: {
    ar: 'مفوضية اللاجئين (UNHCR)',
    en: 'UNHCR Refugees',
    fa: 'کمیساریای پناهندگان (UNHCR)',
    ur: 'یو این ایچ سی آر (UNHCR)',
    fr: 'HCR (UNHCR)',
    es: 'ACNUR (UNHCR)',
    de: 'UNHCR',
    tr: 'BMMYK (UNHCR)',
    id: 'UNHCR',
    ru: 'УВКБ ООН (UNHCR)',
    ja: '国連難民高等弁務官事務所',
    zh: '联合国难民署 (UNHCR)',
    pt: 'ACNUR (UNHCR)',
    hi: 'UNHCR शरणार्थी एजेंसी',
    sw: 'Shirika la Wakimbizi (UNHCR)',
  },
  CIVIL_SOCIETY: {
    ar: 'تحالف المجتمع المدني',
    en: 'Civil Society Coalition',
    fa: 'ائتلاف جامعه مدنی',
    ur: 'سول سوسائٹی اتحاد',
    fr: 'Coalition société civile',
    es: 'Coalición sociedad civil',
    de: 'Zivilgesellschaft-Bündnis',
    tr: 'Sivil Toplum Koalisyonu',
    id: 'Koalisi Masyarakat Sipil',
    ru: 'Гражданская коалиция',
    ja: '市民社会人道連合',
    zh: '民间社会人道联盟',
    pt: 'Coalizão Sociedade Civil',
    hi: 'नागरिक समाज गठबंधन',
    sw: 'Muungano wa Asasi za Kiraia',
  },
};

const TOP_ALERT_HEADLINES: Record<string, LangMap> = {
  'un-alert-gaza-001': {
    ar: 'إنذار أحمر: مجاعة كارثية وحصار وتجويع ممنهج (IPC Phase 5)',
    en: 'Catastrophic Famine & Siege Alert: IPC Phase 5 in northern and central Gaza',
    fa: 'هشدار قرمز: قحطی فاجعه‌بار و محاصره در شمال و مرکز غزه (IPC فاز ۵)',
    ur: 'سرخ انتباہ: شمالی و وسطی غزہ میں شدید قحط اور محاصرہ (IPC فیز 5)',
    fr: 'Alerte rouge : famine catastrophique et blocus (IPC Phase 5) à Gaza',
    es: 'Alerta roja: hambruna catastrófica y asedio (IPC Fase 5) en Gaza',
    de: 'Alarmstufe Rot: Katastrophale Hungersnot & Belagerung (IPC Phase 5) in Gaza',
    tr: 'Kırmızı Alarm: Gazze’de Felaket Düzeyinde Kıtlık ve Abluka (IPC Faz 5)',
    id: 'Peringatan Merah: Kelaparan Ekstrem & Blokade di Gaza (IPC Fase 5)',
    ru: 'Красный уровень: катастрофический голод и блокада в Газе (IPC Фаза 5)',
    ja: '緊急警報：ガザ北部・中部での破局的飢饉と封鎖（IPCフェーズ5）',
    zh: '红色警报：加沙北部与中部出现灾难性饥荒与封锁（IPC 第5阶段）',
    pt: 'Alerta Vermelho: Fome Catastrófica e Cerco em Gaza (IPC Fase 5)',
    hi: 'रेड अलर्ट: गाजा में भयावह अकाल और घेराबंदी (IPC चरण 5)',
    sw: 'Tahadhari Nyekundu: Njaa Kuu na Mzingiro huko Gaza (IPC Hatua ya 5)',
  },
  'un-alert-sudan-001': {
    ar: 'نداء استجابة طارئ: السودان يواجه أكبر أزمة نزوح وحرب مع تفشي الكوليرا',
    en: "Sudan Emergency: World's largest displacement and war crisis with cholera outbreaks",
    fa: 'فراخوان اضطراری: سودان با بزرگ‌ترین بحران آوارگی جهان و شیوع وبا روبروست',
    ur: 'سوڈان ہنگامی اپیل: دنیا کا سب سے بڑا نقل مکانی بحران اور ہیضے کی وبا',
    fr: 'Urgence Soudan : plus grande crise de déplacement au monde et épidémie de choléra',
    es: 'Emergencia en Sudán: mayor crisis mundial de desplazamiento y brote de cólera',
    de: 'Sudan-Notstand: Weltweit größte Vertreibungskrise und Choleraausbruch',
    tr: 'Sudan Acil Durumu: Dünyanın en büyük yerinden edilme ve kolera krizi',
    id: 'Darurat Sudan: Krisis pengungsian terbesar dunia dan wabah kolera',
    ru: 'ЧС в Судане: крупнейший в мире кризис беженцев и вспышка холеры',
    ja: 'スーダン緊急要請：世界最大の避難危機とコレラ流行',
    zh: '苏丹紧急呼吁：全球最大规模流离失所危机与霍乱暴发',
    pt: 'Emergência no Sudão: maior crise de deslocamento do mundo e cólera',
    hi: 'सूडान आपातकाल: दुनिया का सबसे बड़ा विस्थापन संकट और हैजा प्रकोप',
    sw: 'Dharura ya Sudan: Mgogoro mkubwa zaidi duniani wa wakimbizi na kipindupindu',
  },
  'un-alert-gaza-002': {
    ar: 'طوارئ صحية من الدرجة الثالثة (Grade 3): خروج 80% من المستشفيات عن الخدمة وتفشي الأوبئة',
    en: 'Grade 3 Public Health Emergency: 80% hospital outage and epidemic risks',
    fa: 'وضعیت اضطراری بهداشتی درجه ۳: از کار افتادن ۸۰٪ بیمارستان‌ها و خطر همه‌گیری',
    ur: 'درجہ سوم کی طبی ایمرجنسی: 80 فیصد اسپتال غیر فعال اور وبا کا خطرہ',
    fr: 'Urgence sanitaire de niveau 3 : 80 % des hôpitaux hors service',
    es: 'Emergencia sanitaria grado 3: 80 % de hospitales inoperativos y riesgo epidémico',
    de: 'Gesundheitsnotstand Grad 3: 80 % der Kliniken ausgefallen, Seuchengefahr',
    tr: '3. Derece Sağlık Acili: Hastanelerin %80’i hizmet dışı ve salgın riski',
    id: 'Darurat Kesehatan Tingkat 3: 80% rumah sakit lumpuh & risiko wabah',
    ru: 'Мед. ЧС 3-й степени: 80% больниц не работают, угроза эпидемий',
    ja: '第3級保健緊急事態：病院の80%が機能停止し感染症リスク拡大',
    zh: '三级公共卫生突发事件：80%医院停运并面临疫病风险',
    pt: 'Emergência Sanitária Grau 3: 80% dos hospitais parados e risco epidêmico',
    hi: 'ग्रेड 3 स्वास्थ्य आपातकाल: 80% अस्पताल बंद और महामारी का खतरा',
    sw: 'Dharura ya Afya Daraja la 3: Asilimia 80 ya hospitali hazifanyi kazi',
  },
};

const CLUSTER_CAMPAIGN_LABELS: Record<HumanitarianClusterType | 'DEFAULT', LangMap> = {
  FOOD_SECURITY_NUTRITION: {
    ar: 'حملة مشاهدات وساعات تفاعل لمحتوى الأمن الغذائي لكسر عتبة الـ 4000 ساعة',
    en: 'Watch hours & engagement campaign for food security documentary creators',
    fa: 'پویش افزایش ساعت تماشا و تعامل برای سازندگان مستند امنیت غذایی',
    ur: 'غذائی تحفظ کے تخلیق کاروں کے لیے واچ ٹائم اور تفاعل مہم',
    fr: 'Campagne d’heures de visionnage pour les créateurs sur la sécurité alimentaire',
    es: 'Campaña de horas de visualización para creadores de seguridad alimentaria',
    de: 'Wiedergabezeit-Kampagne für Dokumentationen zur Ernährungssicherheit',
    tr: 'Gıda güvenliği içerik üreticileri için izlenme saati ve etkileşim kampanyası',
    id: 'Kampanye jam tayang & interaksi untuk kreator ketahanan pangan',
    ru: 'Кампания просмотров для авторов, освещающих продовольственную безопасность',
    ja: '食料安全保障ドキュメンタリー発信者向けの視聴時間・応援キャンペーン',
    zh: '面向粮食安全纪实创作者的观看时长与互动助力行动',
    pt: 'Campanha de horas de exibição para criadores sobre segurança alimentar',
    hi: 'खाद्य सुरक्षा वृत्तचित्र निर्माताओं के लिए वॉच-ऑवर व सहभागिता अभियान',
    sw: 'Kampeni ya saa za kutazama na ushiriki kwa wabunifu wa usalama wa chakula',
  },
  HEALTH_EPIDEMIC: {
    ar: 'حملة إعجابات ومشاركات لمبادرات التوعية الصحية الميدانية لكسر عتبات التسييل',
    en: 'Likes & shares surge for grassroots health awareness initiatives to reach monetization',
    fa: 'پویش حمایت و هم‌رسانی برای ابتکارات سلامت میدانی جهت رسیدن به درآمدزایی',
    ur: 'میدانی صحت آگاہی مہمات کے لیے لائکس اور شیئرز کی خصوصی مہم',
    fr: 'Mobilisation de soutiens pour les initiatives locales de santé publique',
    es: 'Impulso de apoyo y difusión para iniciativas locales de salud pública',
    de: 'Interaktions-Boost für lokale Gesundheitsaufklärungs-Initiativen',
    tr: 'Saha sağlık bilinci girişimleri için beğeni ve paylaşım desteği kampanyası',
    id: 'Dukungan suka & bagikan untuk inisiatif kesadaran kesehatan lapangan',
    ru: 'Кампания поддержки и репостов для полевых медицинских инициатив',
    ja: '現地の保健・医療啓発チャンネルの収益化達成に向けた高評価・共有キャンペーン',
    zh: '助力基层健康宣教行动突破变现门槛的点赞与转发倡导',
    pt: 'Impulso de curtidas e compartilhamentos para iniciativas de saúde em campo',
    hi: 'फील्ड स्वास्थ्य जागरूकता पहलों के लिए लाइक और शेयर सहायता अभियान',
    sw: 'Msururu wa kupenda na kushiriki kwa mipango ya uhamasishaji wa afya nyanjani',
  },
  WASH_WATER_SANITATION: {
    ar: 'توجيه الزوار لدعم قنوات مشاريع المياه والإصحاح بالمشاهدات والتعليقات الإيجابية',
    en: 'Direct supporter traffic to water/WASH creator videos with views & positive comments',
    fa: 'هدایت بازدیدکنندگان به کانال‌های پروژه‌های آب و بهداشت با تماشا و نظر مثبت',
    ur: 'پانی و صفائی کے منصوبوں کے چینلز کے لیے ناظرین اور مثبت تبصروں کی مہم',
    fr: 'Orientation des soutiens vers les chaînes eau et assainissement (WASH)',
    es: 'Redirección de apoyo hacia videos de proyectos de agua y saneamiento',
    de: 'Unterstützer-Traffic für Wasser- und Hygiene-Kanäle (WASH)',
    tr: 'Su ve hijyen projesi kanallarına izlenme ve olumlu yorum yönlendirmesi',
    id: 'Arahkan dukungan tontonan untuk kanal proyek air bersih & sanitasi',
    ru: 'Направление поддержки и комментариев каналам проектов чистой воды',
    ja: '水・衛生支援プロジェクト動画への視聴・応援コメント集中キャンペーン',
    zh: '引导支持者以观看与正面评论助力供水及卫生项目频道',
    pt: 'Direcionamento de apoio para canais de água potável e saneamento',
    hi: 'जल और स्वच्छता परियोजना चैनलों के लिए दृश्य व सकारात्मक टिप्पणी अभियान',
    sw: 'Kuelekeza watazamaji kwa video za miradi ya maji safi na usafi',
  },
  SHELTER_NFI: {
    ar: 'حملة تفاعل وتزكية لقنوات توثيق مخيمات الإيواء لتمكينها من عوائد منصات المحتوى',
    en: 'Engagement surge for shelter camp channels to unlock platform creator rewards',
    fa: 'پویش تعامل برای کانال‌های مستندسازی اردوگاه‌های اسکان جهت درآمدزایی',
    ur: 'پناہ گاہوں کے کیمپس کی توثیق کرنے والے چینلز کے لیے تفاعلی مہم',
    fr: 'Mobilisation pour les chaînes documentant les abris et camps de déplacés',
    es: 'Impulso de interacción para canales que documentan refugios y campamentos',
    de: 'Interaktions-Schub für Kanäle zur Dokumentation von Notunterkünften',
    tr: 'Barınma kamplarını belgeleyen kanallara gelir kilidini açma desteği',
    id: 'Dorongan interaksi bagi kanal dokumentasi kamp pengungsian',
    ru: 'Поддержка каналов, документирующих лагеря беженцев и приюты',
    ja: '避難キャンプ記録チャンネルの収益化支援に向けたエンゲージメント強化',
    zh: '助力庇护营地记录频道解锁原平台创作者收益的互动行动',
    pt: 'Impulso de engajamento para canais que documentam abrigos e acampamentos',
    hi: 'आश्रय शिविरों का दस्तावेजीकरण करने वाले चैनलों के लिए सहभागिता अभियान',
    sw: 'Kampeni ya ushirikiano kwa chaneli zinazorekodi kambi za makazi',
  },
  CHILD_PROTECTION_EDUCATION: {
    ar: 'دعم قنوات تعليم الأطفال الميدانية بالاشتراكات وتفاعل المشاهدات المنتظم',
    en: 'Channel subscriptions & watch time boost for grassroots education initiatives',
    fa: 'حمایت از کانال‌های آموزش کودکان در بحران با عضویت و تماشای مستمر',
    ur: 'بچوں کی میدانی تعلیم کے چینلز کے لیے سبسکرپشنز اور مستقل مشاہدہ مہم',
    fr: 'Abonnements et visionnage régulier pour les écoles de terrain pour enfants',
    es: 'Suscripciones y tiempo de visualización para escuelas comunitarias infantiles',
    de: 'Abonnements & Wiedergabezeit für lokale Kinderbildungs-Kanäle',
    tr: 'Çocuk eğitimi girişimlerine abonelik ve düzenli izlenme desteği',
    id: 'Dukungan langganan & jam tonton untuk inisiatif pendidikan anak',
    ru: 'Подписки и просмотры для полевых каналов детского образования',
    ja: '現地の子ども教育チャンネルへの登録・継続視聴サポート',
    zh: '通过订阅与持续观看支持基层儿童应急教育频道',
    pt: 'Inscrições e horas assistidas para iniciativas locais de educação infantil',
    hi: 'बच्चों की जमीनी शिक्षा पहलों के लिए सदस्यता और नियमित देखने का समर्थन',
    sw: 'Usajili wa chaneli na muda wa kutazama kwa mipango ya elimu ya watoto',
  },
  EARLY_RECOVERY_LIVELIHOODS: {
    ar: 'حملة تفاعلية متكاملة لقنوات الحرف والتعافي لرفع تصنيفها في خوارزميات المنصات',
    en: 'Algorithm boost campaign for early recovery & livelihood channels',
    fa: 'پویش تعاملی برای کانال‌های مهارت‌های معیشتی و بهبود اولیه',
    ur: 'بحالی اور روزگار کے ہنر سکھانے والے چینلز کے لیے الگورتھم بوسٹ مہم',
    fr: 'Campagne de soutien pour les chaînes de relèvement et moyens de subsistance',
    es: 'Campaña algorítmica para canales de recuperación temprana y oficios',
    de: 'Reichweiten-Kampagne für Kanäle zu Wiederaufbau und Lebensgrundlagen',
    tr: 'Erken toparlanma ve geçim kaynakları kanalları için algoritma desteği',
    id: 'Kampanye dukungan algoritma untuk kanal pemulihan mata pencaharian',
    ru: 'Кампания продвижения каналов восстановления и ремёсел',
    ja: '早期復興・生計支援チャンネル向けのアルゴリズム応援キャンペーン',
    zh: '助力早期生计恢复与手艺频道提升平台算法排名的互动行动',
    pt: 'Campanha de impulso para canais de recuperação e meios de subsistência',
    hi: 'प्रारंभिक पुनर्वास और आजीविका चैनलों के लिए एल्गोरिदम बूस्ट अभियान',
    sw: 'Kampeni ya kukuza chaneli za kufufua maisha na ufundi wa kujikimu',
  },
  DEFAULT: {
    ar: 'توجيه التفاعل والمشاهدات لقنوات المبادرات وصناع المحتوى الأكثر حاجة',
    en: 'Engagement & views campaign for highest-need humanitarian channels',
    fa: 'هدایت تعامل و بازدید به کانال‌های بشردوستانه نیازمندترین مناطق',
    ur: 'سب سے زیادہ ضرورت مند انسانی ہمدردی کے چینلز کے لیے تفاعل و مشاہدات کی مہم',
    fr: 'Campagne de vues et d’engagement pour les chaînes les plus prioritaires',
    es: 'Campaña de vistas e interacción para los canales con mayor necesidad',
    de: 'Interaktions-Kampagne für besonders dringliche humanitäre Kanäle',
    tr: 'En yüksek ihtiyaç sahibi insani yardım kanallarına izlenme ve etkileşim kampanyası',
    id: 'Kampanye tontonan & interaksi untuk kanal kemanusiaan prioritas utama',
    ru: 'Направление просмотров и откликов наиболее нуждающимся гуманитарным каналам',
    ja: '最も支援を必要とする人道チャンネルへの視聴・エンゲージメント集中施策',
    zh: '将互动与观看流量引导至最急需支持的人道倡议频道',
    pt: 'Campanha de visualizações e engajamento para os canais mais prioritários',
    hi: 'सर्वाधिक ज़रूरतमंद मानवीय चैनलों के लिए सहभागिता व दृश्य अभियान',
    sw: 'Kampeni ya ushiriki na utazamaji kwa chaneli zenye uhitaji mkubwa zaidi',
  },
};

export function getLocalizedUnAgencyShort(alert: UNAgencyAlert, lang: Language): string {
  return (
    UN_AGENCY_SHORT_LABELS[alert.agency]?.[lang] ||
    UN_AGENCY_SHORT_LABELS[alert.agency]?.en ||
    (lang === 'ar' ? alert.agencyNameAr.split('(')[0] : alert.agencyNameEn.split('(')[0])
  );
}

export function getLocalizedUnAlertHeadline(alert: UNAgencyAlert, lang: Language): string {
  return (
    TOP_ALERT_HEADLINES[alert.id]?.[lang] ||
    TOP_ALERT_HEADLINES[alert.id]?.en ||
    (lang === 'ar' ? alert.headlineAr : alert.headlineEn)
  );
}

export function getLocalizedRecommendedCampaign(
  cluster: HumanitarianClusterType | undefined,
  lang: Language
): string {
  const key = cluster || 'DEFAULT';
  return (
    CLUSTER_CAMPAIGN_LABELS[key]?.[lang] ||
    CLUSTER_CAMPAIGN_LABELS[key]?.en ||
    CLUSTER_CAMPAIGN_LABELS.DEFAULT.en
  );
}

export function getLocalizedUnCountryHeading(countryName: string, lang: Language): string {
  if (lang === 'ar') return countryName;
  if (countryName === 'فلسطين (غزة)') {
    return `${getLocalizedCountryLabel('فلسطين', lang)} (Gaza)`;
  }
  return getLocalizedCountryLabel(countryName, lang);
}
