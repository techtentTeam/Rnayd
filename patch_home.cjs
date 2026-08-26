const fs = require('fs');
let file = fs.readFileSync('src/components/HomeScreenView.tsx', 'utf-8');

file = file.replace(
  '        supportedChannelsCount={totalVisitsCount}\n      />',
  '        supportedChannelsCount={totalVisitsCount}\n        onRegisterClick={() => onNavigateTab(\'contentSupporterRegister\')}\n      />'
);

fs.writeFileSync('src/components/HomeScreenView.tsx', file);
