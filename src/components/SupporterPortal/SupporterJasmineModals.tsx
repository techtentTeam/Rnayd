import React from 'react';
import { ArrowLeft, ArrowRight, Sparkles, XIcon } from 'lucide-react';
import { Language } from '../../types';
import { isRTL } from '../../lib/i18n';
import { getBundle3bSupporter } from '../../lib/i18n/bundles/bundle3b';
import type { JasmineOnboardingData } from '../JasmineOnboardingWizard';
import { JasmineOneWayGuidanceModal } from '../JasmineOneWayGuidanceModal';
import { OneWayGuidanceNote } from '../../services/jasmineService';

const JasmineOnboardingWizard = React.lazy(() =>
  import('../JasmineOnboardingWizard').then((module) => ({
    default: module.JasmineOnboardingWizard,
  }))
);

interface SupporterJasmineModalsProps {
  lang: Language;
  isLoggedIn: boolean;
  celebrityName: string;
  isJasmineWizardOpen: boolean;
  isJasmineGuidanceOpen: boolean;
  jasmineGuidanceNotes: OneWayGuidanceNote[];
  onCloseJasmineWizard: () => void;
  onSwitchWizardToGuidance: () => void;
  onJasmineWizardComplete: (data: JasmineOnboardingData) => void;
  onCloseJasmineGuidance: () => void;
  onAddGuidanceNote: (note: OneWayGuidanceNote) => void;
}

export const SupporterJasmineModals: React.FC<SupporterJasmineModalsProps> = React.memo(({
  lang,
  isLoggedIn,
  celebrityName,
  isJasmineWizardOpen,
  isJasmineGuidanceOpen,
  jasmineGuidanceNotes,
  onCloseJasmineWizard,
  onSwitchWizardToGuidance,
  onJasmineWizardComplete,
  onCloseJasmineGuidance,
  onAddGuidanceNote,
}) => {
  const rtl = isRTL(lang);
  const s = getBundle3bSupporter(lang);

  return (
    <>
      {isJasmineWizardOpen && (
        <React.Suspense
          fallback={
            <div className="fixed inset-0 z-50 bg-slate-900/50 dark:bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4">
              <div className="text-amber-700 dark:text-amber-400 font-bold text-sm flex items-center gap-3 bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-500/40 px-6 py-4 rounded-2xl shadow-2xl">
                <Sparkles className="w-5 h-5 animate-spin text-amber-600 dark:text-amber-400" />
                <span>{s.pvLoadingWizard}</span>
              </div>
            </div>
          }
        >
          <div className="fixed inset-0 z-50 bg-slate-900/50 dark:bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-0 sm:p-4 overflow-y-auto animate-fade-in">
            <div className="bg-[#FAF8F4] dark:bg-slate-950 border border-amber-300 dark:border-amber-500/40 sm:rounded-3xl w-full max-w-4xl min-h-screen sm:min-h-0 p-3 sm:p-6 shadow-2xl relative my-auto">
              <div className="flex items-center justify-between mb-2">
                <button
                  type="button"
                  onClick={onCloseJasmineWizard}
                  className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-amber-800 dark:text-amber-300 bg-white dark:bg-slate-900 hover:bg-amber-50 dark:hover:bg-slate-800 rounded-xl border border-amber-300 dark:border-amber-500/30 transition cursor-pointer min-h-[40px] shadow-sm active:scale-95 touch-manipulation"
                >
                  {rtl ? (
                    <ArrowRight className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  ) : (
                    <ArrowLeft className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  )}
                  <span>{s.pvBackBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={onCloseJasmineWizard}
                  className="p-2 text-slate-950 bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] rounded-full border border-[#5E9639]/60 dark:border-[#7FBC56]/50 transition cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
                  title={s.pvCloseBtn}
                >
                  <XIcon className="w-5 h-5 text-slate-950" />
                </button>
              </div>

              <JasmineOnboardingWizard
                lang={lang}
                isAccountVerified={isLoggedIn}
                onClose={onCloseJasmineWizard}
                onOpenGuidance={onSwitchWizardToGuidance}
                onComplete={onJasmineWizardComplete}
              />
            </div>
          </div>
        </React.Suspense>
      )}

      {isJasmineGuidanceOpen && (
        <JasmineOneWayGuidanceModal
          lang={lang}
          celebrityName={celebrityName}
          celebrityId="jas-supporter-01"
          guidanceNotes={jasmineGuidanceNotes}
          onClose={onCloseJasmineGuidance}
          onAddGuidanceNote={onAddGuidanceNote}
        />
      )}
    </>
  );
});

SupporterJasmineModals.displayName = 'SupporterJasmineModals';
