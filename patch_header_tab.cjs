const fs = require('fs');
let file = fs.readFileSync('src/components/Header.tsx', 'utf-8');

const supporterTab = `              <button
                onClick={() => setCurrentTab('supporter')}
                className={\`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl transition whitespace-nowrap \${
                  currentTab === 'supporter'
                    ? 'bg-blue-500/20 text-blue-300 border border-blue-500/40 font-bold shadow-sm'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }\`}
              >
                <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
                <span>{isAr ? 'بوابة التبني' : 'Supporter Portal'}</span>
              </button>`;

const newTabs = supporterTab + `
              {role === 'CONTENT_SUPPORTER' && (
                <button
                  onClick={() => setCurrentTab('contentSupporter')}
                  className={\`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl transition whitespace-nowrap \${
                    currentTab === 'contentSupporter'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold shadow-sm'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }\`}
                >
                  <Award className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{isAr ? 'بوابة داعم محتوى' : 'Content Supporter'}</span>
                </button>
              )}`;

file = file.replace(supporterTab, newTabs);

fs.writeFileSync('src/components/Header.tsx', file);
