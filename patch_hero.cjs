const fs = require('fs');
let file = fs.readFileSync('src/components/HomeScreenView.tsx', 'utf-8');

file = file.replace(
  '<h1 id="main-hero-title" className="text-xl md:text-3xl lg:text-4xl font-black text-white tracking-tight leading-snug">',
  '<h1 id="main-hero-title" className="text-xl md:text-3xl lg:text-4xl font-black tracking-tight leading-snug bg-gradient-to-r from-yellow-400 to-cyan-400 bg-clip-text text-transparent drop-shadow-[0_0_10px_rgba(250,204,21,0.6)] animate-pulse flex items-center justify-center gap-2">\n<Sparkles className="w-8 h-8 text-yellow-400 animate-bounce" />'
);

// Add Sparkles import if not present
if (!file.includes('Sparkles')) {
  file = file.replace("} from 'lucide-react';", "  Sparkles,\n} from 'lucide-react';");
}

fs.writeFileSync('src/components/HomeScreenView.tsx', file);
