import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  define: {
    'import.meta.env.VITE_API_URL': JSON.stringify('http://localhost:4001/graphql'),
  },
  server: {
    host: '0.0.0.0',
    port: process.env.FRONTEND_PORT ? Number(process.env.FRONTEND_PORT) : 5174,
  },
  preview: {
    host: '0.0.0.0',
    port: process.env.FRONTEND_PORT ? Number(process.env.FRONTEND_PORT) : 5174,
  },
})
