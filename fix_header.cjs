const fs = require('fs');
let file = fs.readFileSync('src/components/Header.tsx', 'utf-8');

const target = `              </button>
              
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

const replacement = `              </button>`;

file = file.replace(target, replacement);
fs.writeFileSync('src/components/Header.tsx', file);
