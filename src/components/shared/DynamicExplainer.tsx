import React from 'react';
import type { Language } from '../../types';
import { AdoptedChannelSupport, AdoptionDurationPolicy } from '../../services/jasmineService';
import { formatI18nTemplate, resolveUiLang } from '../../lib/i18n/bundles/bundle3a/domainGeoLabels';
import { getTimeLocaleForLang } from '../../lib/i18n/bundles/bundle3a/headerNavLabels';
import { getBundle3bJasmine } from '../../lib/i18n/bundles/bundle3b';

export interface DynamicExplainerProps {
  channelName: string;
  supportTypes?: AdoptedChannelSupport['supportTypes'];
  durationPolicy?: AdoptionDurationPolicy;
  lang?: Language;
  isAr?: boolean;
}

export const DynamicExplainer: React.FC<DynamicExplainerProps> = ({
  channelName,
  supportTypes,
  durationPolicy,
  lang,
  isAr = true,
}) => {
  if (!supportTypes && !durationPolicy) return null;

  const resolvedLang = resolveUiLang(lang, isAr);
  const j = getBundle3bJasmine(resolvedLang);
  const targetCountText = (durationPolicy?.subscriberTargetCount ?? 0).toLocaleString(
    getTimeLocaleForLang(resolvedLang)
  );

  return (
    <div className="mt-3 p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-500/20 text-xs text-emerald-900 dark:text-emerald-200/90 leading-relaxed">
      <div className="font-semibold mb-1 text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
        <span>💡</span> {j.deVisionPrefix} ({channelName}):
      </div>

      {supportTypes && (
        <ul className="list-disc list-inside space-y-1 opacity-90 text-[11px]">
          {supportTypes.isGodfather && (
            <li>
              <b>{j.deGodfatherLabel}</b> {j.deGodfatherDesc}
            </li>
          )}
          {supportTypes.isOrientation && (
            <li>
              <b>{j.deOrientationLabel}</b> {j.deOrientationDesc}
            </li>
          )}
          {supportTypes.isMentorship && (
            <li>
              <b>{j.deMentorshipLabel}</b> {j.deMentorshipDesc}
            </li>
          )}
          {supportTypes.isCoCreation && (
            <li>
              <b>{j.deCoCreationLabel}</b> {j.deCoCreationDesc}
            </li>
          )}
        </ul>
      )}

      {durationPolicy && (
        <div className="mt-2 pt-2 border-t border-emerald-200 dark:border-emerald-500/10 text-emerald-800 dark:text-emerald-300 text-[11px]">
          <b>{j.deDurationCapLabel} </b>
          {durationPolicy.type === 'SUBSCRIBER_TARGET' && (
            <span>
              {formatI18nTemplate(j.deSubscriberTargetTpl, { count: targetCountText })}
            </span>
          )}
          {durationPolicy.type === 'TIME_BOUND' && (
            <span>
              {formatI18nTemplate(j.deTimeBoundTpl, { months: durationPolicy.durationMonths ?? 3 })}
            </span>
          )}
          {durationPolicy.type === 'MILESTONE_BASED' && (
            <span>
              {formatI18nTemplate(j.deMilestoneBasedTpl, {
                milestone: durationPolicy.milestoneDescription || j.s2DefaultMilestone,
              })}
            </span>
          )}
          {durationPolicy.type === 'PERMANENT' && <span>{j.dePermanentDesc}</span>}
        </div>
      )}
    </div>
  );
};
