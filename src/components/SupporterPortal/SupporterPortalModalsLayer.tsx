import React from 'react';
import { Language, Publisher, SupporterAction } from '../../types';
import { translations } from '../../lib/i18n';
import { ReportModal } from '../ReportModal';
import { PortalEntryGuide } from './PortalEntryGuide';
import { SupporterJasmineModals } from './SupporterJasmineModals';
import {
  OutboundNoticeModal,
  IntegrityAuditModal,
  CertificatePreviewModal,
  VaultNoticeModal,
} from './SupporterModals';
import type { JasmineOnboardingData } from '../JasmineOnboardingWizard';
import { OneWayGuidanceNote } from '../../services/jasmineService';

interface SupporterPortalModalsLayerProps {
  lang: Language;
  isAr: boolean;
  isLoggedIn: boolean;
  celebrityName: string;
  activeOutboundPublisher: Publisher | null;
  reportingPublisher: Publisher | null;
  inspectedChannel: any;
  inspectedCertificate: any;
  vaultNoticeModal: any;
  isConceptGuideOpen: boolean;
  isJasmineWizardOpen: boolean;
  isJasmineGuidanceOpen: boolean;
  jasmineGuidanceNotes: OneWayGuidanceNote[];
  onCloseOutboundModal: () => void;
  onConfirmOutbound: () => void;
  onCloseReportModal: () => void;
  onReportSubmit: (publisherId: string, publisherName: string, reason: string, evidence: string) => void;
  onCloseInspectedChannel: () => void;
  onCloseInspectedCertificate: () => void;
  onDownloadCertificate: (id: string) => void;
  onCloseVaultNotice: () => void;
  onViewAdoptedFromNotice: () => void;
  onCloseConceptGuide: () => void;
  onSelectSponsorMode: () => void;
  onSelectSupporterMode: () => void;
  onCloseJasmineWizard: () => void;
  onSwitchWizardToGuidance: () => void;
  onJasmineWizardComplete: (data: JasmineOnboardingData) => void;
  onCloseJasmineGuidance: () => void;
  onAddGuidanceNote: (note: OneWayGuidanceNote) => void;
}

export const SupporterPortalModalsLayer: React.FC<SupporterPortalModalsLayerProps> = React.memo(({
  lang,
  isAr,
  isLoggedIn,
  celebrityName,
  activeOutboundPublisher,
  reportingPublisher,
  inspectedChannel,
  inspectedCertificate,
  vaultNoticeModal,
  isConceptGuideOpen,
  isJasmineWizardOpen,
  isJasmineGuidanceOpen,
  jasmineGuidanceNotes,
  onCloseOutboundModal,
  onConfirmOutbound,
  onCloseReportModal,
  onReportSubmit,
  onCloseInspectedChannel,
  onCloseInspectedCertificate,
  onDownloadCertificate,
  onCloseVaultNotice,
  onViewAdoptedFromNotice,
  onCloseConceptGuide,
  onSelectSponsorMode,
  onSelectSupporterMode,
  onCloseJasmineWizard,
  onSwitchWizardToGuidance,
  onJasmineWizardComplete,
  onCloseJasmineGuidance,
  onAddGuidanceNote,
}) => {
  const t = translations[lang];

  return (
    <>
      <OutboundNoticeModal
        publisher={activeOutboundPublisher}
        onClose={onCloseOutboundModal}
        onConfirm={onConfirmOutbound}
        isAr={isAr}
        title={t.outboundNoticeTitle}
        desc={t.outboundNoticeDesc}
        confirmText={t.confirmOutbound}
        cancelText={t.cancel}
      />

      <ReportModal
        isOpen={!!reportingPublisher}
        onClose={onCloseReportModal}
        publisher={reportingPublisher}
        lang={lang}
        onSubmitReport={onReportSubmit}
      />

      <IntegrityAuditModal
        channel={inspectedChannel}
        onClose={onCloseInspectedChannel}
        isAr={isAr}
        lang={lang}
      />

      <CertificatePreviewModal
        certificate={inspectedCertificate}
        onClose={onCloseInspectedCertificate}
        onDownload={onDownloadCertificate}
        isAr={isAr}
        lang={lang}
      />

      <VaultNoticeModal
        notice={vaultNoticeModal}
        onClose={onCloseVaultNotice}
        onViewAdopted={onViewAdoptedFromNotice}
        isAr={isAr}
        lang={lang}
      />

      <PortalEntryGuide
        isAr={isAr}
        lang={lang}
        isOpen={isConceptGuideOpen}
        onClose={onCloseConceptGuide}
        onSelectSponsorMode={() => {
          onSelectSponsorMode();
          onCloseConceptGuide();
        }}
        onSelectSupporterMode={() => {
          onSelectSupporterMode();
          onCloseConceptGuide();
        }}
        currentMode={isLoggedIn ? 'SPONSOR' : 'GUEST_SUPPORTER'}
      />

      <SupporterJasmineModals
        lang={lang}
        isLoggedIn={isLoggedIn}
        celebrityName={celebrityName}
        isJasmineWizardOpen={isJasmineWizardOpen}
        isJasmineGuidanceOpen={isJasmineGuidanceOpen}
        jasmineGuidanceNotes={jasmineGuidanceNotes}
        onCloseJasmineWizard={onCloseJasmineWizard}
        onSwitchWizardToGuidance={onSwitchWizardToGuidance}
        onJasmineWizardComplete={onJasmineWizardComplete}
        onCloseJasmineGuidance={onCloseJasmineGuidance}
        onAddGuidanceNote={onAddGuidanceNote}
      />
    </>
  );
});

SupporterPortalModalsLayer.displayName = 'SupporterPortalModalsLayer';
