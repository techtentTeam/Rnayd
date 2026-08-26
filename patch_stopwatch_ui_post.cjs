const fs = require('fs');
let file = fs.readFileSync('src/components/SupportStopwatchWidget.tsx', 'utf-8');

// 1. Add hideRegisterPrompt & onRegisterClick to props
file = file.replace(
  'interface SupportStopwatchWidgetProps {',
  'interface SupportStopwatchWidgetProps {\n  hideRegisterPrompt?: boolean;\n  onRegisterClick?: () => void;'
);

file = file.replace(
  '  supportedChannelsCount = 0,\n}) => {',
  '  supportedChannelsCount = 0,\n  hideRegisterPrompt = false,\n  onRegisterClick,\n}) => {'
);

// 2. We need a way to detect session completion.
// The best way is to monitor `completedSessions`. When it changes, if not hideRegisterPrompt, show post-session.
// We can use a new state: `showPostSessionPrompt`
const stateInjection = `  const { calculatedViews, badgeTitle, badgeIcon, progressToNextBadge } = useSupporterBadges(totalDonatedMinutes, completedSessions, supportedChannelsCount, isAr);
  const [showPostSessionPrompt, setShowPostSessionPrompt] = useState(false);
  const prevCompletedRef = React.useRef(completedSessions);
  
  React.useEffect(() => {
    if (completedSessions > prevCompletedRef.current) {
      if (!hideRegisterPrompt) {
        setShowPostSessionPrompt(true);
      }
      prevCompletedRef.current = completedSessions;
    }
  }, [completedSessions, hideRegisterPrompt]);
`;
file = file.replace('  const { calculatedViews, badgeTitle, badgeIcon, progressToNextBadge } = useSupporterBadges(totalDonatedMinutes, completedSessions, supportedChannelsCount, isAr);', stateInjection);

// 3. Inject the post-session prompt inside the Title & Philosophy Header
const promptInjection = `          {/* Progressive Disclosure UI */}
          {showPostSessionPrompt ? (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="mt-4 p-4 rounded-2xl bg-emerald-900/40 border border-emerald-500/30 text-center flex flex-col items-center">
              <h3 className="text-sm font-bold text-emerald-400 mb-2">
                {isAr ? 'شكراً لدعمك الإنساني!' : 'Thank you for your support!'}
              </h3>
              <p className="text-[11px] text-slate-300 mb-4 max-w-sm">
                {isAr ? 'هل ترغب بفتح حساب "داعم محتوى" لتتبع أثرك واستقبال ترشيحات مستمرة؟ (حساب مجاني تماماً)' : 'Do you want to create a "Content Supporter" account to track your impact?'}
              </p>
              <div className="flex gap-2 w-full max-w-xs">
                <button onClick={() => { setShowPostSessionPrompt(false); if(onRegisterClick) onRegisterClick(); }} className="flex-1 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition cursor-pointer">
                  {isAr ? 'نعم، أنشئ حساب' : 'Yes, Create'}
                </button>
                <button onClick={() => setShowPostSessionPrompt(false)} className="flex-1 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition cursor-pointer">
                  {isAr ? 'لاحقاً' : 'Later'}
                </button>
              </div>
            </motion.div>
          ) : (
            <div className="pt-2 min-h-[100px] flex flex-col justify-center">`;

file = file.replace('          {/* Progressive Disclosure UI */}\n          <div className="pt-2 min-h-[100px] flex flex-col justify-center">', promptInjection);

// close the div
file = file.replace('            {step === \'RECOMMENDATION\' && (', '            {step === \'RECOMMENDATION\' && (');
// wait, I need to close the ternary `) : (` correctly. It ends after the `<div className="pt-2 min-h-[100px]...` block.
// The block ends at `</div>` right before `</div>        {/* Live Timer Counter Card */}`

file = file.replace(
  '            )}\n          </div>\n        </div>\n        {/* Live Timer Counter Card */}',
  '            )}\n          </div>\n          )}\n        </div>\n        {/* Live Timer Counter Card */}'
);

fs.writeFileSync('src/components/SupportStopwatchWidget.tsx', file);
