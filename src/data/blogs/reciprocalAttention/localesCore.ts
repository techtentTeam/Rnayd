import type { ReciprocalAttentionBlogContent } from './types';

export const RECIPROCAL_ATTENTION_CORE: Record<'ar' | 'en' | 'fa' | 'ur' | 'fr', ReciprocalAttentionBlogContent> = {
  ar: {
    lang: 'ar',
    dir: 'rtl',
    title: 'البعد الحضاري لنظرية اقتصاد الانتباه التبادلي',
    subtitle: 'كيف يمكن للتقنية أن تستعيد دورها الإنساني؟',
    authorLine: 'بقلم: فايز الجبالي',
    titleSectionLabel: 'عنوان المقال والمؤلف',
    introSectionLabel: 'مقدمة: دور التقنية وإنسانيتها',
    noticeBadge: 'النص المرجعي الأصلي باللغة العربية',
    introParagraphs: [
      'لم تكن التقنية في يوم من الأيام غاية بحد ذاتها، بل وسيلة ابتكرها الإنسان لتحسين حياته، وتوسيع قدراته، وتقريب المسافات بينه وبين الآخرين. لكن مع تسارع الثورة الرقمية، أصبح الاهتمام منصبًا على سرعة الاتصال، بينما تراجع الاهتمام بجودة العلاقة الإنسانية التي يفترض أن يصنعها هذا الاتصال.',
      'وتنطلق نظرية اقتصاد الانتباه التبادلي من رؤية حضارية ترى أن المرحلة القادمة لا تحتاج إلى تقنية أكثر تطورًا فحسب، بل إلى تقنية أكثر إنسانية.',
    ],
    sections: [
      {
        id: 'sec-1', number: '1', accent: 'emerald',
        heading: 'أولًا: إعادة الإنسان إلى مركز التقنية',
        paragraphs: [
          'كل تطور تقني يفقد قيمته إذا أصبح الإنسان مجرد رقم في قاعدة بيانات أو هدفًا للخوارزميات.',
          'وترى النظرية أن الإنسان يجب أن يبقى الغاية الأساسية للتقنية، وأن يكون نجاح أي ابتكار مرتبطًا بقدرته على تحسين حياة البشر، وتعزيز كرامتهم، وتوسيع فرصهم، لا بزيادة معدلات الاستهلاك وحدها.',
        ],
      },
      {
        id: 'sec-2', number: '2', accent: 'amber',
        heading: 'ثانيًا: تحويل الاتصال إلى علاقة إنسانية',
        paragraphs: [
          'لقد نجحت التقنية في ربط مليارات الأشخاص بشبكة واحدة، لكنها لم تنجح دائمًا في بناء شعور حقيقي بالمسؤولية المتبادلة.',
          'وتقترح النظرية الانتقال من مجرد الاتصال الرقمي إلى بناء علاقات إنسانية يكون فيها حضور الفرد سببًا في نفع الآخرين، بحيث يصبح التفاعل الرقمي ممارسة تحمل أثرًا اجتماعيًا وإنسانيًا، لا مجرد تبادل للمعلومات.',
        ],
      },
      {
        id: 'sec-3', number: '3', accent: 'teal',
        heading: 'ثالثًا: تحويل الانتباه إلى مسؤولية',
        paragraphs: [
          'في البيئة الرقمية، أصبح الانتباه موردًا اقتصاديًا بالغ القيمة.',
          'وتضيف النظرية بعدًا جديدًا لهذا المورد، يتمثل في اعتباره مسؤولية أخلاقية أيضًا. فالإنسان لا يختار فقط ما يشاهده، بل يختار كذلك الجهة التي يمنحها أثر حضوره، ويشارك بذلك في رسم مسار القيمة داخل المجتمع الرقمي.',
        ],
      },
      {
        id: 'sec-4', number: '4', accent: 'indigo',
        heading: 'رابعًا: بناء ثقافة المشاركة اليومية',
        paragraphs: [
          'لا تبنى الحضارات بالأفكار وحدها، بل بالسلوك الذي يتحول إلى عادة.',
          'وعندما تصبح المشاركة في دعم الآخرين جزءًا من الاستخدام اليومي للتقنية، فإن التعاون الإنساني يتحول من استجابة استثنائية للأزمات إلى ثقافة مستمرة، يشارك فيها الجميع وفق قدرتهم، دون إلزام أو تمييز.',
        ],
      },
      {
        id: 'sec-5', number: '5', accent: 'cyan',
        heading: 'خامسًا: التقنية كجسر بين المجتمعات',
        paragraphs: [
          'التقنية قادرة على تجاوز المسافات والحدود الثقافية والجغرافية، لكنها تصبح أكثر قيمة عندما تستخدم لبناء جسور التفاهم والتعاون.',
          'وترى النظرية أن المنصات الرقمية تستطيع أن تكون مساحة يلتقي فيها البشر حول قيم العمل والإنتاج والتكافل، بما يعزز الشعور بالمسؤولية المشتركة تجاه الإنسان، أينما كان.',
        ],
      },
      {
        id: 'sec-6', number: '6', accent: 'purple',
        heading: 'سادسًا: من المنافسة إلى التكامل',
        paragraphs: [
          'الفضاء الرقمي يدفع غالبًا نحو التنافس على الانتباه، بينما تقترح هذه الرؤية أن يصبح الانتباه نفسه وسيلة للتكامل.',
          'فنجاح أحد الأفراد لا يعني خسارة الآخر، بل يمكن أن يكون جزءًا من منظومة توسع الفرص، وتدعم الإنتاج، وتخلق أثرًا إيجابيًا يمتد إلى المجتمع بأكمله.',
        ],
      },
      {
        id: 'sec-7', number: '7', accent: 'rose',
        heading: 'سابعًا: الإنسان والكوكب... مسؤولية مشتركة',
        paragraphs: [
          'لا تقتصر المسؤولية الحضارية على الإنسان وحده، بل تمتد إلى البيئة التي يعيش فيها.',
          'وعندما يصبح الانتباه موردًا يمكن توجيهه، فإنه يستطيع أيضًا أن يدعم المبادرات التي تحمي البيئة، وتعزز الاستدامة، وتنشر الوعي بالمحافظة على الكوكب، باعتباره البيت المشترك للبشرية.',
        ],
      },
      {
        id: 'sec-8', number: '8', accent: 'sky', highlightLast: true,
        heading: 'ثامنًا: حضارة يقودها الأثر',
        paragraphs: [
          'تقاس الحضارات بما تتركه من أثر في حياة الإنسان.',
          'وتطمح نظرية اقتصاد الانتباه التبادلي إلى الإسهام في بناء مرحلة يصبح فيها الأثر الإنساني معيارًا لنجاح التقنية، ويصبح التقدم الرقمي وسيلة لتعزيز الكرامة، وتوسيع الفرص، وتقوية الروابط بين البشر.',
          'إن الحضارة الرقمية القادمة لا تحتاج إلى مزيد من الاتصال فحسب، بل إلى مزيد من المعنى، وإلى أن تتحول التقنية من أداة تستهلك انتباه الإنسان إلى أداة تمنحه القدرة على صناعة الخير، وبناء الفرص، وترك أثر إنساني يمتد إلى مجتمعه وكوكبه.',
        ],
      },
    ],
    covenantTitle: 'الميثاق الحضاري لنظرية اقتصاد الانتباه التبادلي',
    covenantBody:
      'وثيقة تحدد الغاية الحضارية للنظرية: أن يكون معيار نجاح التقنية ليس فقط ما تحققه من نمو اقتصادي، بل أيضًا ما تضيفه من كرامة إنسانية، وتعاون اجتماعي، واستدامة بيئية، وأثر حضاري طويل المدى. وبذلك تتجاوز هذه الرؤية حدود المنصة والنموذج الاقتصادي إلى تصور متكامل لمستقبل العلاقة بين الإنسان والتقنية.',
    summaryTitle: 'خلاصة المدونة الفكرية والحضارية',
    summaryBody: 'التقنية وسيلة لخدمة الإنسان وحفظ كرامته وتعمير كوكبه عبر تحويل الانتباه الرقمي إلى أثر حضاري مستدام.',
  },
  en: {
    lang: 'en',
    dir: 'ltr',
    title: 'The Civilizational Dimension of the Reciprocal Attention Economy Theory',
    subtitle: 'How Can Technology Reclaim Its Human Role?',
    authorLine: 'By: Fayez Al-Jebali',
    titleSectionLabel: 'Title & Author',
    introSectionLabel: 'Intro: Technology and Humanity',
    noticeBadge: 'Certified English Translation',
    introParagraphs: [
      'Technology was never meant to be an end in itself, but a tool invented by humanity to improve life, expand capabilities, and bridge distances. Yet as the digital revolution accelerated, focus shifted toward connection speed while the quality of the human relationship it should foster receded.',
      'The Reciprocal Attention Economy theory begins from a civilizational vision: the next era does not merely need more advanced technology—it needs more humane technology.',
    ],
    sections: [
      {
        id: 'sec-1', number: '1', accent: 'emerald',
        heading: 'First: Returning Humanity to the Center of Technology',
        paragraphs: [
          'Every technological advance loses its value if the human being becomes merely a database record or a target for algorithms.',
          'The theory holds that humanity must remain the primary purpose of technology, measuring innovation by its ability to improve lives, strengthen dignity, and expand opportunities—not by consumption alone.',
        ],
      },
      {
        id: 'sec-2', number: '2', accent: 'amber',
        heading: 'Second: Turning Connection into a Human Relationship',
        paragraphs: [
          'Technology succeeded in linking billions into one network, yet has not always built a genuine sense of mutual responsibility.',
          'The theory proposes moving from mere digital connection to human relationships where an individual’s presence benefits others, carrying social and human impact rather than just exchanging information.',
        ],
      },
      {
        id: 'sec-3', number: '3', accent: 'teal',
        heading: 'Third: Turning Attention into Responsibility',
        paragraphs: [
          'In the digital environment, attention has become a highly valuable economic resource.',
          'The theory adds an ethical dimension: a person does not merely choose what to watch, but also who receives the impact of their presence—shaping the path of value in digital society.',
        ],
      },
      {
        id: 'sec-4', number: '4', accent: 'indigo',
        heading: 'Fourth: Building a Culture of Daily Participation',
        paragraphs: [
          'Civilizations are built not by ideas alone, but by behavior turned into habit.',
          'When supporting others becomes part of everyday technology use, humanitarian cooperation shifts from an exceptional crisis response into a continuous culture open to everyone without coercion or discrimination.',
        ],
      },
      {
        id: 'sec-5', number: '5', accent: 'cyan',
        heading: 'Fifth: Technology as a Bridge Between Societies',
        paragraphs: [
          'Technology can transcend distance, culture, and geography, yet gains greater value when used to build bridges of understanding and cooperation.',
          'Digital platforms can become spaces where people meet around work, production, and solidarity—reinforcing shared responsibility toward humanity everywhere.',
        ],
      },
      {
        id: 'sec-6', number: '6', accent: 'purple',
        heading: 'Sixth: From Competition to Integration',
        paragraphs: [
          'Digital space often drives fierce competition for attention; this vision proposes making attention itself a means of integration.',
          'One person’s success need not mean another’s loss—it can be part of an ecosystem that expands opportunities, supports production, and creates positive impact for the entire community.',
        ],
      },
      {
        id: 'sec-7', number: '7', accent: 'rose',
        heading: 'Seventh: Humanity and the Planet... A Shared Responsibility',
        paragraphs: [
          'Civilizational responsibility extends beyond humanity to the environment in which we live.',
          'When attention becomes a resource that can be directed, it can also support initiatives that protect the environment, strengthen sustainability, and raise awareness of caring for Earth as our shared home.',
        ],
      },
      {
        id: 'sec-8', number: '8', accent: 'sky', highlightLast: true,
        heading: 'Eighth: A Civilization Led by Impact',
        paragraphs: [
          'Civilizations are measured by the mark they leave on human life.',
          'The Reciprocal Attention Economy theory aspires to build a stage where human impact defines technological success and digital progress serves dignity, opportunity, and human bonds.',
          'The coming digital civilization needs not only more connection, but more meaning—turning technology from a tool that consumes human attention into one that empowers people to do good, build opportunity, and leave lasting impact across society and the planet.',
        ],
      },
    ],
    covenantTitle: 'The Civilizational Covenant of the Reciprocal Attention Economy Theory',
    covenantBody:
      'A document defining the theory’s civilizational purpose: that technology’s success be measured not only by economic growth, but also by the human dignity, social cooperation, environmental sustainability, and long-term civilizational impact it adds. Thus, this vision moves beyond the platform and economic model toward an integrated outlook for the future relationship between humanity and technology.',
    summaryTitle: 'Summary of the Civilizational & Thought Paper',
    summaryBody: 'Technology is a means to serve humanity, protect dignity, and care for our planet by transforming digital attention into sustainable civilizational impact.',
  },
  fa: {
    lang: 'fa',
    dir: 'rtl',
    title: 'بُعد تمدنی نظریه اقتصاد توجه متقابل',
    subtitle: 'فناوری چگونه می‌تواند نقش انسانی خود را بازیابد؟',
    authorLine: 'نویسنده: فایز الجبالی',
    titleSectionLabel: 'عنوان مقاله و نویسنده',
    introSectionLabel: 'مقدمه: نقش فناوری و انسانیت آن',
    noticeBadge: 'ترجمه رسمی فارسی',
    introParagraphs: [
      'فناوری هرگز هدف نبوده، بلکه ابزاری بوده است که انسان برای بهبود زندگی، گسترش توانایی‌ها و نزدیک‌تر کردن فاصله‌ها آفرید. اما با شتاب انقلاب دیجیتال، تمرکز بر سرعت ارتباط افتاد و توجه به کیفیت روابط انسانی کاهش یافت.',
      'نظریه اقتصاد توجه متقابل از چشم‌اندازی تمدنی آغاز می‌شود که باور دارد مرحله پیش رو تنها به فناوری پیشرفته‌تر نیاز ندارد، بلکه به فناوری انسانی‌تر نیازمند است.',
    ],
    sections: [
      {
        id: 'sec-1', number: '1', accent: 'emerald',
        heading: 'نخست: بازگرداندن انسان به مرکز فناوری',
        paragraphs: [
          'هر پیشرفت فنی زمانی ارزش خود را از دست می‌دهد که انسان صرفاً به عددی در پایگاه داده یا هدفی برای الگوریتم‌ها تبدیل شود.',
          'موفقیت هر نوآوری باید به توانایی آن در بهبود زندگی، تقویت کرامت و گسترش فرصت‌ها پیوند بخورد، نه صرفاً افزایش مصرف.',
        ],
      },
      {
        id: 'sec-2', number: '2', accent: 'amber',
        heading: 'دوم: تبدیل ارتباط به رابطه انسانی',
        paragraphs: [
          'فناوری میلیاردها انسان را در یک شبکه به هم متصل کرد، اما همیشه حس واقعی مسئولیت متقابل نساخت.',
          'این نظریه گذار از اتصال دیجیتال به روابط انسانی سودمند را پیشنهاد می‌کند تا تعامل دیجیتال دارای اثر اجتماعی و انسانی باشد.',
        ],
      },
      {
        id: 'sec-3', number: '3', accent: 'teal',
        heading: 'سوم: تبدیل توجه به مسئولیت',
        paragraphs: [
          'در فضای دیجیتال، توجه به منبعی اقتصادی و بسیار ارزشمند تبدیل شده است.',
          'انسان تنها انتخاب نمی‌کند چه ببیند، بلکه برمی‌گزیند اثر حضورش را به چه کسی هدیه دهد و در ترسیم مسیر ارزش سهیم شود.',
        ],
      },
      {
        id: 'sec-4', number: '4', accent: 'indigo',
        heading: 'چهارم: ساخت فرهنگ مشارکت روزمره',
        paragraphs: [
          'تمدن‌ها با اندیشه تنها ساخته نمی‌شوند، بلکه با رفتاری که به عادت تبدیل شود شکل می‌گیرند.',
          'وقتی یاری رساندن به دیگران بخشی از استفاده روزمره از فناوری شود، همبستگی از واکنش مقطعی به فرهنگی پایدار تبدیل می‌گردد.',
        ],
      },
      {
        id: 'sec-5', number: '5', accent: 'cyan',
        heading: 'پنجم: فناوری به‌عنوان پل میان جوامع',
        paragraphs: [
          'فناوری مرزهای جغرافیایی و فرهنگی را درمی‌نوردد، اما زمانی ارزشمندتر است که پل تفاهم و همکاری بسازد.',
          'پلتفرم‌های دیجیتال می‌توانند فضای همگرایی انسان‌ها پیرامون کار، تولید و تکافل باشند.',
        ],
      },
      {
        id: 'sec-6', number: '6', accent: 'purple',
        heading: 'ششم: از رقابت تا هم‌افزایی',
        paragraphs: [
          'فضای دیجیتال اغلب بر رقابت برای توجه تکیه دارد، حال آنکه این دیدگاه توجه را ابزار هم‌افزایی می‌داند.',
          'موفقیت یک فرد به معنای شکست دیگری نیست، بلکه می‌تواند بخشی از منظومه‌ای باشد که فرصت‌ها را برای کل جامعه گسترش می‌دهد.',
        ],
      },
      {
        id: 'sec-7', number: '7', accent: 'rose',
        heading: 'هفتم: انسان و سیاره... مسئولیت مشترک',
        paragraphs: [
          'مسئولیت تمدنی تنها به انسان محدود نمی‌شود، بلکه محیط زیست و زمین را نیز در بر می‌گیرد.',
          'توجه هدایت‌شده می‌تواند از ابتکارات زیست‌محیطی، پایداری و آگاهی برای حفظ خانه مشترک بشریت حمایت کند.',
        ],
      },
      {
        id: 'sec-8', number: '8', accent: 'sky', highlightLast: true,
        heading: 'هشتم: تمدنی که اثرگذاری هدایتش می‌کند',
        paragraphs: [
          'تمدن‌ها با اثری که بر زندگی انسان می‌گذارند سنجیده می‌شوند.',
          'این نظریه می‌خواهد اثر انسانی معیار موفقیت فناوری باشد و پیشرفت دیجیتال کرامت و پیوندهای انسانی را تقویت کند.',
          'تمدن دیجیتال آینده نه تنها به ارتباط بیشتر، بلکه به معنای عمیق‌تر نیاز دارد تا فناوری ابزاری برای نیکی و ساخت فرصت شود.',
        ],
      },
    ],
    covenantTitle: 'میثاق تمدنی نظریه اقتصاد توجه متقابل',
    covenantBody:
      'سندی که غایت تمدنی نظریه را تعیین می‌کند: معیار موفقیت فناوری تنها رشد اقتصادی نیست، بلکه کرامت انسانی، همکاری اجتماعی، پایداری محیط زیست و اثر تمدنی بلندمدت است. بدین‌سان این دیدگاه از مرز پلتفرم و مدل اقتصادی فراتر رفته و تصوری جامع از آینده رابطه انسان و فناوری ارائه می‌دهد.',
    summaryTitle: 'خلاصه مقاله فکری و تمدنی',
    summaryBody: 'فناوری وسیله‌ای برای خدمت به انسان، حفظ کرامت و پاسداری از سیاره از طریق تبدیل توجه دیجیتال به اثر تمدنی پایدار است.',
  },
  ur: {
    lang: 'ur',
    dir: 'rtl',
    title: 'باہمی توجہ کی معیشت کے نظریے کا تہذیبی پہلو',
    subtitle: 'ٹیکنالوجی اپنا انسانی کردار کیسے بحال کر سکتی ہے؟',
    authorLine: 'تحریر: فایز الجبالی',
    titleSectionLabel: 'مقالے کا عنوان اور مصنف',
    introSectionLabel: 'مقدمہ: ٹیکنالوجی اور انسانیت',
    noticeBadge: 'مستند اردو ترجمہ',
    introParagraphs: [
      'ٹیکنالوجی کبھی خود مقصد نہیں تھی بلکہ زندگی کو بہتر بنانے اور فاصلے کم کرنے کا ایک ذریعہ تھی۔ مگر ڈیجیٹل تیز رفتاری میں توجہ انسانی تعلق کے معیار کے بجائے محض رابطے کی رفتار پر مرکوز ہو گئی۔',
      'باہمی توجہ کی معیشت کا نظریہ اس تہذیبی وژن سے شروع ہوتا ہے کہ اگلے دور کو صرف زیادہ جدید ہی نہیں بلکہ زیادہ انسانی ٹیکنالوجی کی ضرورت ہے۔',
    ],
    sections: [
      {
        id: 'sec-1', number: '1', accent: 'emerald',
        heading: 'اول: انسان کو ٹیکنالوجی کے مرکز میں لانا',
        paragraphs: [
          'ہر تکنیکی ترقی اپنی قدر کھو دیتی ہے اگر انسان صرف ڈیٹا بیس کا ایک نمبر یا الگورتھم کا ہدف بن جائے۔',
          'کسی بھی جدت کی کامیابی انسانی زندگی، وقار اور مواقع کو بہتر بنانے سے جڑی ہونی چاہیے، محض صارفیت سے نہیں۔',
        ],
      },
      {
        id: 'sec-2', number: '2', accent: 'amber',
        heading: 'دوم: رابطے کو انسانی تعلق میں بدلنا',
        paragraphs: [
          'ٹیکنالوجی نے اربوں افراد کو جوڑا مگر ہمیشہ باہمی ذمہ داری کا حقیقی احساس نہیں جگایا۔',
          'ڈیجیٹل تعامل کو محض معلومات کے تبادلے سے آگے بڑھ کر سماجی اور انسانی اثر کا حامل بننا چاہیے۔',
        ],
      },
      {
        id: 'sec-3', number: '3', accent: 'teal',
        heading: 'سوم: توجہ کو ذمہ داری میں بدلنا',
        paragraphs: [
          'ڈیجیٹل ماحول میں توجہ ایک قیمتی معاشی وسعت بن چکی ہے۔',
          'انسان صرف یہ منتخب نہیں کرتا کہ وہ کیا دیکھے بلکہ یہ بھی طے کرتا ہے کہ اپنی موجودگی کا اثر کسے عطا کرے۔',
        ],
      },
      {
        id: 'sec-4', number: '4', accent: 'indigo',
        heading: 'چہارم: روزمرہ شرکت کی ثقافت بنانا',
        paragraphs: [
          'تہذیبیں صرف خیالات سے نہیں بلکہ عادت بن جانے والے عمل سے تعمیر ہوتی ہیں۔',
          'جب دوسروں کی مدد ٹیکنالوجی کے روزمرہ استعمال کا حصہ بن جائے تو تعاون مستقل ثقافت بن جاتا ہے۔',
        ],
      },
      {
        id: 'sec-5', number: '5', accent: 'cyan',
        heading: 'پنجم: ٹیکنالوجی بطور معاشروں کا پل',
        paragraphs: [
          'ٹیکنالوجی سرحدوں کو عبور کر سکتی ہے، مگر اس کی اصل قدر مفاہمت اور تعاون کے پل بنانے میں ہے۔',
          'ڈیجیٹل پلیٹ فارمز محنت، پیداوار اور یکجہتی کے مشترکہ مرکز بن سکتے ہیں۔',
        ],
      },
      {
        id: 'sec-6', number: '6', accent: 'purple',
        heading: 'ششم: مسابقت سے تکمیل تک',
        paragraphs: [
          'ڈیجیٹل دنیا توجہ پر مسابقت پیدا کرتی ہے، جبکہ یہ وژن توجہ کو تکمیل و تعاون کا ذریعہ بناتا ہے۔',
          'ایک فرد کی کامیابی دوسرے کی ناکامی نہیں بلکہ پورے معاشرے کے لیے نئے مواقع کا سبب بن سکتی ہے۔',
        ],
      },
      {
        id: 'sec-7', number: '7', accent: 'rose',
        heading: 'ہفتم: انسان اور کرۂ ارض... مشترکہ ذمہ داری',
        paragraphs: [
          'تہذیبی ذمہ داری صرف انسان تک محدود نہیں بلکہ پورے ماحول تک پھیلی ہوئی ہے۔',
          'ہدایت یافتہ توجہ ماحولیاتی تحفظ اور پائیداری کی مہموں کو بھی مضبوط بنا سکتی ہے۔',
        ],
      },
      {
        id: 'sec-8', number: '8', accent: 'sky', highlightLast: true,
        heading: 'ہشتم: اثر کی قیادت میں تہذیب',
        paragraphs: [
          'تہذیبیں انسانی زندگی پر چھوڑے گئے اپنے اثر سے ناپی جاتی ہیں۔',
          'یہ نظریہ چاہتا ہے کہ انسانی اثر ٹیکنالوجی کی کامیابی کا پیمانہ بنے اور وقار و مواقع کو فروغ دے۔',
          'آنے والی ڈیجیٹل تہذیب کو صرف زیادہ رابطے کی نہیں بلکہ زیادہ معنویت کی ضرورت ہے تاکہ ٹیکنالوجی خیر و فلاح کا ذریعہ بنے۔',
        ],
      },
    ],
    covenantTitle: 'باہمی توجہ کی معیشت کے نظریے کا تہذیبی میثاق',
    covenantBody:
      'ایسی دستاویز جو نظریے کے تہذیبی مقصد کو متعین کرتی ہے: ٹیکنالوجی کی کامیابی صرف معاشی ترقی سے نہیں بلکہ انسانی وقار، سماجی تعاون، ماحولیاتی پائیداری اور طویل المدت تہذیبی اثر سے ناپی جائے۔ یوں یہ وژن پلیٹ فارم اور معاشی ماڈل سے آگے بڑھ کر انسان اور ٹیکنالوجی کے مستقبل کا جامع تصور پیش کرتا ہے۔',
    summaryTitle: 'فکری و تہذیبی مقالے کا خلاصہ',
    summaryBody: 'ٹیکنالوجی ڈیجیٹل توجہ کو پائیدار تہذیبی اثر میں بدل کر انسان کی خدمت، وقار کے تحفظ اور زمین کی آبادی کا ذریعہ ہے۔',
  },
  fr: {
    lang: 'fr',
    dir: 'ltr',
    title: 'La dimension civilisationnelle de la théorie de l’économie de l’attention réciproque',
    subtitle: 'Comment la technologie peut-elle retrouver son rôle humain ?',
    authorLine: 'Par : Fayez Al-Jebali',
    titleSectionLabel: 'Titre et auteur',
    introSectionLabel: 'Introduction : Technologie et humanité',
    noticeBadge: 'Traduction française certifiée',
    introParagraphs: [
      'La technologie n’a jamais été une fin en soi, mais un outil inventé pour améliorer la vie, élargir les capacités et rapprocher les distances. Avec l’accélération numérique, l’accent s’est déplacé vers la vitesse de connexion au détriment de la qualité des relations humaines.',
      'La théorie de l’économie de l’attention réciproque part d’une vision civilisationnelle : la prochaine étape n’a pas seulement besoin d’une technologie plus avancée, mais d’une technologie plus humaine.',
    ],
    sections: [
      {
        id: 'sec-1', number: '1', accent: 'emerald',
        heading: 'Premièrement : Replacer l’humain au centre de la technologie',
        paragraphs: [
          'Tout progrès technique perd sa valeur si l’être humain devient un simple numéro dans une base de données ou une cible d’algorithmes.',
          'Le succès d’une innovation doit se mesurer à sa capacité à améliorer les vies, renforcer la dignité et élargir les opportunités, non à la seule consommation.',
        ],
      },
      {
        id: 'sec-2', number: '2', accent: 'amber',
        heading: 'Deuxièmement : Transformer la connexion en relation humaine',
        paragraphs: [
          'La technologie a relié des milliards d’individus, sans toujours bâtir un véritable sentiment de responsabilité mutuelle.',
          'Elle propose de dépasser le simple échange d’informations pour faire de l’interaction numérique une pratique porteuse d’impact social et humain.',
        ],
      },
      {
        id: 'sec-3', number: '3', accent: 'teal',
        heading: 'Troisièmement : Transformer l’attention en responsabilité',
        paragraphs: [
          'Dans l’espace numérique, l’attention est devenue une ressource économique précieuse.',
          'Chacun ne choisit pas seulement ce qu’il regarde, mais aussi à qui il offre l’impact de sa présence.',
        ],
      },
      {
        id: 'sec-4', number: '4', accent: 'indigo',
        heading: 'Quatrièmement : Bâtir une culture de participation quotidienne',
        paragraphs: [
          'Les civilisations ne se bâtissent pas seulement sur des idées, mais sur des comportements devenus habitudes.',
          'Lorsque soutenir autrui devient un geste quotidien, la solidarité passe d’une réponse de crise à une culture durable.',
        ],
      },
      {
        id: 'sec-5', number: '5', accent: 'cyan',
        heading: 'Cinquièmement : La technologie comme pont entre les sociétés',
        paragraphs: [
          'La technologie franchit les frontières géographiques et culturelles, mais brille davantage lorsqu’elle tisse la compréhension et la coopération.',
          'Les plateformes numériques peuvent réunir les humains autour du travail, de la production et de la solidarité.',
        ],
      },
      {
        id: 'sec-6', number: '6', accent: 'purple',
        heading: 'Sixièmement : De la compétition à l’intégration',
        paragraphs: [
          'L’espace numérique pousse souvent à la rivalité pour l’attention ; cette vision en fait un levier de complémentarité.',
          'La réussite d’une personne n’est pas la défaite d’une autre, mais un moteur d’opportunités pour toute la communauté.',
        ],
      },
      {
        id: 'sec-7', number: '7', accent: 'rose',
        heading: 'Septièmement : L’humain et la planète... responsabilité partagée',
        paragraphs: [
          'La responsabilité civilisationnelle englobe aussi l’environnement qui nous abrite tous.',
          'L’attention orientée peut soutenir la protection de la nature, la durabilité et la préservation de notre maison commune.',
        ],
      },
      {
        id: 'sec-8', number: '8', accent: 'sky', highlightLast: true,
        heading: 'Huitièmement : Une civilisation guidée par l’impact',
        paragraphs: [
          'Les civilisations se mesurent à l’empreinte qu’elles laissent sur la vie humaine.',
          'Cette théorie aspire à faire de l’impact humain le critère de réussite technologique.',
          'La civilisation numérique de demain exige plus de sens afin que la technologie cesse de consommer notre attention et nous permette de bâtir le bien.',
        ],
      },
    ],
    covenantTitle: 'Le Pacte civilisationnel de l’économie de l’attention réciproque',
    covenantBody:
      'Un document définissant la finalité civilisationnelle de la théorie : mesurer le succès technologique non seulement par la croissance économique, mais aussi par la dignité humaine, la coopération sociale, la durabilité environnementale et l’impact durable. Cette vision dépasse ainsi la plateforme et le modèle économique pour proposer une conception intégrée du futur lien entre l’humain et la technologie.',
    summaryTitle: 'Synthèse de la réflexion civilisationnelle',
    summaryBody: 'La technologie est au service de l’humain, de sa dignité et de sa planète en transformant l’attention numérique en impact durable.',
  },
};
