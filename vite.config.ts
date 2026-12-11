import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [
    react({
      babel: {
        plugins: ['babel-plugin-react-compiler'],
      },
    }),
  ],
  server: {
    // Same origin for the app and the API, so the session cookie needs no CORS setup.
    proxy: {'/api': 'http://localhost:8000'},
  },
  build: {
    outDir: 'build',
  },
});
