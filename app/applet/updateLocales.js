const fs = require('fs');
const path = 'src/lib/i18n/locales/';
const files = fs.readdirSync(path).filter(f => f.endsWith('.ts') && f !== 'index.ts' && f !== 'ar.ts' && f !== 'en.ts');

const additions = `  // Publisher Login Form
  publisherLoginTitle: 'Publisher Account Login',
  loginIdentifierLabel: 'Registered Email or Channel Name',
  loginIdentifierPlaceholder: 'e.g. contact@gaza-relief.org or channel name',
  loginAccessCodeLabel: 'Access Code / Verification Token (Optional)',
  loginAccessCodePlaceholder: '••••••••',
  confirmLoginBtn: 'Confirm Login',
  devBypassTitle: 'Project Owner Dev Bypass',
  devBypassDesc: 'Instantly bypass authentication and enter as System Owner for rapid testing:',
  instantOwnerLoginBtn: 'Instant Owner Login',
  closeBtn: 'Close',
  cancelBtn: 'Cancel',
};`;

for (const file of files) {
  let content = fs.readFileSync(path + file, 'utf8');
  content = content.replace(/};\s*$/, additions + '\n');
  fs.writeFileSync(path + file, content);
  console.log('Updated ' + file);
}
