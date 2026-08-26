const fs = require('fs');
let file = fs.readFileSync('src/components/SupportStopwatchWidget.tsx', 'utf-8');
if(file.includes('ArrowIcon className="w-4 h-4"')) {
  // ArrowIcon is used at the bottom.
}
