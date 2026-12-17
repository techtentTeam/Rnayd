import type { NotificationEventCopySchema } from './notifEventsCore';

export const NOTIF_EVENTS_EUROPE: Record<
  'fr' | 'es' | 'de' | 'tr',
  NotificationEventCopySchema
> = {
  fr: {
    unsupportedBrowserError: 'Votre navigateur ou système actuel ne prend pas en charge les notifications directes.',
    welcomePushTitle: 'Plateforme Noor Al-Amani',
    welcomePushBody: 'Les notifications directes du navigateur ont été activées.',
    verificationPushTitle: 'Noor Al-Amani | File de vérification',
    verificationPushBody: 'Nouvelle demande en attente : « {name} »',
    defaultChannelName: 'Chaîne Espoir de terrain',
    defaultReason: 'Révision des critères',
    defaultFieldChannel: 'Chaîne de terrain',
    defaultGovernanceNote: 'La décision de gouvernance a été enregistrée.',
    actionLabels: {
      mySupportLog: 'Mon journal de soutien',
      publisherPortal: 'Portail éditeur',
      auditLog: 'Journal d’audit',
      verificationQueue: 'File de vérification',
      integrityAnalytics: 'Indicateurs d’intégrité',
    },
    events: {
      PUBLISHER_VISITED: {
        title: 'Soutien direct de chaîne enregistré',
        body: 'Votre visite de référence vers « {name} » a été ajoutée à votre indice d’autonomisation.',
      },
      FAIR_WEIGHTS_UPDATED: {
        title: 'Critères FairScore mis à jour',
        body: 'Les poids de l’algorithme d’équité ont été recalibrés pour tous les créateurs.',
      },
      REPORT_SUBMITTED: {
        title: 'Signalement de gouvernance reçu',
        body: 'Un signalement horodaté ({reason}) a été enregistré pour examen impartial.',
      },
      VERIFICATION_REQUEST_ADDED: {
        title: 'Nouvelle vérification en attente',
        body: 'La demande de vérification de « {name} » attend l’examen de gouvernance.',
      },
      VERIFICATION_DECISION_APPROVED: {
        title: 'Vérification de chaîne approuvée',
        body: 'Chaîne « {name} » : {note}',
      },
      VERIFICATION_DECISION_REJECTED: {
        title: 'Résultat de l’examen de vérification',
        body: 'Chaîne « {name} » : {note}',
      },
      VERIFICATION_DECISION_NEEDS_INFO: {
        title: 'Complément d’information requis',
        body: 'Chaîne « {name} » : {note}',
      },
      VERIFICATION_DECISION_DEFAULT: {
        title: 'Statut de vérification mis à jour',
        body: 'Chaîne « {name} » : {note}',
      },
      REPORT_RESOLVED: {
        title: 'Signalement de gouvernance clôturé',
        body: 'Le signalement ({reportId}) a été traité et le registre d’intégrité mis à jour.',
      },
    },
  },
  es: {
    unsupportedBrowserError: 'Su navegador o sistema operativo actual no admite notificaciones directas.',
    welcomePushTitle: 'Plataforma Noor Al-Amani',
    welcomePushBody: 'Las notificaciones directas del navegador se han activado correctamente.',
    verificationPushTitle: 'Noor Al-Amani | Cola de verificación',
    verificationPushBody: 'Nueva solicitud pendiente: «{name}»',
    defaultChannelName: 'Canal Esperanza de campo',
    defaultReason: 'Revisión de criterios',
    defaultFieldChannel: 'Canal de campo',
    defaultGovernanceNote: 'La decisión de gobernanza ha sido registrada.',
    actionLabels: {
      mySupportLog: 'Mi registro de apoyo',
      publisherPortal: 'Portal del creador',
      auditLog: 'Registro de auditoría',
      verificationQueue: 'Cola de verificación',
      integrityAnalytics: 'Métricas de integridad',
    },
    events: {
      PUBLISHER_VISITED: {
        title: 'Apoyo directo al canal registrado',
        body: 'Su visita de referencia a «{name}» se registró en su índice de empoderamiento.',
      },
      FAIR_WEIGHTS_UPDATED: {
        title: 'Criterios FairScore actualizados',
        body: 'Se recalibraron los pesos de equidad para garantizar visibilidad justa a todos.',
      },
      REPORT_SUBMITTED: {
        title: 'Reporte de auditoría recibido',
        body: 'Se registró un reporte fechado ({reason}) para revisión imparcial.',
      },
      VERIFICATION_REQUEST_ADDED: {
        title: 'Nueva solicitud de verificación pendiente',
        body: 'La solicitud del canal «{name}» espera revisión de gobernanza.',
      },
      VERIFICATION_DECISION_APPROVED: {
        title: 'Verificación de canal aprobada',
        body: 'Canal «{name}»: {note}',
      },
      VERIFICATION_DECISION_REJECTED: {
        title: 'Resultado de revisión de verificación',
        body: 'Canal «{name}»: {note}',
      },
      VERIFICATION_DECISION_NEEDS_INFO: {
        title: 'Se solicitan datos adicionales',
        body: 'Canal «{name}»: {note}',
      },
      VERIFICATION_DECISION_DEFAULT: {
        title: 'Estado de verificación actualizado',
        body: 'Canal «{name}»: {note}',
      },
      REPORT_RESOLVED: {
        title: 'Reporte de gobernanza resuelto',
        body: 'El reporte ({reportId}) fue resuelto y el registro de integridad actualizado.',
      },
    },
  },
  de: {
    unsupportedBrowserError: 'Ihr aktueller Browser oder Ihr Betriebssystem unterstützt keine direkten Benachrichtigungen.',
    welcomePushTitle: 'Noor Al-Amani Plattform',
    welcomePushBody: 'Browser-Benachrichtigungen wurden erfolgreich aktiviert.',
    verificationPushTitle: 'Noor Al-Amani | Prüfwarteschlange',
    verificationPushBody: 'Neue Prüfungsanfrage ausstehend: „{name}“',
    defaultChannelName: 'Feld-Hoffnungskanal',
    defaultReason: 'Kriterienprüfung',
    defaultFieldChannel: 'Feldkanal',
    defaultGovernanceNote: 'Die Governance-Entscheidung wurde gespeichert.',
    actionLabels: {
      mySupportLog: 'Mein Unterstützungsprotokoll',
      publisherPortal: 'Publisher-Portal',
      auditLog: 'Audit-Protokoll',
      verificationQueue: 'Prüfwarteschlange',
      integrityAnalytics: 'Integritätsanalysen',
    },
    events: {
      PUBLISHER_VISITED: {
        title: 'Direkte Kanalunterstützung erfasst',
        body: 'Ihr Referenzbesuch bei „{name}“ wurde im Selbstbefähigungs-Index verbucht.',
      },
      FAIR_WEIGHTS_UPDATED: {
        title: 'FairScore-Kriterien aktualisiert',
        body: 'Die Gewichtungen des Fairness-Algorithmus wurden für alle Ersteller neu kalibriert.',
      },
      REPORT_SUBMITTED: {
        title: 'Governance-Prüfbericht eingegangen',
        body: 'Ein zeitgestempelter Prüfbericht ({reason}) wurde zur neutralen Prüfung erfasst.',
      },
      VERIFICATION_REQUEST_ADDED: {
        title: 'Neue Verifizierungsanfrage ausstehend',
        body: 'Für „{name}“ liegt eine neue Verifizierungsanfrage zur Governance-Prüfung vor.',
      },
      VERIFICATION_DECISION_APPROVED: {
        title: 'Kanal-Verifizierung genehmigt',
        body: 'Kanal „{name}“: {note}',
      },
      VERIFICATION_DECISION_REJECTED: {
        title: 'Ergebnis der Verifizierungsprüfung',
        body: 'Kanal „{name}“: {note}',
      },
      VERIFICATION_DECISION_NEEDS_INFO: {
        title: 'Weitere Nachweise angefordert',
        body: 'Kanal „{name}“: {note}',
      },
      VERIFICATION_DECISION_DEFAULT: {
        title: 'Verifizierungsstatus aktualisiert',
        body: 'Kanal „{name}“: {note}',
      },
      REPORT_RESOLVED: {
        title: 'Governance-Meldung abgeschlossen',
        body: 'Meldung ({reportId}) wurde bearbeitet und das Integritätsregister aktualisiert.',
      },
    },
  },
  tr: {
    unsupportedBrowserError: 'Mevcut tarayıcınız veya işletim sisteminiz doğrudan bildirimleri desteklemiyor.',
    welcomePushTitle: 'Noor Al-Amani Platformu',
    welcomePushBody: 'Tarayıcı bildirimleri başarıyla etkinleştirildi.',
    verificationPushTitle: 'Noor Al-Amani | Doğrulama Kuyruğu',
    verificationPushBody: 'Bekleyen yeni doğrulama talebi: «{name}»',
    defaultChannelName: 'Saha Umut Kanalı',
    defaultReason: 'Ölçüt incelemesi',
    defaultFieldChannel: 'Saha Kanalı',
    defaultGovernanceNote: 'Yönetişim kararı doğrulama kuyruğuna kaydedildi.',
    actionLabels: {
      mySupportLog: 'Destek Kaydım',
      publisherPortal: 'Yayıncı Portalı',
      auditLog: 'Denetim Kaydı',
      verificationQueue: 'Doğrulama Kuyruğu',
      integrityAnalytics: 'Dürüstlük Göstergeleri',
    },
    events: {
      PUBLISHER_VISITED: {
        title: 'Doğrudan Kanal Desteği Kaydedildi',
        body: '«{name}» referans bağlantısına ziyaretiniz kendi kendine yeterlilik kaydınıza işlendi.',
      },
      FAIR_WEIGHTS_UPDATED: {
        title: 'FairScore Ölçütleri Güncellendi',
        body: 'Tüm yayıncılar için adil görünürlük sağlamak amacıyla adalet ağırlıkları yeniden dengelendi.',
      },
      REPORT_SUBMITTED: {
        title: 'Yönetişim Denetim Raporu Alındı',
        body: 'Tarih damgalı denetim raporu ({reason}) tarafsız inceleme için kaydedildi.',
      },
      VERIFICATION_REQUEST_ADDED: {
        title: 'Yeni Doğrulama Talebi Bekliyor',
        body: '«{name}» kanalı için yeni doğrulama başvurusu yönetişim incelemesi bekliyor.',
      },
      VERIFICATION_DECISION_APPROVED: {
        title: 'Saha Kanalı Doğrulaması Onaylandı',
        body: 'Kanal «{name}»: {note}',
      },
      VERIFICATION_DECISION_REJECTED: {
        title: 'Doğrulama İnceleme Sonucu',
        body: 'Kanal «{name}»: {note}',
      },
      VERIFICATION_DECISION_NEEDS_INFO: {
        title: 'Ek Doğrulama Bilgisi İstendi',
        body: 'Kanal «{name}»: {note}',
      },
      VERIFICATION_DECISION_DEFAULT: {
        title: 'Doğrulama Durumu Güncellendi',
        body: 'Kanal «{name}»: {note}',
      },
      REPORT_RESOLVED: {
        title: 'Yönetişim Raporu Sonuçlandı',
        body: '({reportId}) numaralı rapor çözümlendi ve dürüstlük kaydı güncellendi.',
      },
    },
  },
};
