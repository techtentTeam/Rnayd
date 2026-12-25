import type { HumanBelongingBlogContent } from './types';

export const HUMAN_BELONGING_GLOBAL: Record<'ja' | 'zh' | 'pt' | 'hi' | 'sw', HumanBelongingBlogContent> = {
  ja: {
    lang: 'ja',
    dir: 'ltr',
    title: 'アテンション・エコノミー…そして人間的帰属意識',
    subtitle: '善意が感情から実践へと変わるとき',
    authorLine: '著：ファイズ・アル・ジェバリ',
    titleSectionLabel: 'タイトルと著者',
    noticeBadge: '公式日本語翻訳',
    sections: [
      {
        id: 'hb-sec-1', number: '1', accent: 'emerald', highlightLast: true, highlightVariant: 'soft',
        heading: '第一：良心…人類に共通する財産',
        paragraphs: [
          '人間は祖国や文化、言語、信仰が異なっても、他者の痛みに心を動かされ、善を喜ぶ共通の良心を持っています。',
          'この良心は抽象的な思想ではなく、思いやり・正義・公平・協力・責任感を育む内なる力です。',
          '互恵的アテンション・エコノミー理論は、この人間的な思いを確かな影響力へ変える実践的な手段を提供します。',
        ],
      },
      {
        id: 'hb-sec-2', number: '2', accent: 'amber',
        heading: '第二：善意…贈与の前にまず行動',
        paragraphs: [
          '善行はお金と結び付けられがちですが、善意はそれ以上に広いものです。',
          '善意は意志から始まり、行動に表れ、他者の人生に残した影響で測られます。',
          '少しの注目やシンプルな共有が、誰かの機会の扉を開くこともあり、善意は誰にでもできる日常の実践になります。',
        ],
      },
      {
        id: 'hb-sec-3', number: '3', accent: 'teal', highlightLast: true,
        heading: '第三：公正さは機会を開くことから始まる',
        paragraphs: [
          '公正さとはすべてが等しいことではなく、すべての人が見られ、声を届け、努力を評価される公平な機会を持つことです。',
          'したがって本理論は施しではなく、働き生み出すための機会の輪を広げることを提唱します。',
          '依存を深めるのではなく、人をエンパワーする呼びかけです。',
        ],
      },
      {
        id: 'hb-sec-4', number: '4', accent: 'indigo',
        heading: '第四：共感から参加へ',
        paragraphs: [
          '共感は尊い価値ですが、行動にならなければ感情のままにとどまります。',
          '注意・関心を感情と実践の架け橋とし、他者の継続と生産に主体的に参加することを提案します。',
          'こうして良心は一時的な反応ではなく、力強い実践の原動力になります。',
        ],
      },
      {
        id: 'hb-sec-5', number: '5', accent: 'cyan',
        heading: '第五：新しい人間文化を築く',
        paragraphs: [
          '何百万人もの人が日々この行動を実践すれば、個人だけでなく文化そのものが変わります。',
          '人の価値は所有するものではなく、他者の人生に何を加えたかで測られるようになります。',
          'こうして連帯は季節的な取り組みから、継続的な社会文化へと育ちます。',
        ],
      },
      {
        id: 'hb-sec-6', number: '6', accent: 'purple',
        heading: '第六：人間と地球…ひとつの責任',
        paragraphs: [
          '人間の良心は人同士の関係にとどまらず、私たちすべてを包む自然環境にも及びます。',
          '自然保護や資源保全、環境活動への支援は、生命への責任の自然な延長です。',
          '地域や環境に残すあらゆる良い影響は、人類の未来への投資です。',
        ],
      },
      {
        id: 'hb-sec-7', number: '7', accent: 'rose',
        heading: '第七：良心に仕えるテクノロジー',
        paragraphs: [
          'テクノロジーは前例のない到達力をもたらしましたが、それを人間的価値に変える仕組みまでは十分ではありませんでした。',
          'デジタル・プラットフォームを良心と行動を結ぶ道具にし、機会と尊厳を広げることが本理論の提案です。',
          '人は単なる消費者ではなく、良い影響を生み出す参加者となります。',
        ],
      },
      {
        id: 'hb-sec-8', number: '8', accent: 'sky', highlightLast: true, highlightVariant: 'covenant',
        heading: '第八：理論の目的',
        paragraphs: [
          '目的は新しい経済モデルだけでなく、技術と経済を人への奉仕へ導く力として良心を取り戻すことです。',
          '善意が日常となり、注意が経済的・社会的・倫理的価値を持つ世界を目指します。',
          'デジタルの存在が機会を開き、尊厳や環境を守るとき、技術は本来の使命を取り戻します。',
          '人間の最大の財産は手の中ではなく良心の中にあります。その良心が行動となり誰かの人生を変えるとき、社会は真に繁栄します。',
        ],
      },
    ],
  },
  zh: {
    lang: 'zh',
    dir: 'ltr',
    title: '注意力经济……与人类归属感',
    subtitle: '当善意从情感转化为实践',
    authorLine: '作者：法耶兹·杰巴利',
    titleSectionLabel: '文章标题与作者',
    noticeBadge: '官方中文译本',
    sections: [
      {
        id: 'hb-sec-1', number: '1', accent: 'emerald', highlightLast: true, highlightVariant: 'soft',
        heading: '一、良知：人类共同的财富',
        paragraphs: [
          '人类或许在国家、文化、语言和信仰上各不相同，但共同拥有会为痛苦动容、为善行欣喜的人类良知。',
          '这种良知并非抽象理念，而是推动怜悯、公正、合作与责任感的内在力量。',
          '互惠注意力经济理论正源于此，为这份人文情感提供转化为切实影响的实践途径。',
        ],
      },
      {
        id: 'hb-sec-2', number: '2', accent: 'amber',
        heading: '二、善意：先于施予的行为',
        paragraphs: [
          '人们习惯把行善等同于金钱，其实善意远不止于此。',
          '善意始于意愿，体现于行为，并以对他人生活留下的影响来衡量。',
          '片刻关注或一次简单分享，都可能为他人打开机会之门，让行善成为人人可践行的日常。',
        ],
      },
      {
        id: 'hb-sec-3', number: '3', accent: 'teal', highlightLast: true,
        heading: '三、公正始于赋予机会',
        paragraphs: [
          '公正并非让所有人在一切方面相同，而是让每个人都有被看见、被倾听、劳动价值被尊重的公平机会。',
          '因此，该理论倡导扩大真实的机会圈，而非单纯分发救济。',
          '这是对人的赋能，而非固化依赖。',
        ],
      },
      {
        id: 'hb-sec-4', number: '4', accent: 'indigo',
        heading: '四、从共情走向参与',
        paragraphs: [
          '共情是崇高的价值，但若不转化为行动，便只停留在情感层面。',
          '该理论主张让注意力成为情感与实践之间的桥梁，切实帮助他人持续创造与劳动。',
          '如此，良知便成为积极有为的力量。',
        ],
      },
      {
        id: 'hb-sec-5', number: '5', accent: 'cyan',
        heading: '五、构建新的人文文化',
        paragraphs: [
          '当千百万人每天践行这种行为时，改变的不只是个人，还有整个文化。',
          '人的价值不再仅以拥有多少来衡量，而是以他为他人生活增添了什么来衡量。',
          '互助由此从季节性倡议转变为持续的社会文化。',
        ],
      },
      {
        id: 'hb-sec-6', number: '6', accent: 'purple',
        heading: '六、人类与地球：共同的责任',
        paragraphs: [
          '人类良知不止于人与人之间，更延伸至孕育我们的自然环境。',
          '保护自然、节约资源和支持环保行动，是对生命本身责任的自然延续。',
          '在社会或环境中留下的每一份积极影响，都是对人类未来的投资。',
        ],
      },
      {
        id: 'hb-sec-7', number: '7', accent: 'rose',
        heading: '七、服务于良知的技术',
        paragraphs: [
          '技术赋予人类前所未有的连接能力，却未必总是提供带来人文影响的途径。',
          '互惠注意力经济倡导让数字平台连接良知与行动，创造机会并维护尊严。',
          '人不再只是内容消费者，更成为积极影响的参与者。',
        ],
      },
      {
        id: 'hb-sec-8', number: '8', accent: 'sky', highlightLast: true, highlightVariant: 'covenant',
        heading: '八、理论的宗旨',
        paragraphs: [
          '其目标不仅是建立新的经济模式，更是让良知重新成为引导技术与经济服务人类的力量。',
          '它呼唤一个善意成为日常、注意力兼具经济、社会与伦理价值的世界。',
          '当数字存在能够打开机会、守护尊严或保护环境时，技术便找回了原本的使命。',
          '人类最大的财富不在手中，而在良知之中；当良知化作行动并改变他人生活时，社会才会真正繁荣。',
        ],
      },
    ],
  },
  pt: {
    lang: 'pt',
    dir: 'ltr',
    title: 'Economia da Atenção... e Pertencimento Humano',
    subtitle: 'Quando o bem deixa de ser sentimento e vira prática',
    authorLine: 'Por: Fayez Al-Jebali',
    titleSectionLabel: 'Título e autor',
    noticeBadge: 'Tradução oficial em português',
    sections: [
      {
        id: 'hb-sec-1', number: '1', accent: 'emerald', highlightLast: true, highlightVariant: 'soft',
        heading: 'Primeiro: A consciência... riqueza humana compartilhada',
        paragraphs: [
          'Os seres humanos podem diferir em pátria, cultura, idioma e crenças, mas compartilham uma consciência humana sensível à dor e alegre diante do bem.',
          'Essa consciência não é uma ideia abstrata, mas uma força interior que move a compaixão, a justiça, a cooperação e a responsabilidade.',
          'Dela nasce a teoria da economia de atenção recíproca: um meio prático para transformar esse sentimento em impacto real.',
        ],
      },
      {
        id: 'hb-sec-2', number: '2', accent: 'amber',
        heading: 'Segundo: O bem... conduta antes de doação',
        paragraphs: [
          'Muitos associam o bem apenas ao dinheiro, mas ele é muito mais amplo.',
          'O bem começa na vontade, se manifesta no comportamento e é medido pelo impacto deixado na vida de alguém.',
          'Alguns momentos de atenção ou um simples compartilhamento podem abrir portas e tornar o bem uma prática diária para todos.',
        ],
      },
      {
        id: 'hb-sec-3', number: '3', accent: 'teal', highlightLast: true,
        heading: 'Terceiro: A justiça começa oferecendo oportunidade',
        paragraphs: [
          'Justiça não é igualdade absoluta em tudo, mas uma chance justa para que cada pessoa seja vista, ouvida e valorizada pelo seu trabalho.',
          'Por isso, a teoria propõe ampliar oportunidades reais de trabalho em vez de apenas distribuir assistência.',
          'É um chamado à autonomia humana, não à dependência.',
        ],
      },
      {
        id: 'hb-sec-4', number: '4', accent: 'indigo',
        heading: 'Quarto: Da empatia à participação',
        paragraphs: [
          'A empatia é nobre, mas continua sendo apenas sentimento se não virar ação.',
          'A atenção torna-se ponte entre sentir e agir, ajudando pessoas a seguirem produzindo.',
          'Assim, a consciência se transforma em força ativa.',
        ],
      },
      {
        id: 'hb-sec-5', number: '5', accent: 'cyan',
        heading: 'Quinto: Construindo uma nova cultura humana',
        paragraphs: [
          'Quando milhões adotam essa prática todos os dias, não mudam apenas os indivíduos, mas a própria cultura.',
          'O valor humano passa a ser medido pelo que se acrescenta à vida dos outros, não pelo que se acumula.',
          'A solidariedade deixa de ser sazonal e vira cultura social contínua.',
        ],
      },
      {
        id: 'hb-sec-6', number: '6', accent: 'purple',
        heading: 'Sexto: O ser humano e o planeta... uma responsabilidade',
        paragraphs: [
          'A consciência humana não para nas relações entre pessoas; ela se estende ao ambiente que abriga a todos.',
          'Proteger a natureza e apoiar iniciativas ambientais é extensão natural da responsabilidade pela vida.',
          'Todo impacto positivo na comunidade ou no meio ambiente é investimento no futuro da humanidade.',
        ],
      },
      {
        id: 'hb-sec-7', number: '7', accent: 'rose',
        heading: 'Sétimo: Tecnologia a serviço da consciência',
        paragraphs: [
          'A tecnologia ampliou nosso alcance, mas nem sempre trouxe meios para gerar impacto humano.',
          'As plataformas digitais podem conectar consciência e ação, criando oportunidades e preservando a dignidade.',
          'A pessoa deixa de ser apenas consumidora e passa a construir impacto.',
        ],
      },
      {
        id: 'hb-sec-8', number: '8', accent: 'sky', highlightLast: true, highlightVariant: 'covenant',
        heading: 'Oitavo: O propósito da teoria',
        paragraphs: [
          'O objetivo não é apenas criar um modelo econômico, mas devolver à consciência o papel de guiar a tecnologia e a economia.',
          'Propõe um mundo em que o bem seja diário e a atenção tenha valor econômico, social e ético.',
          'Quando a presença digital abre oportunidades, preserva dignidade ou protege o planeta, a tecnologia recupera sua missão original.',
          'A maior riqueza humana não está nas mãos, mas na consciência; as sociedades florescem quando essa consciência vira ação e transforma vidas.',
        ],
      },
    ],
  },
  hi: {
    lang: 'hi',
    dir: 'ltr',
    title: 'ध्यान अर्थव्यवस्था... और मानवीय जुड़ाव',
    subtitle: 'जब अच्छाई भावना से व्यवहार में बदलती है',
    authorLine: 'लेखक: फ़ायज़ अल-जेबाली',
    titleSectionLabel: 'शीर्षक और लेखक',
    noticeBadge: 'आधिकारिक हिन्दी अनुवाद',
    sections: [
      {
        id: 'hb-sec-1', number: '1', accent: 'emerald', highlightLast: true, highlightVariant: 'soft',
        heading: 'प्रथम: विवेक... साझा मानवीय संपदा',
        paragraphs: [
          'मनुष्य देश, संस्कृति, भाषा और विश्वास में भिन्न हो सकते हैं, पर उनमें एक साझा मानवीय विवेक है जो पीड़ा से द्रवित और अच्छाई से प्रसन्न होता है।',
          'यह विवेक मात्र विचार नहीं, बल्कि करुणा, न्याय, सहयोग और उत्तरदायित्व को जगाने वाली आंतरिक शक्ति है।',
          'पारस्परिक ध्यान अर्थव्यवस्था का सिद्धांत इसी भावना को ठोस प्रभाव में बदलने का व्यावहारिक मार्ग देता है।',
        ],
      },
      {
        id: 'hb-sec-2', number: '2', accent: 'amber',
        heading: 'द्वितीय: अच्छाई... दान से पहले आचरण',
        paragraphs: [
          'लोग अक्सर भलाई को धन से जोड़ते हैं, जबकि अच्छाई इससे कहीं व्यापक है।',
          'अच्छाई इच्छा से आरंभ होती है, व्यवहार में ढलती है और दूसरों के जीवन पर छोड़े प्रभाव से मापी जाती है।',
          'ध्यान के कुछ पल या एक सरल साझाकरण किसी के लिए अवसर खोल सकता है और भलाई को सभी की दैनिक प्रथा बना सकता है।',
        ],
      },
      {
        id: 'hb-sec-3', number: '3', accent: 'teal', highlightLast: true,
        heading: 'तृतीय: न्याय अवसर देने से शुरू होता है',
        paragraphs: [
          'न्याय का अर्थ हर चीज़ में बराबरी नहीं, बल्कि हर व्यक्ति को देखे जाने, सुने जाने और श्रम का सम्मान पाने का उचित अवसर मिलना है।',
          'इसलिए यह सिद्धांत केवल दान नहीं, बल्कि कार्य और उत्पादन के अवसर बढ़ाने का आह्वान करता है।',
          'यह निर्भरता नहीं, सशक्तिकरण का संदेश है।',
        ],
      },
      {
        id: 'hb-sec-4', number: '4', accent: 'indigo',
        heading: 'चतुर्थ: सहानुभूति से सहभागिता तक',
        paragraphs: [
          'सहानुभूति श्रेष्ठ मूल्य है, किंतु कार्य के बिना केवल भावना बनी रहती है।',
          'ध्यान को भावना और कर्म का सेतु बनाकर हम दूसरों की निरंतरता में सहभागी बन सकते हैं।',
          'इस प्रकार विवेक एक सक्रिय शक्ति बन जाता है।',
        ],
      },
      {
        id: 'hb-sec-5', number: '5', accent: 'cyan',
        heading: 'पंचम: नई मानवीय संस्कृति का निर्माण',
        paragraphs: [
          'जब करोड़ों लोग प्रतिदिन यह आचरण अपनाते हैं, तो केवल व्यक्ति नहीं, पूरी संस्कृति बदलती है।',
          'व्यक्ति का मूल्य संपत्ति से नहीं, बल्कि दूसरों के जीवन में उसके योगदान से आंका जाता है।',
          'एकजुटता मौसमी अभियान के बजाय निरंतर सामाजिक संस्कृति बन जाती है।',
        ],
      },
      {
        id: 'hb-sec-6', number: '6', accent: 'purple',
        heading: 'षष्ठ: मानव और पृथ्वी... एक ही उत्तरदायित्व',
        paragraphs: [
          'मानवीय विवेक केवल मनुष्यों तक सीमित नहीं, बल्कि उस पर्यावरण तक फैलता है जो सबको आश्रय देता है।',
          'प्रकृति और संसाधनों की रक्षा जीवन के प्रति जिम्मेदारी का स्वाभाविक विस्तार है।',
          'समाज या पर्यावरण में छोड़ा हर सकारात्मक प्रभाव मानवता के भविष्य में निवेश है।',
        ],
      },
      {
        id: 'hb-sec-7', number: '7', accent: 'rose',
        heading: 'सप्तम: विवेक की सेवा में तकनीक',
        paragraphs: [
          'तकनीक ने अभूतपूर्व पहुंच दी, पर उसे मानवीय प्रभाव से जोड़ने के साधन हमेशा नहीं दिए।',
          'डिजिटल मंच विवेक और कर्म को जोड़कर अवसर और गरिमा बढ़ा सकते हैं।',
          'मनुष्य केवल उपभोक्ता नहीं, बल्कि सकारात्मक प्रभाव का निर्माता बनता है।',
        ],
      },
      {
        id: 'hb-sec-8', number: '8', accent: 'sky', highlightLast: true, highlightVariant: 'covenant',
        heading: 'अष्टम: सिद्धांत का उद्देश्य',
        paragraphs: [
          'इसका उद्देश्य केवल नया आर्थिक मॉडल नहीं, बल्कि तकनीक और अर्थव्यवस्था को मानव सेवा की दिशा देने हेतु विवेक को पुनः प्रतिष्ठित करना है।',
          'यह ऐसे विश्व का आह्वान करता है जहाँ भलाई दैनिक अभ्यास हो और ध्यान में आर्थिक, सामाजिक व नैतिक मूल्य हो।',
          'जब डिजिटल उपस्थिति अवसर खोले, गरिमा बचाए या प्रकृति की रक्षा करे, तब तकनीक अपना मूल उद्देश्य पुनः प्राप्त करती है।',
          'मनुष्य की सबसे बड़ी संपत्ति उसके हाथ में नहीं, उसके विवेक में है; समाज तभी फलते-फूलते हैं जब वही विवेक कर्म बनकर जीवन बदल दे।',
        ],
      },
    ],
  },
  sw: {
    lang: 'sw',
    dir: 'ltr',
    title: 'Uchumi wa Umakini... na Utu wa Pamoja',
    subtitle: 'Wema Unapogeuka Kutoka Hisia Kuwa Vitendo',
    authorLine: 'Na: Fayez Al-Jebali',
    titleSectionLabel: 'Kichwa na Mwandishi',
    noticeBadge: 'Tafsiri Rasmi ya Kiswahili',
    sections: [
      {
        id: 'hb-sec-1', number: '1', accent: 'emerald', highlightLast: true, highlightVariant: 'soft',
        heading: 'Kwanza: Dhamiri... Utajiri wa Pamoja wa Binadamu',
        paragraphs: [
          'Binadamu wanaweza kutofautiana kwa nchi, tamaduni, lugha na imani, lakini wanashiriki dhamiri ya kibinadamu inayoguswa na maumivu na kufurahia wema.',
          'Dhamiri hii si wazo la kufikirika tu, bali ni nguvu ya ndani inayochochea huruma, haki, ushirikiano na uwajibikaji.',
          'Nadharia ya uchumi wa umakini wa pande mbili inatoka kwenye dhamiri hii ili kuipa hisia hiyo njia ya vitendo inayoleta matokeo halisi.',
        ],
      },
      {
        id: 'hb-sec-2', number: '2', accent: 'amber',
        heading: 'Pili: Wema... Tabia Kabla ya Kutoa Mali',
        paragraphs: [
          'Watu wamezoea kuhusisha wema na fedha pekee, ingawa wema ni mpana zaidi.',
          'Wema huanza kwa nia, huonekana katika mwenendo, na hupimwa kwa athari yake katika maisha ya wengine.',
          'Muda mfupi wa umakini au kushiriki kwa urahisi kunaweza kufungua mlango wa fursa, na kuufanya wema kuwa desturi ya kila siku kwa kila mtu.',
        ],
      },
      {
        id: 'hb-sec-3', number: '3', accent: 'teal', highlightLast: true,
        heading: 'Tatu: Haki Huanza Kwa Kutoa Fursa',
        paragraphs: [
          'Haki si usawa wa kila kitu, bali kila mtu kupata fursa ya haki ya kuonekana, kusikilizwa na kuthaminiwa kwa kazi yake.',
          'Nadharia hii haihimizi utegemezi wa misaada, bali kupanua mduara wa fursa halisi za kufanya kazi na kuzalisha.',
          'Ni wito wa kumwezesha binadamu, si kumfanya tegemezi.',
        ],
      },
      {
        id: 'hb-sec-4', number: '4', accent: 'indigo',
        heading: 'Nne: Kutoka Huruma Hadi Ushiriki',
        paragraphs: [
          'Huruma ni thamani tukufu, lakini hubaki hisia tu isipogeuzwa kuwa vitendo.',
          'Umakini unakuwa daraja kati ya hisia na vitendo, ukimruhusu mtu kushiriki kikamilifu katika kuwapa wengine fursa ya kuendelea.',
          'Hivyo dhamiri ya binadamu inakuwa nguvu hai na yenye manufaa.',
        ],
      },
      {
        id: 'hb-sec-5', number: '5', accent: 'cyan',
        heading: 'Tano: Kujenga Utamaduni Mpya wa Kibinadamu',
        paragraphs: [
          'Mamilioni ya watu wanapofanya tabia hii kila siku, si watu binafsi tu wanaobadilika, bali utamaduni mzima.',
          'Thamani ya mtu hupimwa si kwa alicho nacho, bali kwa kile anachoongeza katika maisha ya wengine.',
          'Mshikamano unageuka kutoka matukio ya msimu kuwa utamaduni endelevu wa jamii.',
        ],
      },
      {
        id: 'hb-sec-6', number: '6', accent: 'purple',
        heading: 'Sita: Binadamu na Sayari... Wajibu Mmoja',
        paragraphs: [
          'Dhamiri haishii kwenye mahusiano kati ya watu; inaenea hadi kwenye mazingira yanayotuhifadhi sote.',
          'Kulinda asili na rasilimali ni mwendelezo wa asili wa wajibu wetu kwa uhai wenyewe.',
          'Kila athari chanya katika jamii au mazingira ni uwekezaji kwa mustakabali wa binadamu.',
        ],
      },
      {
        id: 'hb-sec-7', number: '7', accent: 'rose',
        heading: 'Saba: Teknolojia Katika Utumishi wa Dhamiri',
        paragraphs: [
          'Teknolojia imetoa uwezo mkubwa wa kuwafikia wengine, lakini si mara zote nyenzo za kuleta athari ya kibinadamu.',
          'Majukwaa ya kidijitali yanaweza kuunganisha dhamiri na vitendo, kuunda fursa na kulinda utu.',
          'Mtu anacha kuwa mtumiaji wa maudhui tu na kuwa mshiriki wa kuleta mabadiliko.',
        ],
      },
      {
        id: 'hb-sec-8', number: '8', accent: 'sky', highlightLast: true, highlightVariant: 'covenant',
        heading: 'Nane: Lengo la Nadharia',
        paragraphs: [
          'Lengo si tu kujenga mfumo mpya wa kiuchumi, bali kuirejesha dhamiri ya kibinadamu kuiongoza teknolojia na uchumi.',
          'Inaita ulimwengu ambapo wema ni desturi ya kila siku na umakini una thamani ya kiuchumi, kijamii na kimaadili.',
          'Uwepo wa kidijitali unapofungua fursa, kulinda utu au kutunza mazingira, teknolojia hurejea kwenye dhamira yake ya awali.',
          'Utajiri mkuu wa binadamu haupo mkononi mwake, bali katika dhamiri yake; jamii hustawi dhamiri hiyo inapogeuka vitendo na kubadilisha maisha.',
        ],
      },
    ],
  },
};
