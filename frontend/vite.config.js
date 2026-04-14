import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
// https://vite.dev/config/
export default defineConfig({
  plugins: [react()
  ],
  server: {
    allowedHosts: ['localhost', 'conversai.qb-dev.m3s7.issgovernance.com', "conversai-be.qb-dev.m3s7.issgovernance.com"], // Add your backend host here
    port: 5007, host: true
  },
 
})