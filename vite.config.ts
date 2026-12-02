import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Served from https://jgrant29.github.io/afterpaper/
export default defineConfig({
  base: '/afterpaper/',
  plugins: [react(), tailwindcss()],
});
