import React from 'react';
import { User, HeartHandshake } from 'lucide-react';
import { PublisherEntityType } from '../../types';

interface PublisherEntityTypeSelectorProps {
  entityType: PublisherEntityType;
  onSelectEntityType: (type: PublisherEntityType) => void;
  isAr: boolean;
}

/**
 * PublisherEntityTypeSelector
 * Sovereign UI Component - Handles selection between Independent Creator and Humanitarian Initiative
 * Complies with Protocol 18 (Dumb UI) & Zero-Wasted-Pixel Law
 */
export const PublisherEntityTypeSelector: React.FC<PublisherEntityTypeSelectorProps> = ({
  entityType,
  onSelectEntityType,
  isAr,
}) => {
  return (
    <div
      id="publisher-entity-type-selector"
      className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3"
    >
      <label className="block text-xs font-bold text-slate-200">
        {isAr ? 'نوع الكيان ونموذج العمل الميداني *' : 'Entity Type & Field Model *'}
      </label>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => onSelectEntityType('INDIVIDUAL_CREATOR')}
          className={`p-3.5 rounded-xl border text-right transition cursor-pointer flex items-start gap-3 ${
            entityType === 'INDIVIDUAL_CREATOR'
              ? 'bg-emerald-950/60 border-emerald-500/60 shadow-lg shadow-emerald-500/10'
              : 'bg-slate-900/80 border-slate-800 hover:border-slate-700 text-slate-400'
          }`}
        >
          <div
            className={`p-2 rounded-lg shrink-0 ${
              entityType === 'INDIVIDUAL_CREATOR'
                ? 'bg-emerald-500 text-slate-950 font-bold'
                : 'bg-slate-800 text-slate-400'
            }`}
          >
            <User className="w-5 h-5" />
          </div>
          <div>
            <div
              className={`text-xs font-bold ${
                entityType === 'INDIVIDUAL_CREATOR' ? 'text-emerald-300' : 'text-slate-200'
              }`}
            >
              {isAr ? 'صانع محتوى فردي مستقل' : 'Independent Content Creator'}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
              {isAr
                ? 'سيرة يومية، إعلام مستقل، فن، تعليم، مهارات، ترفيه، ألعاب (تصنيف فئوي هرمي)'
                : 'Daily vlog, media, art, education, lifestyle, gaming (Hierarchical taxonomy)'}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onSelectEntityType('COLLECTIVE_VOLUNTEER_INITIATIVE')}
          className={`p-3.5 rounded-xl border text-right transition cursor-pointer flex items-start gap-3 ${
            entityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE'
              ? 'bg-teal-950/60 border-teal-500/60 shadow-lg shadow-teal-500/10'
              : 'bg-slate-900/80 border-slate-800 hover:border-slate-700 text-slate-400'
          }`}
        >
          <div
            className={`p-2 rounded-lg shrink-0 ${
              entityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE'
                ? 'bg-teal-400 text-slate-950 font-bold'
                : 'bg-slate-800 text-slate-400'
            }`}
          >
            <HeartHandshake className="w-5 h-5" />
          </div>
          <div>
            <div
              className={`text-xs font-bold ${
                entityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE' ? 'text-teal-300' : 'text-slate-200'
              }`}
            >
              {isAr ? 'مبادرة إنسانية وتطوعية' : 'Humanitarian & Volunteer Initiative'}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
              {isAr
                ? 'إغاثة، مطابخ، مياه، إيواء، صحة، كفالات، كوارث (تصنيف متعدد المحاور ومعجم ذكي)'
                : 'Relief, food, water, shelter, health, orphan care (Multi-axis & Semantic Lexicon)'}
            </div>
          </div>
        </button>
      </div>
    </div>
  );
};
