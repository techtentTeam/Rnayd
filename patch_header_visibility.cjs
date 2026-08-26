const fs = require('fs');
let file = fs.readFileSync('src/components/Header.tsx', 'utf-8');

// 1. Remove the old restricted contentSupporter button
const oldButtonMatch = file.match(/\{\s*role === 'CONTENT_SUPPORTER' && \([\s\S]*?\)\s*\}/);
if (oldButtonMatch) {
  file = file.replace(oldButtonMatch[0], '');
}

// 2. Insert the new universal contentSupporter button right after Home
const universalButton = `
              <button
                onClick={() => setCurrentTab(role === 'CONTENT_SUPPORTER' ? 'contentSupporter' : 'contentSupporterRegister')}
                className={\`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl transition whitespace-nowrap \${
                  currentTab === 'contentSupporter' || currentTab === 'contentSupporterRegister'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold shadow-sm'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }\`}
              >
                <Award className="w-3.5 h-3.5 text-emerald-400" />
                <span>{isAr ? 'داعم محتوى' : 'Content Supporter'}</span>
              </button>
`;

file = file.replace(
  "<span>{isAr ? 'الرئيسية' : 'Home'}</span>\n              </button>",
  "<span>{isAr ? 'الرئيسية' : 'Home'}</span>\n              </button>" + universalButton
);

fs.writeFileSync('src/components/Header.tsx', file);
