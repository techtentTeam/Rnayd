const fs = require('fs');
let file = fs.readFileSync('src/components/SupportStopwatchWidget.tsx', 'utf-8');

file = file.replace(
  "import { useSupporterBadges } from '../hooks/useSupporterBadges';",
  "import { useSupporterBadges } from '../hooks/useSupporterBadges';\nimport { useState } from 'react';\nimport { useRecommendationEngine } from '../hooks/useRecommendationEngine';\nimport { MOCK_PUBLISHERS } from '../data/initialData';\nimport { CategoryType, Publisher } from '../types';\nimport { Eye, UserPlus, ArrowRight, ArrowLeft } from 'lucide-react';"
);

file = file.replace(
  "  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;",
  `  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;
  const [step, setStep] = useState<'TIME' | 'CATEGORY' | 'RECOMMENDATION'>('TIME');
  const [selectedCategory, setSelectedCategory] = useState<CategoryType | null>(null);
  
  const getRecommendation = useRecommendationEngine(MOCK_PUBLISHERS);
  const [recommendations, setRecommendations] = useState<{ watchTimeRecommendation: Publisher | null, subscribersRecommendation: Publisher | null }>({ watchTimeRecommendation: null, subscribersRecommendation: null });

  const handleSelectMinutesWithStep = (mins: number) => {
    handleSelectMinutes(mins);
    setStep('CATEGORY');
  };

  const handleSelectCategory = (category: CategoryType) => {
    setSelectedCategory(category);
    setRecommendations(getRecommendation(category));
    setStep('RECOMMENDATION');
  };

  const handleStartSession = (publisherId: string) => {
    if (!isRunning) handleToggleTimer();
    if (onOpenChannel) onOpenChannel(publisherId);
  };
`
);

// We replace the minutes selection mapping to use handleSelectMinutesWithStep
file = file.replace(
  'onClick={() => handleSelectMinutes(mins)}',
  'onClick={() => handleSelectMinutesWithStep(mins)}'
);

// We need to inject the progressive disclosure UI instead of just minutes selection
const targetChips = `          {/* Preset Minute Chips */}
          <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-2">
            {[5, 10, 15, 20, 30].map((mins) => (
              <button
                key={mins}
                type="button"
                onClick={() => handleSelectMinutesWithStep(mins)}
                className={\`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition cursor-pointer min-h-[36px] \${
                  selectedMinutes === mins && !isRunning
                    ? 'bg-emerald-500 text-slate-950 font-black shadow-md'
                    : 'bg-slate-950 text-slate-300 hover:bg-slate-800 border border-slate-800'
                }\`}
              >
                {mins} {isAr ? 'دقائق' : 'Mins'}
              </button>
            ))}
          </div>`;

