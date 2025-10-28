import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['mitit256.ico', 'robots.txt', 'mitit.png'],
      manifest: {
        name: 'DI Tools',
        short_name: 'DI Tools',
        description: 'DI Tools: Excel to JSON converter and image editor (client-side)',
        theme_color: '#0284c7',
        background_color: '#ffffff',
        display: 'standalone',
        scope: '/',
        start_url: '/',
        orientation: 'portrait-primary',
        icons: [
          {
            src: '/mitit.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any maskable'
          },
          {
            src: '/mitit.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable'
          }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.* /i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-cache',
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365 // 1 year
              },
              cacheableResponse: {
                statuses: [0, 200]
              }
            }
          }
        ]
      }
    })
  ],
  // Add dev proxy to bypass CORS for Thai sites
  server: {
    proxy: {
      '/thai': {
        target: 'https://xn--42cah7d0cxcvbbb9x.com',
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/thai/, ''),
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/127.0.0.0 Safari/537.36',
          'Accept-Language': 'th-TH,th;q=0.9,en-US;q=0.8,en;q=0.7'
        }
      },
      '/bangchak': {
        target: 'https://oil-price.bangchak.co.th',
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/bangchak/, ''),
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/127.0.0.0 Safari/537.36',
          'Accept-Language': 'th-TH,th;q=0.9,en-US;q=0.8,en;q=0.7'
        }
      }
    }
  }
})
