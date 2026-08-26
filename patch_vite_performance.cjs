const fs = require('fs');
let config = fs.readFileSync('vite.config.ts', 'utf-8');

const buildConfig = `
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules')) {
              if (id.includes('react') || id.includes('react-dom')) {
                return 'vendor-react';
              }
              if (id.includes('motion') || id.includes('framer-motion')) {
                return 'vendor-motion';
              }
              if (id.includes('lucide-react')) {
                return 'vendor-icons';
              }
              if (id.includes('recharts') || id.includes('d3')) {
                return 'vendor-charts';
              }
              return 'vendor-core';
            }
          }
        }
      },
      chunkSizeWarningLimit: 600,
      target: 'esnext',
      minify: 'esbuild'
    },`;

// Insert the build configuration after the resolve block
if (!config.includes('manualChunks')) {
    config = config.replace(
        "resolve: {",
        buildConfig + "\n    resolve: {"
    );
    fs.writeFileSync('vite.config.ts', config);
    console.log("Vite performance optimizations applied (Code Splitting).");
}
