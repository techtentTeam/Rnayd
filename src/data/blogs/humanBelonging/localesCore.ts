import type { HumanBelongingBlogContent } from './types';

export const HUMAN_BELONGING_CORE: Record<'ar' | 'en' | 'fa' | 'ur' | 'fr', HumanBelongingBlogContent> = {
  ar: {
    lang: 'ar',
    dir: 'rtl',
    title: 'اقتصاد الانتباه... والانتماء الإنساني',
    subtitle: 'عندما يتحول الخير من شعور إلى ممارسة',
    authorLine: 'بقلم: فايز الجبالي',
    titleSectionLabel: 'عنوان المقال والمؤلف',
    noticeBadge: 'النص المرجعي الأصلي باللغة العربية',
    sections: [
      {
        id: 'hb-sec-1', number: '1', accent: 'emerald', highlightLast: true, highlightVariant: 'soft',
        heading: 'أولًا: الوجدان... الثروة الإنسانية المشتركة',
        paragraphs: [
          'قد يختلف البشر في أوطانهم، وثقافاتهم، ولغاتهم، ومعتقداتهم، لكنهم يشتركون في امتلاك وجدان إنساني يجعلهم يتأثرون بالألم، ويفرحون بالخير، ويشعرون بالرغبة في أن يكون لهم أثر إيجابي في حياة غيرهم.',
          'وهذا الوجدان ليس فكرة فلسفية مجردة، بل قوة داخلية تدفع الإنسان إلى الرحمة، والعدل، والإنصاف، والتعاون، والإحساس بالمسؤولية. وقد تختلف مصادر هذه القيم بين الناس، لكن أثرها يبقى قادرًا على جمعهم حول غاية إنسانية واحدة: أن تصبح الحياة أفضل للجميع.',
          'ومن هذا الوجدان تنطلق نظرية اقتصاد الانتباه التبادلي، لا لتدعو إلى منظومة فكرية جديدة، بل لتمنح هذا الشعور الإنساني وسيلة عملية يتحول بها إلى أثر ملموس.',
        ],
      },
      {
        id: 'hb-sec-2', number: '2', accent: 'amber',
        heading: 'ثانيًا: الخير... سلوك قبل أن يكون عطاء',
        paragraphs: [
          'اعتاد الناس أن يربطوا فعل الخير بالمال، مع أن الخير أوسع من ذلك بكثير.',
          'فالخير يبدأ من الإرادة، ويتجسد في السلوك، ويُقاس بالأثر الذي يتركه الإنسان في حياة غيره.',
          'وقد تكون لحظات من الانتباه، أو مشاركة بسيطة، سببًا في فتح باب فرصة لإنسان آخر. وهنا يصبح الخير ممارسة يومية متاحة للجميع، لا امتيازًا يقتصر على من يملكون القدرة المالية.',
        ],
      },
      {
        id: 'hb-sec-3', number: '3', accent: 'teal', highlightLast: true,
        heading: 'ثالثًا: العدالة تبدأ بإتاحة الفرصة',
        paragraphs: [
          'ليست العدالة أن يتساوى الناس في كل شيء، بل أن يمتلك كل إنسان فرصة عادلة ليُرى، ويُسمع، ويُقدَّر إنتاجه.',
          'ولهذا لا تدعو النظرية إلى توزيع الإحسان، بل إلى توسيع دائرة الفرص، بحيث يستطيع الإنسان أن يوجه أثره نحو من يحتاج إلى فرصة حقيقية للإنتاج والعمل.',
          'إنها دعوة إلى تمكين الإنسان، لا إلى تكريس اعتماده على الآخرين.',
        ],
      },
      {
        id: 'hb-sec-4', number: '4', accent: 'indigo',
        heading: 'رابعًا: من التعاطف إلى المشاركة',
        paragraphs: [
          'التعاطف قيمة نبيلة، لكنه يظل شعورًا إذا لم يتحول إلى فعل.',
          'وتقترح النظرية أن يصبح الانتباه جسرًا بين الشعور والممارسة، فينتقل الإنسان من مجرد التأثر بمعاناة الآخرين إلى المشاركة الفعلية في منحهم فرصة للاستمرار والإنتاج.',
          'وبذلك يصبح الوجدان الإنساني قوة فاعلة، لا مجرد استجابة عاطفية عابرة.',
        ],
      },
      {
        id: 'hb-sec-5', number: '5', accent: 'cyan',
        heading: 'خامسًا: بناء ثقافة إنسانية جديدة',
        paragraphs: [
          'عندما يمارس ملايين البشر هذا السلوك بصورة يومية، لا يتغير الأفراد وحدهم، بل تتغير الثقافة نفسها.',
          'تنشأ ثقافة ترى أن قيمة الإنسان لا تقاس بما يملك، بل بما يضيفه إلى حياة الآخرين، وأن المسؤولية الإنسانية ليست استثناءً، بل جزءًا طبيعيًا من الحياة اليومية.',
          'وهكذا يتحول التكافل من مبادرات موسمية إلى ثقافة مجتمعية مستمرة.',
        ],
      },
      {
        id: 'hb-sec-6', number: '6', accent: 'purple',
        heading: 'سادسًا: الإنسان والكوكب... مسؤولية واحدة',
        paragraphs: [
          'الوجدان الإنساني لا يتوقف عند حدود العلاقة بين البشر، بل يمتد إلى البيئة التي تحتضنهم جميعًا.',
          'فحماية الطبيعة، والمحافظة على الموارد، ودعم المبادرات البيئية، ليست قضايا منفصلة عن الإنسان، بل امتداد طبيعي للشعور بالمسؤولية تجاه الحياة نفسها.',
          'فكل أثر إيجابي يتركه الإنسان في مجتمعه أو في بيئته هو استثمار في مستقبل البشرية.',
        ],
      },
      {
        id: 'hb-sec-7', number: '7', accent: 'rose',
        heading: 'سابعًا: التقنية في خدمة الوجدان',
        paragraphs: [
          'لقد منحت التقنية الإنسان قدرة غير مسبوقة على الوصول إلى الآخرين، لكنها لم تمنحه دائمًا الوسائل التي تجعل هذا الوصول يحمل أثرًا إنسانيًا.',
          'وتأتي نظرية اقتصاد الانتباه التبادلي لتقترح استخدام التقنية بطريقة مختلفة؛ بحيث تصبح المنصات الرقمية أدوات لربط الوجدان بالفعل، وتحويل الحضور الرقمي إلى وسيلة تمنح الفرص، وتعزز الكرامة، وتوسع دوائر الخير.',
          'فلا يعود الإنسان مجرد مستهلك للمحتوى، بل يصبح مشاركًا في صناعة أثره.',
        ],
      },
      {
        id: 'hb-sec-8', number: '8', accent: 'sky', highlightLast: true, highlightVariant: 'covenant',
        heading: 'ثامنًا: غاية النظرية',
        paragraphs: [
          'لا تهدف نظرية اقتصاد الانتباه التبادلي إلى بناء نموذج اقتصادي جديد فحسب، بل إلى إعادة الاعتبار للوجدان الإنساني بوصفه قوة قادرة على توجيه التقنية والاقتصاد نحو خدمة الإنسان.',
          'إنها تدعو إلى عالم يصبح فيه الخير ممارسة يومية، ويصبح الانتباه موردًا يحمل قيمة اقتصادية واجتماعية وأخلاقية في آن واحد.',
          'وعندما يدرك الإنسان أن حضوره الرقمي يمكن أن يفتح باب فرصة، أو يحفظ كرامة، أو يدعم مبادرة إنسانية، أو يساند مشروعًا يحمي البيئة، فإن التقنية تستعيد رسالتها الأصلية: أن تقرب الإنسان من الإنسان، وأن تجعل أثره يمتد إلى المجتمع والكوكب.',
          'وهنا لا تصبح نظرية اقتصاد الانتباه التبادلي مجرد إطار اقتصادي، بل رؤية حضارية تؤمن بأن أعظم الثروات التي يمتلكها الإنسان ليست ما في يده، بل ما في وجدانه؛ وأن ازدهار المجتمعات يبدأ عندما يجد هذا الوجدان طريقه إلى الفعل، ويتحول من إحساس داخلي إلى أثر يغيّر حياة الآخرين.',
        ],
      },
    ],
  },
  en: {
    lang: 'en',
    dir: 'ltr',
    title: 'Attention Economy... & Human Belonging',
    subtitle: 'When Goodness Transforms from Feeling into Practice',
    authorLine: 'By: Fayez Al-Jebali',
    titleSectionLabel: 'Title & Author',
    noticeBadge: 'Certified English Translation',
    sections: [
      {
        id: 'hb-sec-1', number: '1', accent: 'emerald', highlightLast: true, highlightVariant: 'soft',
        heading: 'First: Conscience... Our Shared Human Wealth',
        paragraphs: [
          'Human beings may differ in homelands, cultures, languages, and beliefs, yet they share a human conscience that makes them moved by pain, glad for goodness, and eager to leave a positive mark on others’ lives.',
          'This conscience is not an abstract philosophical idea, but an inner force driving compassion, justice, fairness, cooperation, and a sense of responsibility. Though the sources of these values may differ among people, their impact can unite everyone around one human goal: making life better for all.',
          'From this conscience emerges the Reciprocal Attention Economy theory—not to proclaim a new ideology, but to give this human feeling a practical means of turning into tangible impact.',
        ],
      },
      {
        id: 'hb-sec-2', number: '2', accent: 'amber',
        heading: 'Second: Goodness... Behavior Before It Is Giving',
        paragraphs: [
          'People have grown accustomed to linking goodness with money, even though goodness is far broader than that.',
          'Goodness begins with will, takes shape in behavior, and is measured by the impact one leaves on another person’s life.',
          'A few moments of attention or a simple share may open a door of opportunity for someone else. Here, goodness becomes a daily practice open to everyone—not a privilege restricted to those with financial means.',
        ],
      },
      {
        id: 'hb-sec-3', number: '3', accent: 'teal', highlightLast: true,
        heading: 'Third: Justice Begins with Opportunity',
        paragraphs: [
          'Justice does not mean everyone is equal in everything; it means every human being has a fair chance to be seen, heard, and have their work valued.',
          'Therefore, the theory does not call for distributing charity, but for widening the circle of opportunity so people can direct their impact toward those who need a real chance to work and produce.',
          'It is a call to empower human beings, not to deepen their dependence on others.',
        ],
      },
      {
        id: 'hb-sec-4', number: '4', accent: 'indigo',
        heading: 'Fourth: From Empathy to Participation',
        paragraphs: [
          'Empathy is a noble value, yet it remains merely a feeling if it does not turn into action.',
          'The theory proposes making attention a bridge between feeling and practice, moving a person from simply being moved by others’ suffering to actively helping grant them a chance to continue and produce.',
          'Thus, human conscience becomes an active force rather than a fleeting emotional reaction.',
        ],
      },
      {
        id: 'hb-sec-5', number: '5', accent: 'cyan',
        heading: 'Fifth: Building a New Human Culture',
        paragraphs: [
          'When millions of people practice this behavior every day, it is not only individuals who change—the culture itself transforms.',
          'A culture emerges that measures human worth not by what one owns, but by what one adds to others’ lives, treating human responsibility not as an exception but as a natural part of daily life.',
          'In this way, solidarity shifts from seasonal initiatives into a continuous societal culture.',
        ],
      },
      {
        id: 'hb-sec-6', number: '6', accent: 'purple',
        heading: 'Sixth: Humanity and the Planet... One Responsibility',
        paragraphs: [
          'Human conscience does not stop at relations between people; it extends to the environment that shelters them all.',
          'Protecting nature, conserving resources, and supporting environmental initiatives are not separate from humanity, but a natural extension of responsibility toward life itself.',
          'Every positive mark a person leaves in their community or environment is an investment in humanity’s future.',
        ],
      },
      {
        id: 'hb-sec-7', number: '7', accent: 'rose',
        heading: 'Seventh: Technology in the Service of Conscience',
        paragraphs: [
          'Technology has given humanity an unprecedented ability to reach others, yet it has not always provided the means to make that reach carry human impact.',
          'The Reciprocal Attention Economy theory proposes using technology differently—so digital platforms become tools connecting conscience to action, turning digital presence into a way to grant opportunities, uphold dignity, and widen circles of goodness.',
          'A person is no longer merely a consumer of content, but a participant in creating its impact.',
        ],
      },
      {
        id: 'hb-sec-8', number: '8', accent: 'sky', highlightLast: true, highlightVariant: 'covenant',
        heading: 'Eighth: The Purpose of the Theory',
        paragraphs: [
          'The Reciprocal Attention Economy theory does not aim merely to build a new economic model, but to restore human conscience as a force capable of guiding technology and economics toward serving humanity.',
          'It calls for a world where goodness is a daily practice and attention is a resource carrying economic, social, and ethical value all at once.',
          'When a person realizes that their digital presence can open a door of opportunity, preserve dignity, support a humanitarian initiative, or back a project protecting the environment, technology reclaims its original mission: bringing humans closer together and extending their impact to society and the planet.',
          'Here, the Reciprocal Attention Economy becomes not just an economic framework, but a civilizational vision believing that humanity’s greatest wealth is not what rests in one’s hand, but what lives in one’s conscience—and that societies flourish when that conscience finds its way into action and transforms from inner feeling into impact that changes lives.',
        ],
      },
    ],
  },
  fa: {
    lang: 'fa',
    dir: 'rtl',
    title: 'اقتصاد توجه... و پیوند انسانی',
    subtitle: 'وقتی نیکی از احساس به عمل تبدیل می‌شود',
    authorLine: 'نویسنده: فایز الجبالی',
    titleSectionLabel: 'عنوان مقاله و نویسنده',
    noticeBadge: 'ترجمه رسمی فارسی',
    sections: [
      {
        id: 'hb-sec-1', number: '1', accent: 'emerald', highlightLast: true, highlightVariant: 'soft',
        heading: 'نخست: وجدان... سرمایه مشترک انسانی',
        paragraphs: [
          'انسان‌ها ممکن است در وطن، فرهنگ، زبان و باورهای خود متفاوت باشند، اما در داشتن وجدان انسانی مشترکند؛ وجدانی که آن‌ها را از رنج دیگران متأثر می‌کند، از نیکی شاد می‌سازد و اشتیاق اثرگذاری مثبت بر زندگی دیگران را در آن‌ها زنده نگه می‌دارد.',
          'این وجدان یک ایده انتزاعی فلسفی نیست، بلکه نیرویی درونی است که انسان را به سوی مهربانی، عدالت، انصاف، همکاری و احساس مسئولیت سوق می‌دهد و می‌تواند همه را گرد یک هدف مشترک انسانی جمع کند: بهتر کردن زندگی برای همگان.',
          'نظریه اقتصاد توجه متقابل از همین وجدان سرچشمه می‌گیرد؛ نه برای ارائه یک ایدئولوژی تازه، بلکه برای دادن ابزاری عملی تا این احساس انسانی به اثری ملموس تبدیل شود.',
        ],
      },
      {
        id: 'hb-sec-2', number: '2', accent: 'amber',
        heading: 'دوم: نیکی... رفتاری پیش از بخشش مالی',
        paragraphs: [
          'مردم عادت کرده‌اند کار خیر را به پول پیوند دهند، حال آنکه نیکی بسیار فراتر از آن است.',
          'نیکی از اراده آغاز می‌شود، در رفتار تجلی می‌یابد و با اثری که انسان در زندگی دیگران می‌گذارد سنجیده می‌شود.',
          'لحظاتی از توجه یا یک همرسانی ساده می‌تواند درِ فرصتی را به روی انسانی دیگر بگشاید؛ آنگاه نیکی به کنشی روزمره برای همه تبدیل می‌شود، نه امتیازی ویژه ثروتمندان.',
        ],
      },
      {
        id: 'hb-sec-3', number: '3', accent: 'teal', highlightLast: true,
        heading: 'سوم: عدالت با فراهم کردن فرصت آغاز می‌شود',
        paragraphs: [
          'عدالت آن نیست که همه در همه‌چیز برابر باشند، بلکه آن است که هر انسانی فرصتی منصفانه برای دیده شدن، شنیده شدن و ارج نهادن به تولیدش داشته باشد.',
          'از همین رو این نظریه به توزیع کمک خیریه فرا نمی‌خواند، بلکه دایره فرصت‌ها را گسترش می‌دهد تا انسان بتواند اثر خود را به سوی نیازمندان فرصت واقعی کار و تولید هدایت کند.',
          'این فراخوانی برای توانمندسازی انسان است، نه تداوم وابستگی او به دیگران.',
        ],
      },
      {
        id: 'hb-sec-4', number: '4', accent: 'indigo',
        heading: 'چهارم: از همدلی تا مشارکت',
        paragraphs: [
          'همدلی ارزشی والا است، اما اگر به عمل تبدیل نشود در حد احساس باقی می‌ماند.',
          'این نظریه پیشنهاد می‌کند توجه پلی میان احساس و عمل شود تا انسان از تأثر صِرف به مشارکت واقعی در ایجاد فرصت تداوم و تولید برای دیگران گام بردارد.',
          'بدین‌گونه وجدان انسانی به نیرویی فعال تبدیل می‌شود، نه واکنشی گذرا و عاطفی.',
        ],
      },
      {
        id: 'hb-sec-5', number: '5', accent: 'cyan',
        heading: 'پنجم: ساخت فرهنگ تازه انسانی',
        paragraphs: [
          'وقتی میلیون‌ها انسان هر روز این رفتار را انجام دهند، تنها افراد تغییر نمی‌کنند، بلکه خود فرهنگ دگرگون می‌شود.',
          'فرهنگی شکل می‌گیرد که ارزش انسان را نه با دارایی او، بلکه با آنچه به زندگی دیگران می‌افزاید می‌سنجد و مسئولیت انسانی را بخشی طبیعی از زندگی روزمره می‌داند.',
          'این‌گونه همبستگی از حرکت‌های فصلی به فرهنگی پایدار در جامعه تبدیل می‌شود.',
        ],
      },
      {
        id: 'hb-sec-6', number: '6', accent: 'purple',
        heading: 'ششم: انسان و سیاره... یک مسئولیت واحد',
        paragraphs: [
          'وجدان انسانی در مرز روابط میان انسان‌ها متوقف نمی‌شود، بلکه به محیط زیستی که همه را در بر گرفته نیز گسترش می‌یابد.',
          'حفاظت از طبیعت، صیانت از منابع و حمایت از ابتکارات زیست‌محیطی مسائل جدا از انسان نیستند، بلکه امتداد طبیعی مسئولیت نسبت به خود زندگی‌اند.',
          'هر اثر مثبتی که انسان در جامعه یا محیط زیستش بر جای می‌گذارد سرمایه‌گذاری برای آینده بشریت است.',
        ],
      },
      {
        id: 'hb-sec-7', number: '7', accent: 'rose',
        heading: 'هفتم: فناوری در خدمت وجدان',
        paragraphs: [
          'فناوری توان بی‌سابقه‌ای برای دسترسی به دیگران بخشیده است، اما همیشه ابزار لازم برای اثرگذاری انسانی این ارتباط را فراهم نکرده است.',
          'نظریه اقتصاد توجه متقابل پیشنهاد می‌کند پلتفرم‌های دیجیتال به ابزارهایی برای پیوند دادن وجدان با عمل تبدیل شوند تا حضور دیجیتال فرصت بیافریند، کرامت را حفظ کند و دایره نیکی را گسترش دهد.',
          'آنگاه انسان دیگر فقط مصرف‌کننده محتوا نیست، بلکه در ساخت اثر آن سهیم است.',
        ],
      },
      {
        id: 'hb-sec-8', number: '8', accent: 'sky', highlightLast: true, highlightVariant: 'covenant',
        heading: 'هشتم: غایت نظریه',
        paragraphs: [
          'هدف نظریه اقتصاد توجه متقابل تنها ساخت یک الگوی اقتصادی جدید نیست، بلکه بازگرداندن جایگاه وجدان انسانی به‌عنوان نیرویی است که فناوری و اقتصاد را به سوی خدمت به انسان هدایت می‌کند.',
          'این نظریه جهانی را می‌خواند که در آن نیکی کنشی روزمره است و توجه منبعی دارای ارزش اقتصادی، اجتماعی و اخلاقی در آنِ واحد است.',
          'وقتی انسان دریابد حضور دیجیتالش می‌تواند درِ فرصتی را بگشاید، کرامتی را حفظ کند، ابتکاری انسانی را یاری دهد یا از محیط زیست حمایت کند، فناوری رسالت اصلی خود را بازمی‌یابد.',
          'اینجاست که اقتصاد توجه متقابل نه صرفاً چارچوبی اقتصادی، بلکه چشم‌اندازی تمدنی است با این باور که بزرگ‌ترین ثروت انسان آن چیزی نیست که در دست دارد، بلکه آن چیزی است که در وجدان اوست؛ و شکوفایی جوامع زمانی آغاز می‌شود که این وجدان راه خود را به سوی عمل بیابد و زندگی دیگران را دگرگون کند.',
        ],
      },
    ],
  },
  ur: {
    lang: 'ur',
    dir: 'rtl',
    title: 'توجہ کی معیشت... اور انسانی وابستگی',
    subtitle: 'جب نیکی احساس سے عمل میں بدل جائے',
    authorLine: 'تحریر: فایز الجبالی',
    titleSectionLabel: 'مقالے کا عنوان اور مصنف',
    noticeBadge: 'مستند اردو ترجمہ',
    sections: [
      {
        id: 'hb-sec-1', number: '1', accent: 'emerald', highlightLast: true, highlightVariant: 'soft',
        heading: 'اول: ضمیر... مشترکہ انسانی دولت',
        paragraphs: [
          'انسان وطن، ثقافت، زبان اور عقائد میں مختلف ہو سکتے ہیں، مگر وہ ایک انسانی ضمیر کے مالک ہیں جو انہیں دوسروں کے دکھ سے متاثر کرتا ہے اور بھلائی پر خوش کرتا ہے۔',
          'یہ ضمیر محض ایک فلسفیانہ تصور نہیں بلکہ ایک اندرونی قوت ہے جو رحم، انصاف، تعاون اور ذمہ داری کا جذبہ بیدار کرتی ہے اور سب کو ایک انسانی مقصد پر جمع کر سکتی ہے۔',
          'باہمی توجہ کی معیشت کا نظریہ اسی ضمیر سے جنم لیتا ہے تاکہ اس انسانی احساس کو ٹھوس عملی اثر میں بدلنے کا ذریعہ فراہم کرے۔',
        ],
      },
      {
        id: 'hb-sec-2', number: '2', accent: 'amber',
        heading: 'دوم: نیکی... عطیہ سے پہلے ایک رویہ',
        paragraphs: [
          'لوگ نیکی کو صرف مال سے جوڑنے کے عادی ہیں، حالانکہ نیکی اس سے کہیں زیادہ وسیع ہے۔',
          'نیکی ارادے سے شروع ہوتی ہے، رویے میں ڈھلتی ہے اور دوسروں کی زندگی پر چھوڑے گئے اثر سے ناپی جاتی ہے۔',
          'توجہ کے چند لمحات یا ایک سادہ شیئر کسی دوسرے انسان کے لیے موقع کا دروازہ کھول سکتا ہے، یوں نیکی ہر کسی کے لیے روزمرہ عمل بن جاتی ہے۔',
        ],
      },
      {
        id: 'hb-sec-3', number: '3', accent: 'teal', highlightLast: true,
        heading: 'سوم: انصاف موقع فراہم کرنے سے شروع ہوتا ہے',
        paragraphs: [
          'انصاف یہ نہیں کہ سب لوگ ہر چیز میں برابر ہوں، بلکہ یہ کہ ہر انسان کو دیکھے جانے، سنے جانے اور اپنی محنت کی قدر پانے کا منصفانہ موقع ملے۔',
          'اس لیے یہ نظریہ خیرات بانٹنے کے بجائے مواقع کے دائرے کو وسیع کرنے کی دعوت دیتا ہے تاکہ حقیقی کام اور پیداوار کا راستہ کھلے۔',
          'یہ انسان کو بااختیار بنانے کی دعوت ہے، دوسروں پر انحصار بڑھانے کی نہیں۔',
        ],
      },
      {
        id: 'hb-sec-4', number: '4', accent: 'indigo',
        heading: 'چہارم: ہمدردی سے شرکت تک',
        paragraphs: [
          'ہمدردی ایک اعلیٰ قدر ہے، مگر عمل میں تبدیل نہ ہو تو صرف ایک احساس رہ جاتی ہے۔',
          'یہ نظریہ تجویز کرتا ہے کہ توجہ احساس اور عمل کے درمیان پل بنے تاکہ انسان محض متاثر ہونے سے آگے بڑھ کر عملی شرکت کرے۔',
          'اس طرح انسانی ضمیر ایک مؤثر اور فعال قوت بن جاتا ہے۔',
        ],
      },
      {
        id: 'hb-sec-5', number: '5', accent: 'cyan',
        heading: 'پنجم: نئی انسانی ثقافت کی تعمیر',
        paragraphs: [
          'جب کروڑوں انسان روزانہ یہ رویہ اختیار کریں تو صرف افراد نہیں بلکہ پورا معاشرہ اور ثقافت بدل جاتی ہے۔',
          'ایسی ثقافت جنم لیتی ہے جہاں انسان کی قدر اس کی دولت سے نہیں بلکہ دوسروں کی زندگی میں اس کے مثبت اضافے سے ناپی جاتی ہے۔',
          'یوں باہمی تعاون موسمی مہم کے بجائے مستقل معاشرتی ثقافت بن جاتا ہے۔',
        ],
      },
      {
        id: 'hb-sec-6', number: '6', accent: 'purple',
        heading: 'ششم: انسان اور کرۂ ارض... ایک ذمہ داری',
        paragraphs: [
          'انسانی ضمیر صرف انسانوں کے درمیان تعلق تک محدود نہیں بلکہ اس ماحول تک پھیلتا ہے جو سب کو سمیٹے ہوئے ہے۔',
          'فطرت کا تحفظ، وسائل کی نگہداشت اور ماحولیاتی اقدامات زندگی کے تئیں ذمہ داری کی فطری توسیع ہیں۔',
          'معاشرے یا ماحول میں چھوڑا گیا ہر مثبت اثر انسانیت کے مستقبل میں سرمایہ کاری ہے۔',
        ],
      },
      {
        id: 'hb-sec-7', number: '7', accent: 'rose',
        heading: 'ہفتم: ٹیکنالوجی ضمیر کی خدمت میں',
        paragraphs: [
          'ٹیکنالوجی نے دوسروں تک پہنچنے کی بے مثال صلاحیت دی ہے، مگر ہمیشہ اسے انسانی اثر سے جوڑنے کے ذرائع نہیں دیے۔',
          'یہ نظریہ ڈیجیٹل پلیٹ فارمز کو احساس اور عمل جوڑنے کے اوزار بنانے کی تجویز دیتا ہے تاکہ ڈیجیٹل موجودگی مواقع پیدا کرے اور عزتِ نفس کو محفوظ رکھے۔',
          'یوں انسان محض مواد دیکھنے والا نہیں بلکہ مثبت اثر کا شریک بن جاتا ہے۔',
        ],
      },
      {
        id: 'hb-sec-8', number: '8', accent: 'sky', highlightLast: true, highlightVariant: 'covenant',
        heading: 'ہشتم: نظریے کا مقصد',
        paragraphs: [
          'اس نظریے کا مقصد صرف نیا معاشی ماڈل بنانا نہیں بلکہ انسانی ضمیر کو وہ قوت بنانا ہے جو ٹیکنالوجی اور معیشت کو انسان کی خدمت کی طرف موڑے۔',
          'یہ ایسی دنیا کی دعوت دیتا ہے جہاں نیکی روزمرہ عمل ہو اور توجہ معاشی، سماجی اور اخلاقی قدر رکھتی ہو۔',
          'جب انسان سمجھ لے کہ اس کی ڈیجیٹل موجودگی کسی کا موقع کھول سکتی ہے یا ماحول بچا سکتی ہے تو ٹیکنالوجی اپنا اصل پیغام پا لیتی ہے۔',
          'یہاں یہ نظریہ ایک تہذیبی وژن بن جاتا ہے جو مانتا ہے کہ انسان کی سب سے بڑی دولت اس کے ہاتھ میں نہیں بلکہ اس کے ضمیر میں ہے؛ اور معاشروں کی ترقی تب شروع ہوتی ہے جب یہی ضمیر عمل کا راستہ پا کر دوسروں کی زندگی بدل دے۔',
        ],
      },
    ],
  },
  fr: {
    lang: 'fr',
    dir: 'ltr',
    title: 'Économie de l’attention... & Appartenance humaine',
    subtitle: 'Lorsque la bonté passe du sentiment à la pratique',
    authorLine: 'Par : Fayez Al-Jebali',
    titleSectionLabel: 'Titre et auteur',
    noticeBadge: 'Traduction française certifiée',
    sections: [
      {
        id: 'hb-sec-1', number: '1', accent: 'emerald', highlightLast: true, highlightVariant: 'soft',
        heading: 'Premièrement : La conscience... richesse humaine partagée',
        paragraphs: [
          'Les êtres humains peuvent différer par leurs patries, leurs cultures, leurs langues et leurs croyances, mais ils partagent une conscience humaine qui les rend sensibles à la douleur, heureux du bien et désireux d’avoir un impact positif.',
          'Cette conscience n’est pas une idée abstraite, mais une force intérieure qui pousse à la compassion, à la justice, à l’équité, à la coopération et au sens des responsabilités.',
          'C’est de cette conscience que naît la théorie de l’économie de l’attention réciproque : offrir à ce sentiment un moyen concret de se transformer en impact réel.',
        ],
      },
      {
        id: 'hb-sec-2', number: '2', accent: 'amber',
        heading: 'Deuxièmement : La bonté... un comportement avant un don',
        paragraphs: [
          'On associe souvent le bien à l’argent, alors que la bonté est bien plus vaste.',
          'Elle commence par la volonté, s’incarne dans l’action et se mesure à l’impact laissé dans la vie d’autrui.',
          'Quelques instants d’attention ou un simple partage peuvent ouvrir une porte d’opportunité, faisant de la bonté une pratique quotidienne accessible à tous.',
        ],
      },
      {
        id: 'hb-sec-3', number: '3', accent: 'teal', highlightLast: true,
        heading: 'Troisièmement : La justice commence par l’opportunité',
        paragraphs: [
          'La justice ne signifie pas l’égalité absolue en tout, mais une chance équitable pour chacun d’être vu, entendu et valorisé dans sa production.',
          'C’est pourquoi la théorie n’appelle pas à la charité passive, mais à élargir le cercle des opportunités vers ceux qui ont besoin d’un véritable levier de travail.',
          'C’est un appel à l’autonomisation humaine, non à la dépendance.',
        ],
      },
      {
        id: 'hb-sec-4', number: '4', accent: 'indigo',
        heading: 'Quatrièmement : De l’empathie à la participation',
        paragraphs: [
          'L’empathie est noble, mais reste un sentiment tant qu’elle ne se traduit pas en acte.',
          'La théorie propose de faire de l’attention un pont entre l’émotion et la pratique, permettant de participer concrètement à la continuité des autres.',
          'La conscience devient ainsi une force agissante plutôt qu’une émotion passagère.',
        ],
      },
      {
        id: 'hb-sec-5', number: '5', accent: 'cyan',
        heading: 'Cinquièmement : Bâtir une nouvelle culture humaine',
        paragraphs: [
          'Lorsque des millions de personnes adoptent ce geste chaque jour, ce n’est pas seulement l’individu qui change, mais la culture entière.',
          'La valeur humaine ne se mesure plus à ce que l’on possède, mais à ce que l’on apporte à la vie des autres.',
          'La solidarité passe ainsi d’actions saisonnières à une culture sociale durable.',
        ],
      },
      {
        id: 'hb-sec-6', number: '6', accent: 'purple',
        heading: 'Sixièmement : L’humain et la planète... une responsabilité unique',
        paragraphs: [
          'La conscience humaine ne s’arrête pas aux relations entre personnes ; elle s’étend à l’environnement qui nous abrite tous.',
          'Protéger la nature et soutenir les initiatives écologiques est le prolongement naturel de la responsabilité envers la vie.',
          'Chaque impact positif dans la société ou l’environnement est un investissement dans l’avenir de l’humanité.',
        ],
      },
      {
        id: 'hb-sec-7', number: '7', accent: 'rose',
        heading: 'Septièmement : La technologie au service de la conscience',
        paragraphs: [
          'La technologie a offert une portée inédite, mais pas toujours les moyens de lui donner un véritable impact humain.',
          'Cette théorie propose de relier conscience et action via les plateformes numériques afin de créer des opportunités et préserver la dignité.',
          'L’humain cesse d’être un simple consommateur de contenu pour devenir acteur de son impact.',
        ],
      },
      {
        id: 'hb-sec-8', number: '8', accent: 'sky', highlightLast: true, highlightVariant: 'covenant',
        heading: 'Huitièmement : Finalité de la théorie',
        paragraphs: [
          'L’objectif n’est pas seulement un nouveau modèle économique, mais de remettre la conscience humaine au gouvernail de la technologie et de l’économie.',
          'Elle invite à un monde où la bonté est quotidienne et où l’attention porte une valeur économique, sociale et éthique.',
          'Lorsque la présence numérique ouvre une opportunité, protège une dignité ou soutient la planète, la technologie retrouve sa mission originelle.',
          'La plus grande richesse de l’être humain n’est pas ce qu’il détient dans sa main, mais ce qu’il porte dans sa conscience ; les sociétés s’épanouissent lorsque cette conscience devient action et transforme des vies.',
        ],
      },
    ],
  },
};
