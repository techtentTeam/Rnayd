const fs = require('fs');
let file = fs.readFileSync('src/components/SupporterPortalView.tsx', 'utf-8');

const targetButton = `<button
              type="button"
              onClick={setSponsorMode}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black text-xs transition flex items-center justify-center gap-2 cursor-pointer shadow-lg shrink-0 min-h-[44px]"
            >
              <Zap className="w-4 h-4 text-slate-950" />
              <span>{isAr ? 'دخول مباشر لقمرة الداعم للتطوير' : 'Bypass into Supporter Cockpit'}</span>
            </button>`;

const newButton = `<button
              type="button"
              onClick={setSponsorMode}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-cyan-500/50 hover:border-cyan-400 font-black text-xs transition flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_10px_rgba(34,211,238,0.3)] shrink-0 min-h-[44px]"
            >
              <Zap className="w-4 h-4 text-cyan-400 animate-pulse drop-shadow-[0_0_5px_rgba(34,211,238,0.5)]" />
              <span className="text-yellow-400 drop-shadow-[0_0_5px_rgba(250,204,21,0.5)]">{isAr ? 'دخول مباشر لقمرة الداعم للتطوير' : 'Bypass into Supporter Cockpit'}</span>
            </button>`;

file = file.replace(targetButton, newButton);
fs.writeFileSync('src/components/SupporterPortalView.tsx', file);
console.log("Patched SupporterPortalView.tsx");
