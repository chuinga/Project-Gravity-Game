import { defineConfig } from 'vite';

export default defineConfig({
  // Relative base so the build works from any path (S3/CloudFront, previews).
  base: './',
  build: {
    outDir: 'dist',
  },
});
