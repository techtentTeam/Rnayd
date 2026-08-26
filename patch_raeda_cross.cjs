const fs = require('fs');
let file = fs.readFileSync('src/components/RaedaSectorView.tsx', 'utf-8');

if (!file.includes('sectorInterconnector.navigateCrossSector')) {
  file = file.replace(
    "import { RaedaSuccessArchive, Language } from '../types';",
    "import { RaedaSuccessArchive, Language } from '../types';\nimport { sectorInterconnector } from '../services/sectorInterconnector';"
  );
  
  file = file.replace(
    /interface RaedaSectorViewProps \{/,
    "interface RaedaSectorViewProps {\n  setCurrentTab?: (tab: string) => void;"
  );

  file = file.replace(
    /export const RaedaSectorView: React\.FC<RaedaSectorViewProps> = \(\{ archives, lang \}\) => \{/,
    "export const RaedaSectorView: React.FC<RaedaSectorViewProps> = ({ archives, lang, setCurrentTab }) => {"
  );

  const newButton = `
              <div className="flex gap-2">
                <a
                  href={archive.externalUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 flex items-center justify-center gap-2 bg-amber-900/40 hover:bg-amber-800/50 text-amber-300 text-xs font-bold py-2.5 rounded-xl border border-amber-700/30 transition"
                >
                  <span>{lang === 'ar' ? 'استعراض الإرث الرقمي' : 'Explore Digital Legacy'}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                {setCurrentTab && (
                  <button
                    onClick={() => sectorInterconnector.navigateCrossSector({ sourceSector: 'raeda', targetTab: 'core', contextData: { focusPublisher: archive.publisherName } }, setCurrentTab)}
                    className="flex items-center justify-center gap-1.5 px-3 bg-amber-900/30 hover:bg-amber-800 text-amber-100 text-xs font-bold rounded-xl border border-amber-700/50 transition"
                    title={lang === 'ar' ? 'فحص عبر المنصة المركزية' : 'Inspect via Core Platform'}
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
  `;

  file = file.replace(
    /<a\s+href=\{archive\.externalUrl\}[\s\S]*?<\/a>/,
    newButton
  );

  fs.writeFileSync('src/components/RaedaSectorView.tsx', file);
  console.log("RaedaSectorView.tsx patched with cross-sector routing.");
}
