const fs = require('fs');
let file = fs.readFileSync('src/components/SupportStopwatchWidget.tsx', 'utf-8');

file = file.replace(
  '            )}\n          </div>\n        </div>',
  '            )}\n          </div>\n          )}\n        </div>'
);

fs.writeFileSync('src/components/SupportStopwatchWidget.tsx', file);
