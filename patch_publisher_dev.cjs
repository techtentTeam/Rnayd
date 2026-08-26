const fs = require('fs');
let file = fs.readFileSync('src/components/PublisherPortalView.tsx', 'utf-8');

const targetRegex = /<button\s+type="button"\s+onClick=\{\(\) => setShowOwnerDevModal\(true\)\}\s+className="px-4 py-3 rounded-xl text-xs font-black bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-yellow-400 transition shadow-xl flex items-center justify-center gap-2 cursor-pointer touch-manipulation min-h-\[44px\] active:scale-95 border border-amber-300"\s+title=\{isAr \? 'فتح نافذة الدخول الفوري لمالك المشروع للتسهيل والتطوير' : 'Dev Owner Quick Login'\}\s*>\s*<Crown className="w-4 h-4 text-slate-950 shrink-0 animate-bounce" \/>\s*<span>\{isAr \? 'دخول مالك المشروع \(تطوير\)' : 'Owner Dev Login'\}<\/span>\s*<span className="text-\[9px\] bg-slate-950 text-amber-300 px-1\.5 py-0\.5 rounded font-mono border border-amber-400\/40">DEV<\/span>\s*<\/button>/m;

const newButton = `<button
              type="button"
              onClick={() => setShowOwnerDevModal(true)}
              className="px-4 py-3 rounded-xl text-xs font-black bg-slate-900 hover:bg-slate-800 border border-cyan-500/50 hover:border-cyan-400 transition shadow-[0_0_10px_rgba(34,211,238,0.3)] flex items-center justify-center gap-2 cursor-pointer touch-manipulation min-h-[44px] active:scale-95"
              title={isAr ? 'فتح نافذة الدخول الفوري لمالك المشروع للتسهيل والتطوير' : 'Dev Owner Quick Login'}
            >
              <Crown className="w-4 h-4 text-cyan-400 shrink-0 animate-pulse drop-shadow-[0_0_5px_rgba(34,211,238,0.5)]" />
              <span className="text-yellow-400 drop-shadow-[0_0_5px_rgba(250,204,21,0.5)]">{isAr ? 'دخول مالك المشروع (تطوير)' : 'Owner Dev Login'}</span>
              <span className="text-[9px] bg-slate-950 text-cyan-400 px-1.5 py-0.5 rounded font-mono border border-cyan-500/50 shadow-[0_0_5px_rgba(34,211,238,0.3)]">DEV</span>
            </button>`;

file = file.replace(targetRegex, newButton);
fs.writeFileSync('src/components/PublisherPortalView.tsx', file);
