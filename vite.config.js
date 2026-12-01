import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { siamHauntApiPlugin } from './server/apiPlugin.js';

export default defineConfig({
  plugins: [react(), siamHauntApiPlugin()],
  server: {
    host: '0.0.0.0',
    port: 5173,
  },
});
