const fs = require('fs');
let file = fs.readFileSync('src/components/PublisherPortalView.tsx', 'utf-8');

file = file.replace(
  /<UserPlus className="w-4 h-4 text-slate-950 shrink-0" \/>/,
  '<UserPlus className="w-4 h-4 text-cyan-400 shrink-0 animate-pulse drop-shadow-[0_0_5px_rgba(34,211,238,0.5)]" />'
);

fs.writeFileSync('src/components/PublisherPortalView.tsx', file);
