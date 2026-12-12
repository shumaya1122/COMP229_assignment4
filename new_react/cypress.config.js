import { defineConfig } from 'cypress'

export default defineConfig({
  e2e: {
    // Vite dev server serves the React app here (start with: npm run dev --prefix new_react)
    baseUrl: 'http://localhost:5173',
    defaultCommandTimeout: 10000,
    setupNodeEvents(on, config) {
      return config
    },
  },
})