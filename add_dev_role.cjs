const fs = require('fs');
let file = fs.readFileSync('src/components/Header.tsx', 'utf-8');

const target = `              <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 rounded-xl px-2 py-1">
                <Globe className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <select`;

const replacement = `              {/* Dev Mode Role Bypass */}
              <button
                onClick={() => {
                  if (role !== 'CONTENT_SUPPORTER') {
                    setRole('CONTENT_SUPPORTER');
                    setCurrentTab('contentSupporter');
                  } else {
                    setRole('GUEST');
                    setCurrentTab('home');
                  }
                }}
                className="px-2 py-1.5 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 shadow-sm bg-purple-900/50 text-purple-300 border-purple-500/40 hover:bg-purple-800/50"
                title="Dev Mode Bypass"
              >
                <span>🛠️ {role === 'CONTENT_SUPPORTER' ? 'Exit Dev' : 'Dev: Content Supporter'}</span>
              </button>
              
              <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 rounded-xl px-2 py-1">
                <Globe className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <select`;

file = file.replace(target, replacement);
fs.writeFileSync('src/components/Header.tsx', file);
