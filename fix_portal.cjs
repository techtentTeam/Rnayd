const fs = require('fs');
let file = fs.readFileSync('src/components/ContentSupporterPortalView.tsx', 'utf-8');

// Replace remaining </motion.div> at the end with just closing divs.
file = file.replace(/<\/motion\.div>\s*<\/div>\s*<\/div>\s*\);\s*};\s*$/g, '</div>\n    </div>\n  );\n};\n');
fs.writeFileSync('src/components/ContentSupporterPortalView.tsx', file);
