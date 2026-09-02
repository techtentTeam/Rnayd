import React from 'react';
import { Sparkles } from 'lucide-react';


interface StageItem {
  key: string;
  title: string;
  desc: string;
}

interface PublisherLifecyclePipelineProps {
  lifecycleTitle: string;
  stages: StageItem[];
}

export const PublisherLifecyclePipeline: React.FC<PublisherLifecyclePipelineProps> = ({
  lifecycleTitle,
  stages,
}) => {
  return (
    <div
      id="publisher-lifecycle-pipeline"
      className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-lg"
    >
      <h3 className="text-sm font-bold text-white flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-emerald-400" />
        <span>{lifecycleTitle}</span>
      </h3>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
        {stages.map((stg, idx) => (
          <div
            key={stg.key}
            className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-center space-y-1 hover:border-emerald-500/40 transition relative group"
          >
            <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-300 font-bold text-xs flex items-center justify-center mx-auto">
              {idx + 1}
            </span>
            <h4 className="text-[11px] font-bold text-slate-200 mt-1 line-clamp-1">{stg.title}</h4>
            <p className="text-[10px] text-slate-500 line-clamp-2">{stg.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
