import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// `base` is set via the BASE_PATH env var so the same config works for:
//   - `npm run dev` (BASE_PATH unset → base is '/')
//   - GitHub Pages project deploy (BASE_PATH='/anthropocene-stylist-prototype/')
// Runtime asset URLs in the app should use `import.meta.env.BASE_URL` so they
// resolve correctly in either case.
const base = process.env.BASE_PATH || '/';

export default defineConfig({
  base,
  plugins: [react()],
  server: {
    host: true,
    port: process.env.PORT ? Number(process.env.PORT) : undefined,
  },
});
