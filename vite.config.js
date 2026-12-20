import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    rolldownOptions: {
      output: {
        // Keep the C++ grammar independently cacheable across UI changes.
        codeSplitting: { groups: [{ name: 'cpp', test: /node_modules\/@lezer\/cpp/ }] },
      },
    },
  },
})
