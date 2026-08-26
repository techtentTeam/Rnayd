const fs = require('fs');
let file = fs.readFileSync('src/components/DalalSectorView.tsx', 'utf-8');

if (!file.includes('sectorInterconnector.navigateCrossSector')) {
  file = file.replace(
    "import { DalalTransitionChannel, Language } from '../types';",
    "import { DalalTransitionChannel, Language } from '../types';\nimport { sectorInterconnector } from '../services/sectorInterconnector';"
  );
  
  file = file.replace(
    /interface DalalSectorViewProps \{/,
    "interface DalalSectorViewProps {\n  setCurrentTab?: (tab: string) => void;"
  );

  file = file.replace(
    /export const DalalSectorView: React\.FC<DalalSectorViewProps> = \(\{ channels, lang \}\) => \{/,
    "export const DalalSectorView: React.FC<DalalSectorViewProps> = ({ channels, lang, setCurrentTab }) => {"
  );

  const newButton = `
              <div className="flex gap-2">
                <a
                  href={channel.externalUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-teal-300 text-xs font-bold py-2.5 rounded-xl border border-slate-700 transition"
                >
                  <span>{lang === 'ar' ? 'مساندة القناة للانتقال' : 'Support Channel Stabilization'}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                {setCurrentTab && (
                  <button
                    onClick={() => sectorInterconnector.navigateCrossSector({ sourceSector: 'dalal', targetTab: 'core', contextData: { focusPublisher: channel.publisherName } }, setCurrentTab)}
                    className="flex items-center justify-center gap-1.5 px-3 bg-teal-900/50 hover:bg-teal-800 text-teal-100 text-xs font-bold rounded-xl border border-teal-700/50 transition"
                    title={lang === 'ar' ? 'فحص عبر المنصة المركزية' : 'Inspect via Core Platform'}
                  >
                    <Target className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
  `;

  file = file.replace(
    /<a\s+href=\{channel\.externalUrl\}[\s\S]*?<\/a>/,
    newButton
  );

  fs.writeFileSync('src/components/DalalSectorView.tsx', file);
  console.log("DalalSectorView.tsx patched with cross-sector routing.");
}
