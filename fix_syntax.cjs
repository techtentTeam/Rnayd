const fs = require('fs');
let file = fs.readFileSync('src/components/SupportStopwatchWidget.tsx', 'utf-8');

file = file.replace(
  '              </motion.div>\n            )}\n          </div>\n        </div>\n        {/* Live Timer Counter Card */}',
  '              </motion.div>\n            )}\n          </div>\n          )}\n        </div>\n        {/* Live Timer Counter Card */}'
);

fs.writeFileSync('src/components/SupportStopwatchWidget.tsx', file);
