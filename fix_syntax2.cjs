const fs = require('fs');
let file = fs.readFileSync('src/components/SupportStopwatchWidget.tsx', 'utf-8');

const target = `            )}
          </div>
        </div>
        {/* Live Timer Counter Card */}`;

const replacement = `            )}
          </div>
          )}
        </div>
        {/* Live Timer Counter Card */}`;

file = file.replace(target, replacement);
fs.writeFileSync('src/components/SupportStopwatchWidget.tsx', file);
