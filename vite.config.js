import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // The project lives in a OneDrive folder, where file-change notifications are unreliable:
    // the dev server kept serving old files after edits. Polling checks for changes itself.
    watch: { usePolling: true, interval: 300 },
  },
})
