const fs = require('fs');
let file = fs.readFileSync('src/components/admin/AdminGatekeeper.tsx', 'utf-8');

const targetRegex = /<button\s+type="submit"\s+className="w-full mt-2 flex items-center justify-center gap-2 bg-gradient-to-r from-rose-600 via-red-600 to-rose-700 hover:from-rose-500 hover:to-red-600 text-white font-black py-4 px-6 rounded-2xl shadow-xl shadow-rose-950\/60 text-sm transition transform active:scale-98 border border-rose-400\/30 cursor-pointer"\s*>\s*<LogIn className="w-5 h-5 text-white" \/>\s*<span>الدخول الفوري والمباشر إلى غرفة العمليات \(نقرة زر واحدة للتطوير\)<\/span>\s*<\/button>/m;

const newButton = `<button
            type="submit"
            className="w-full mt-2 flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 font-black py-4 px-6 rounded-2xl text-sm transition transform active:scale-98 border border-cyan-500/50 hover:border-cyan-400 cursor-pointer shadow-[0_0_10px_rgba(34,211,238,0.3)]"
          >
            <LogIn className="w-5 h-5 text-cyan-400 animate-pulse drop-shadow-[0_0_5px_rgba(34,211,238,0.5)]" />
            <span className="text-yellow-400 drop-shadow-[0_0_5px_rgba(250,204,21,0.5)]">الدخول الفوري والمباشر إلى غرفة العمليات (نقرة زر واحدة للتطوير)</span>
          </button>`;

file = file.replace(targetRegex, newButton);
fs.writeFileSync('src/components/admin/AdminGatekeeper.tsx', file);
