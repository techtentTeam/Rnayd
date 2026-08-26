const fs = require('fs');
let file = fs.readFileSync('src/components/Header.tsx', 'utf-8');

const buttonToMove = `              <button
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

// Remove it from current location
file = file.replace(buttonToMove, '');

// Insert it between core and publisher
const targetLocation = `              <button
                onClick={() => setCurrentTab('publisher')}`;

file = file.replace(targetLocation, buttonToMove + targetLocation);

fs.writeFileSync('src/components/Header.tsx', file);
