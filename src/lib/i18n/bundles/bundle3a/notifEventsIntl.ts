import type { NotificationEventCopySchema } from './notifEventsCore';

export const NOTIF_EVENTS_INTL: Record<
  'id' | 'ru' | 'ja' | 'zh' | 'pt' | 'hi' | 'sw',
  NotificationEventCopySchema
> = {
  id: {
    unsupportedBrowserError: 'Peramban atau sistem operasi Anda tidak mendukung notifikasi langsung.',
    welcomePushTitle: 'Platform Noor Al-Amani',
    welcomePushBody: 'Notifikasi langsung peramban berhasil diaktifkan.',
    verificationPushTitle: 'Noor Al-Amani | Antrean Verifikasi',
    verificationPushBody: 'Permintaan verifikasi baru menunggu: "{name}"',
    defaultChannelName: 'Saluran Harapan Lapangan',
    defaultReason: 'Tinjauan standar',
    defaultFieldChannel: 'Saluran Lapangan',
    defaultGovernanceNote: 'Keputusan tata kelola telah dicatat di antrean verifikasi.',
    actionLabels: {
      mySupportLog: 'Catatan Dukungan Saya',
      publisherPortal: 'Portal Penerbit',
      auditLog: 'Log Audit',
      verificationQueue: 'Antrean Verifikasi',
      integrityAnalytics: 'Analitik Integritas',
    },
    events: {
      PUBLISHER_VISITED: {
        title: 'Dukungan Langsung Saluran Tercatat',
        body: 'Kunjungan referensi Anda ke "{name}" berhasil dicatat dalam indeks kemandirian.',
      },
      FAIR_WEIGHTS_UPDATED: {
        title: 'Kriteria FairScore Diperbarui',
        body: 'Bobot algoritma keadilan dikalibrasi ulang agar peluang tampil merata bagi semua kreator.',
      },
      REPORT_SUBMITTED: {
        title: 'Laporan Audit Tata Kelola Diterima',
        body: 'Laporan audit berstempel waktu ({reason}) telah dicatat untuk peninjauan netral.',
      },
      VERIFICATION_REQUEST_ADDED: {
        title: 'Permintaan Verifikasi Baru Menunggu',
        body: 'Pengajuan verifikasi baru untuk "{name}" menunggu tinjauan tata kelola.',
      },
      VERIFICATION_DECISION_APPROVED: {
        title: 'Verifikasi Saluran Lapangan Disetujui',
        body: 'Saluran "{name}": {note}',
      },
      VERIFICATION_DECISION_REJECTED: {
        title: 'Hasil Tinjauan Verifikasi',
        body: 'Saluran "{name}": {note}',
      },
      VERIFICATION_DECISION_NEEDS_INFO: {
        title: 'Informasi Verifikasi Tambahan Diminta',
        body: 'Saluran "{name}": {note}',
      },
      VERIFICATION_DECISION_DEFAULT: {
        title: 'Status Verifikasi Diperbarui',
        body: 'Saluran "{name}": {note}',
      },
      REPORT_RESOLVED: {
        title: 'Laporan Tata Kelola Diselesaikan',
        body: 'Laporan ({reportId}) telah diputuskan dan buku besar integritas diperbarui.',
      },
    },
  },
  ru: {
    unsupportedBrowserError: 'Текущий браузер или ОС не поддерживают прямые веб-уведомления.',
    welcomePushTitle: 'Платформа Нур Аль-Амани',
    welcomePushBody: 'Прямые уведомления браузера успешно включены.',
    verificationPushTitle: 'Нур Аль-Амани | Очередь проверки',
    verificationPushBody: 'Ожидается новая заявка на проверку: «{name}»',
    defaultChannelName: 'Полевой канал надежды',
    defaultReason: 'Проверка стандартов',
    defaultFieldChannel: 'Полевой канал',
    defaultGovernanceNote: 'Решение управления записано в очередь проверки.',
    actionLabels: {
      mySupportLog: 'Мой журнал поддержки',
      publisherPortal: 'Портал издателя',
      auditLog: 'Журнал аудита',
      verificationQueue: 'Очередь проверки',
      integrityAnalytics: 'Показатели честности',
    },
    events: {
      PUBLISHER_VISITED: {
        title: 'Учтён прямой переход на канал',
        body: 'Ваш переход по ссылке на «{name}» учтён в показателе самодостаточности.',
      },
      FAIR_WEIGHTS_UPDATED: {
        title: 'Обновлены критерии FairScore',
        body: 'Веса алгоритма справедливости перекалиброваны для равных возможностей всех авторов.',
      },
      REPORT_SUBMITTED: {
        title: 'Получен отчёт аудита управления',
        body: 'Зарегистрирован отчёт с отметкой времени ({reason}) для нейтральной проверки.',
      },
      VERIFICATION_REQUEST_ADDED: {
        title: 'Новая заявка на проверку в ожидании',
        body: 'Поступила заявка на проверку канала «{name}», ожидающая решения управления.',
      },
      VERIFICATION_DECISION_APPROVED: {
        title: 'Проверка полевого канала одобрена',
        body: 'Канал «{name}»: {note}',
      },
      VERIFICATION_DECISION_REJECTED: {
        title: 'Результат проверки заявки',
        body: 'Канал «{name}»: {note}',
      },
      VERIFICATION_DECISION_NEEDS_INFO: {
        title: 'Требуются дополнительные данные проверки',
        body: 'Канал «{name}»: {note}',
      },
      VERIFICATION_DECISION_DEFAULT: {
        title: 'Статус проверки обновлён',
        body: 'Канал «{name}»: {note}',
      },
      REPORT_RESOLVED: {
        title: 'Отчёт управления закрыт',
        body: 'По отчёту ({reportId}) принято решение, реестр честности обновлён.',
      },
    },
  },
  ja: {
    unsupportedBrowserError: '現在のブラウザまたはOSは直接通知に対応していません。',
    welcomePushTitle: 'ヌール・アルアマニ',
    welcomePushBody: 'ブラウザの直接通知が有効になりました。',
    verificationPushTitle: 'ヌール・アルアマニ | 認証待機列',
    verificationPushBody: '新しい認証申請が待機中です：「{name}」',
    defaultChannelName: '現地希望チャンネル',
    defaultReason: '基準確認',
    defaultFieldChannel: '現地チャンネル',
    defaultGovernanceNote: 'ガバナンスの決定が認証キューに記録されました。',
    actionLabels: {
      mySupportLog: '支援履歴',
      publisherPortal: '発信者ポータル',
      auditLog: '監査ログ',
      verificationQueue: '認証キュー',
      integrityAnalytics: '高潔性指標',
    },
    events: {
      PUBLISHER_VISITED: {
        title: '直接支援アクセスを記録',
        body: '「{name}」への参照訪問が自立支援指標に正しく記録されました。',
      },
      FAIR_WEIGHTS_UPDATED: {
        title: 'FairScore基準を更新',
        body: 'すべての発信者に公平な表示機会を保証するため、公正アルゴリズムの重みが再調整されました。',
      },
      REPORT_SUBMITTED: {
        title: 'ガバナンス監査報告を受領',
        body: '日時記録付きの監査報告（{reason}）が中立審査のために登録されました。',
      },
      VERIFICATION_REQUEST_ADDED: {
        title: '新規認証申請が待機中',
        body: '「{name}」の新しい認証審査申請がガバナンス確認待ちです。',
      },
      VERIFICATION_DECISION_APPROVED: {
        title: '現地チャンネル認証を承認',
        body: 'チャンネル「{name}」：{note}',
      },
      VERIFICATION_DECISION_REJECTED: {
        title: '認証審査の結果',
        body: 'チャンネル「{name}」：{note}',
      },
      VERIFICATION_DECISION_NEEDS_INFO: {
        title: '認証情報の追加提出を依頼',
        body: 'チャンネル「{name}」：{note}',
      },
      VERIFICATION_DECISION_DEFAULT: {
        title: '認証ステータスを更新',
        body: 'チャンネル「{name}」：{note}',
      },
      REPORT_RESOLVED: {
        title: 'ガバナンス報告を解決',
        body: '報告番号（{reportId}）が処理され、高潔性台帳が更新されました。',
      },
    },
  },
  zh: {
    unsupportedBrowserError: '当前浏览器或操作系统不支持直接网页通知。',
    welcomePushTitle: '努尔·阿玛尼平台',
    welcomePushBody: '已成功启用浏览器直接通知。',
    verificationPushTitle: '努尔·阿玛尼 | 认证队列',
    verificationPushBody: '新的认证申请待审核：“{name}”',
    defaultChannelName: '实地希望频道',
    defaultReason: '标准审查',
    defaultFieldChannel: '实地频道',
    defaultGovernanceNote: '治理审核决定已记录至认证队列。',
    actionLabels: {
      mySupportLog: '我的支持记录',
      publisherPortal: '发布者门户',
      auditLog: '治理日志',
      verificationQueue: '认证队列',
      integrityAnalytics: '诚信指标',
    },
    events: {
      PUBLISHER_VISITED: {
        title: '已记录频道直接支持',
        body: '您对“{name}”参考链接的访问已成功计入自主赋能指标。',
      },
      FAIR_WEIGHTS_UPDATED: {
        title: 'FairScore 公平权重已更新',
        body: '已重新校准公平算法权重，确保所有创作者获得公正展示机会。',
      },
      REPORT_SUBMITTED: {
        title: '已收到治理审计报告',
        body: '已记录带时间戳的审计报告（{reason}），系统正在中立核查。',
      },
      VERIFICATION_REQUEST_ADDED: {
        title: '新的认证申请待处理',
        body: '频道“{name}”提交了新的认证审核申请，正等待治理裁决。',
      },
      VERIFICATION_DECISION_APPROVED: {
        title: '实地频道认证已通过',
        body: '频道“{name}”：{note}',
      },
      VERIFICATION_DECISION_REJECTED: {
        title: '认证审核结果通知',
        body: '频道“{name}”：{note}',
      },
      VERIFICATION_DECISION_NEEDS_INFO: {
        title: '需补充认证资料',
        body: '频道“{name}”：{note}',
      },
      VERIFICATION_DECISION_DEFAULT: {
        title: '认证状态已更新',
        body: '频道“{name}”：{note}',
      },
      REPORT_RESOLVED: {
        title: '治理报告已办结',
        body: '编号（{reportId}）报告已处理并更新系统诚信账本。',
      },
    },
  },
  pt: {
    unsupportedBrowserError: 'Seu navegador ou sistema atual não oferece suporte a notificações diretas.',
    welcomePushTitle: 'Plataforma Noor Al-Amani',
    welcomePushBody: 'As notificações diretas do navegador foram ativadas com sucesso.',
    verificationPushTitle: 'Noor Al-Amani | Fila de Verificação',
    verificationPushBody: 'Nova solicitação pendente: "{name}"',
    defaultChannelName: 'Canal Esperança de Campo',
    defaultReason: 'Revisão de critérios',
    defaultFieldChannel: 'Canal de Campo',
    defaultGovernanceNote: 'A decisão de governança foi registrada na fila de verificação.',
    actionLabels: {
      mySupportLog: 'Meu Registro de Apoio',
      publisherPortal: 'Portal do Publicador',
      auditLog: 'Registro de Auditoria',
      verificationQueue: 'Fila de Verificação',
      integrityAnalytics: 'Indicadores de Integridade',
    },
    events: {
      PUBLISHER_VISITED: {
        title: 'Apoio Direto ao Canal Registrado',
        body: 'Sua visita de referência a "{name}" foi registrada no índice de autonomia.',
      },
      FAIR_WEIGHTS_UPDATED: {
        title: 'Critérios FairScore Atualizados',
        body: 'Os pesos do algoritmo de equidade foram recalibrados para visibilidade justa a todos.',
      },
      REPORT_SUBMITTED: {
        title: 'Relatório de Auditoria Recebido',
        body: 'Um relatório com registro de data e hora ({reason}) foi gravado para revisão imparcial.',
      },
      VERIFICATION_REQUEST_ADDED: {
        title: 'Nova Solicitação de Verificação Pendente',
        body: 'Uma solicitação de revisão para "{name}" aguarda análise de governança.',
      },
      VERIFICATION_DECISION_APPROVED: {
        title: 'Verificação do Canal Aprovada',
        body: 'Canal "{name}": {note}',
      },
      VERIFICATION_DECISION_REJECTED: {
        title: 'Resultado da Revisão de Verificação',
        body: 'Canal "{name}": {note}',
      },
      VERIFICATION_DECISION_NEEDS_INFO: {
        title: 'Dados Adicionais de Verificação Solicitados',
        body: 'Canal "{name}": {note}',
      },
      VERIFICATION_DECISION_DEFAULT: {
        title: 'Status de Verificação Atualizado',
        body: 'Canal "{name}": {note}',
      },
      REPORT_RESOLVED: {
        title: 'Relatório de Governança Concluído',
        body: 'O relatório ({reportId}) foi resolvido e o registro de integridade atualizado.',
      },
    },
  },
  hi: {
    unsupportedBrowserError: 'आपका वर्तमान ब्राउज़र या ऑपरेटिंग सिस्टम सीधी सूचनाओं का समर्थन नहीं करता है।',
    welcomePushTitle: 'नूर अल-अमानी प्लेटफ़ॉर्म',
    welcomePushBody: 'ब्राउज़र की सीधी सूचनाएँ सफलतापूर्वक सक्रिय हो गई हैं।',
    verificationPushTitle: 'नूर अल-अमानी | सत्यापन कतार',
    verificationPushBody: 'सत्यापन के लिए नया अनुरोध प्रतीक्षारत: "{name}"',
    defaultChannelName: 'मैदानी आशा चैनल',
    defaultReason: 'मानक समीक्षा',
    defaultFieldChannel: 'मैदानी चैनल',
    defaultGovernanceNote: 'शासन निर्णय सत्यापन कतार में दर्ज कर लिया गया है।',
    actionLabels: {
      mySupportLog: 'मेरा समर्थन लॉग',
      publisherPortal: 'प्रकाशक पोर्टल',
      auditLog: 'शासन लॉग',
      verificationQueue: 'सत्यापन कतार',
      integrityAnalytics: 'सत्यनिष्ठा संकेतक',
    },
    events: {
      PUBLISHER_VISITED: {
        title: 'चैनल का सीधा समर्थन दर्ज हुआ',
        body: '"{name}" के संदर्भ लिंक पर आपकी यात्रा आत्मनिर्भरता सूचकांक में दर्ज हो गई है।',
      },
      FAIR_WEIGHTS_UPDATED: {
        title: 'FairScore मानदंड अपडेट किए गए',
        body: 'सभी प्रकाशकों को निष्पक्ष अवसर देने हेतु न्याय एल्गोरिदम के भार पुनर्संतुलित किए गए।',
      },
      REPORT_SUBMITTED: {
        title: 'शासन ऑडिट रिपोर्ट प्राप्त हुई',
        body: 'निष्पक्ष समीक्षा हेतु समय-मुद्रित ऑडिट रिपोर्ट ({reason}) दर्ज की गई है।',
      },
      VERIFICATION_REQUEST_ADDED: {
        title: 'नया सत्यापन अनुरोध प्रतीक्षारत',
        body: 'चैनल "{name}" के लिए नया सत्यापन अनुरोध शासन समीक्षा की प्रतीक्षा में है।',
      },
      VERIFICATION_DECISION_APPROVED: {
        title: 'मैदानी चैनल सत्यापन स्वीकृत',
        body: 'चैनल "{name}": {note}',
      },
      VERIFICATION_DECISION_REJECTED: {
        title: 'सत्यापन समीक्षा का परिणाम',
        body: 'चैनल "{name}": {note}',
      },
      VERIFICATION_DECISION_NEEDS_INFO: {
        title: 'अतिरिक्त सत्यापन विवरण आवश्यक',
        body: 'चैनल "{name}": {note}',
      },
      VERIFICATION_DECISION_DEFAULT: {
        title: 'सत्यापन स्थिति अपडेट हुई',
        body: 'चैनल "{name}": {note}',
      },
      REPORT_RESOLVED: {
        title: 'शासन रिपोर्ट का निपटान हुआ',
        body: 'रिपोर्ट ({reportId}) का समाधान हो गया है और सत्यनिष्ठा खाता अपडेट कर दिया गया है।',
      },
    },
  },
  sw: {
    unsupportedBrowserError: 'Kivinjari au mfumo wako wa sasa hauungi mkono arifa za moja kwa moja.',
    welcomePushTitle: 'Jukwaa la Noor Al-Amani',
    welcomePushBody: 'Arifa za moja kwa moja za kivinjari zimewashwa kikamilifu.',
    verificationPushTitle: 'Noor Al-Amani | Foleni ya Uthibitishaji',
    verificationPushBody: 'Ombi jipya linasubiri ukaguzi: "{name}"',
    defaultChannelName: 'Kituo cha Matumaini',
    defaultReason: 'Ukaguzi wa viwango',
    defaultFieldChannel: 'Kituo cha Uwandani',
    defaultGovernanceNote: 'Uamuzi wa utawala umehifadhiwa katika foleni ya uthibitishaji.',
    actionLabels: {
      mySupportLog: 'Rekodi Yangu ya Msaada',
      publisherPortal: 'Lango la Mchapishaji',
      auditLog: 'Rekodi ya Ukaguzi',
      verificationQueue: 'Foleni ya Uthibitishaji',
      integrityAnalytics: 'Viashiria vya Uadilifu',
    },
    events: {
      PUBLISHER_VISITED: {
        title: 'Msaada wa Moja kwa Moja Umehesabiwa',
        body: 'Ziara yako ya marejeleo kwa "{name}" imerekodiwa katika kiashiria cha kujitegemea.',
      },
      FAIR_WEIGHTS_UPDATED: {
        title: 'Vigezo vya FairScore Vimesasishwa',
        body: 'Mizani ya kanuni ya haki imesawazishwa upya kuhakikisha fursa sawa kwa wote.',
      },
      REPORT_SUBMITTED: {
        title: 'Ripoti ya Ukaguzi Imepokelewa',
        body: 'Ripoti yenye muhuri wa muda ({reason}) imerekodiwa kwa ukaguzi usio na upendeleo.',
      },
      VERIFICATION_REQUEST_ADDED: {
        title: 'Ombi Jipya la Uthibitishaji Linasubiri',
        body: 'Ombi jipya la ukaguzi kwa kituo "{name}" linasubiri uamuzi wa utawala.',
      },
      VERIFICATION_DECISION_APPROVED: {
        title: 'Uthibitishaji wa Kituo Umeidhinishwa',
        body: 'Kituo "{name}": {note}',
      },
      VERIFICATION_DECISION_REJECTED: {
        title: 'Matokeo ya Ukaguzi wa Uthibitishaji',
        body: 'Kituo "{name}": {note}',
      },
      VERIFICATION_DECISION_NEEDS_INFO: {
        title: 'Taarifa za Ziada za Uthibitishaji Zinahitajika',
        body: 'Kituo "{name}": {note}',
      },
      VERIFICATION_DECISION_DEFAULT: {
        title: 'Hali ya Uthibitishaji Imesasishwa',
        body: 'Kituo "{name}": {note}',
      },
      REPORT_RESOLVED: {
        title: 'Ripoti ya Utawala Imekamilishwa',
        body: 'Ripoti ({reportId}) imeshughulikiwa na daftari la uadilifu limesasishwa.',
      },
    },
  },
};
