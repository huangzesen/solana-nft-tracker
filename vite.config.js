import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Set BASE to '/<repo-name>/' when deploying to GitHub Pages.
// For a custom domain or user/org root page, set BASE to '/'.
const base = process.env.VITE_BASE ?? '/solana-nft-tracker/';

export default defineConfig({
  plugins: [react()],
  base,
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
