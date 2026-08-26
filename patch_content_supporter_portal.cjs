const fs = require('fs');
let file = fs.readFileSync('src/components/ContentSupporterPortalView.tsx', 'utf-8');

file = file.replace(
  "import { SupportStopwatchWidget } from './SupportStopwatchWidget';",
  "import { SupportStopwatchWidget } from './SupportStopwatchWidget';\nimport { ContentSupporterDashboard } from './ContentSupporterDashboard';\nimport { Publisher } from '../types';"
);

file = file.replace(
  "interface ContentSupporterPortalViewProps {\n  lang: Language;\n}",
  "interface ContentSupporterPortalViewProps {\n  lang: Language;\n  publishers: Publisher[];\n}"
);

file = file.replace(
  "export const ContentSupporterPortalView: React.FC<ContentSupporterPortalViewProps> = ({ lang }) => {",
  "export const ContentSupporterPortalView: React.FC<ContentSupporterPortalViewProps> = ({ lang, publishers }) => {"
);

const dashboardInjection = `
      {/* Content Supporter Dashboard (Current Recommendations & Governance) */}
      <ContentSupporterDashboard publishers={publishers} lang={lang} />
    </div>
  );
};
`;

file = file.replace(
  "      </div>\n    </div>\n  );\n};",
  "      </div>\n" + dashboardInjection
);

fs.writeFileSync('src/components/ContentSupporterPortalView.tsx', file);
