import react from '@vitejs/plugin-react'
import { alphaTab } from '@coderline/alphatab-vite'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  server: {
    proxy: {
      '/api/vagalume': {
        target: 'https://api.vagalume.com.br',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/vagalume/, ''),
      },
    },
  },
  preview: {
    proxy: {
      '/api/vagalume': {
        target: 'https://api.vagalume.com.br',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/vagalume/, ''),
      },
    },
  },
  plugins: [
    react(),
    alphaTab(),
    VitePWA({
      registerType: 'autoUpdate',
      devOptions: {
        enabled: false,
      },
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'Cifrando',
        short_name: 'Cifrando',
        description: 'Cifras e letras com visual moderno',
        theme_color: '#000000',
        background_color: '#000000',
        display: 'standalone',
        orientation: 'any',
        start_url: '/',
        icons: [
          {
            src: '/favicon.svg',
            sizes: '512x512',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        globPatterns: ['**/*.{js,css,html,ico,svg,woff2,json}'],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/api\.lyrics\.ovh\/.*/i,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'lyrics-ovh',
              networkTimeoutSeconds: 10,
            },
          },
        ],
      },
    }),
  ],
})