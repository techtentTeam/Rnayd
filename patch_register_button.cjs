const fs = require('fs');
let file = fs.readFileSync('src/components/SupporterPortal/SupporterRegistrationEntry.tsx', 'utf-8');

const targetButtonRegex = /<button\s+type="submit"\s+disabled=\{isSubmitting\}\s+className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-xs transition flex items-center justify-center gap-2 cursor-pointer shadow-lg min-h-\[44px\]"\s*>\s*<Crown className="w-4 h-4" \/>\s*<span>/m;

const newButton = `<button
                type="submit"
                disabled={isSubmitting}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-cyan-500/50 hover:border-cyan-400 font-black text-xs transition flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_10px_rgba(34,211,238,0.3)] min-h-[44px]"
              >
                <Crown className="w-4 h-4 text-cyan-400 animate-pulse drop-shadow-[0_0_5px_rgba(34,211,238,0.5)]" />
                <span className="text-yellow-400 drop-shadow-[0_0_5px_rgba(250,204,21,0.5)]">`;

file = file.replace(targetButtonRegex, newButton);
fs.writeFileSync('src/components/SupporterPortal/SupporterRegistrationEntry.tsx', file);
console.log("Patched SupporterRegistrationEntry.tsx");