const newChips = `          {/* Progressive Disclosure UI */}
          <div className="pt-2 min-h-[100px] flex flex-col justify-center">
            {step === 'TIME' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-wrap items-center justify-center lg:justify-start gap-2">
                {[5, 10, 15, 20, 30].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => handleSelectMinutesWithStep(mins)}
                    className={\`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition cursor-pointer min-h-[36px] \${
                      selectedMinutes === mins && !isRunning
                        ? 'bg-emerald-500 text-slate-950 font-black shadow-md'
                        : 'bg-slate-950 text-slate-300 hover:bg-slate-800 border border-slate-800'
                    }\`}
                  >
                    {mins} {isAr ? 'دقائق' : 'Mins'}
                  </button>
                ))}
              </motion.div>
            )}

            {step === 'CATEGORY' && (
              <motion.div initial={{ opacity: 0, x: isAr ? -20 : 20 }} animate={{ opacity: 1, x: 0 }} className="flex flex-wrap items-center justify-center lg:justify-start gap-2">
                <div className="w-full text-[11px] text-slate-400 mb-1">{isAr ? 'اختر فئة الدعم:' : 'Select Support Category:'}</div>
                {['FIELD_REPORTING', 'RELIEF_AND_MEDICAL', 'SHELTER_AND_FOOD'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => handleSelectCategory(cat as CategoryType)}
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-900 border border-slate-700 text-slate-200 hover:bg-slate-800 hover:border-emerald-500/50 transition cursor-pointer"
                  >
                    {cat === 'FIELD_REPORTING' ? (isAr ? 'صحفي وميداني' : 'Field Reporting') : 
                     cat === 'RELIEF_AND_MEDICAL' ? (isAr ? 'إغاثي وطبي' : 'Relief & Medical') : 
                     (isAr ? 'إيواء وغذاء' : 'Shelter & Food')}
                  </button>
                ))}
                <button onClick={() => setStep('TIME')} className="px-2 py-2 text-xs text-slate-500 hover:text-slate-300">{isAr ? 'تراجع' : 'Back'}</button>
              </motion.div>
            )}

            {step === 'RECOMMENDATION' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="w-full flex flex-col gap-3">
                <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                  <span>{isAr ? 'تم الترشيح (خوارزمية العدالة):' : 'FairEngine Recommendations:'}</span>
                  <button onClick={() => setStep('CATEGORY')} className="text-emerald-400 hover:text-emerald-300">{isAr ? 'تغيير الفئة' : 'Change Category'}</button>
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                  {recommendations.watchTimeRecommendation && (
                    <button 
                      onClick={() => handleStartSession(recommendations.watchTimeRecommendation!.id)}
                      className="flex-1 text-right p-3 rounded-2xl bg-slate-900/80 border border-emerald-500/30 hover:bg-slate-800 hover:border-emerald-500/60 transition group cursor-pointer relative overflow-hidden"
                    >
                      <div className="absolute top-0 right-0 w-16 h-16 bg-emerald-500/5 rounded-bl-full pointer-events-none"></div>
                      <div className="flex items-start justify-between mb-2 relative z-10">
                        <div className="flex items-center gap-2">
                          <Eye className="w-4 h-4 text-emerald-400" />
                          <span className="text-[10px] font-bold text-emerald-400">{isAr ? 'دعم المشاهدات' : 'Watch Time Support'}</span>
                        </div>
                        <span className="text-[10px] font-mono text-slate-400">95%</span>
                      </div>
                      <h4 className="text-sm font-bold text-white mb-1 relative z-10 truncate">{recommendations.watchTimeRecommendation.name}</h4>
                      <p className="text-[10px] text-slate-400 relative z-10">{isAr ? 'على وشك تحقيق سقف المشاهدات' : 'Close to watch time threshold'}</p>
                    </button>
                  )}
                  {recommendations.subscribersRecommendation && (
                    <button 
                      onClick={() => handleStartSession(recommendations.subscribersRecommendation!.id)}
                      className="flex-1 text-right p-3 rounded-2xl bg-slate-900/80 border border-teal-500/30 hover:bg-slate-800 hover:border-teal-500/60 transition group cursor-pointer relative overflow-hidden"
                    >
                      <div className="absolute top-0 right-0 w-16 h-16 bg-teal-500/5 rounded-bl-full pointer-events-none"></div>
                      <div className="flex items-start justify-between mb-2 relative z-10">
                        <div className="flex items-center gap-2">
                          <UserPlus className="w-4 h-4 text-teal-400" />
                          <span className="text-[10px] font-bold text-teal-400">{isAr ? 'دعم الاشتراكات' : 'Subscriber Support'}</span>
                        </div>
                        <span className="text-[10px] font-mono text-slate-400">98%</span>
                      </div>
                      <h4 className="text-sm font-bold text-white mb-1 relative z-10 truncate">{recommendations.subscribersRecommendation.name}</h4>
                      <p className="text-[10px] text-slate-400 relative z-10">{isAr ? 'على وشك تحقيق سقف الاشتراكات' : 'Close to subscriber threshold'}</p>
                    </button>
                  )}
                </div>
              </motion.div>
            )}
          </div>`;

file = file.replace(targetChips, newChips);

fs.writeFileSync('src/components/SupportStopwatchWidget.tsx', file);
