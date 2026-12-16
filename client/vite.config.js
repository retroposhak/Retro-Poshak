import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import sitemap from 'vite-plugin-sitemap';
import path from 'node:path';

export default defineConfig(({ command }) => {
  const isProd = command === 'build';

  return {
    plugins: [
      react(),
      sitemap({
        hostname: 'https://www.retroposhak.com',
        outDir: 'dist',
        exclude: [
          '/admin', '/admin/*', '/login', '/signup', '/forgot-password',
          '/reset-password/*', '/profile', '/orders', '/orders/*',
          '/checkout', '/order-success/*', '/cart', '/wishlist',
        ],
        dynamicRoutes: [
          '/', '/shop', '/our-story', '/blog', '/contact', '/track-order',
          '/policies/shipping-policy', '/policies/returns', '/policies/faqs',
          '/policies/privacy', '/policies/terms',
        ],
        changefreq: 'weekly',
        priority: 0.7,
        lastmod: new Date(),
      }),
    ],

    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, './src'),
      },
    },

    server: {
      port: 5173,
      proxy: {
        '/api': {
          target: 'http://localhost:5000',
          changeOrigin: true,
        },
      },
    },

    preview: {
      port: 4173,
    },

    build: {
      chunkSizeWarningLimit: 500,
      assetsInlineLimit: 4096,
      cssCodeSplit: false,
      sourcemap: process.env.VITE_STAGING === '1',
      reportCompressedSize: false, // skips gzip calc — faster builds
      target: 'es2020',

      rollupOptions: {
        output: {
          chunkFileNames: 'assets/js/[name]-[hash].js',
          entryFileNames: 'assets/js/[name]-[hash].js',
          assetFileNames: (assetInfo) => {
            const name = assetInfo.names?.[0] ?? assetInfo.name ?? '';
            if (name.endsWith('.css')) return 'assets/css/[name]-[hash][extname]';
            if (/\.(png|jpe?g|svg|webp|avif|gif|ico)$/i.test(name)) {
              return 'assets/img/[name]-[hash][extname]';
            }
            if (/\.(woff2?|ttf|otf|eot)$/i.test(name)) {
              return 'assets/fonts/[name]-[hash][extname]';
            }
            return 'assets/[name]-[hash][extname]';
          },

          manualChunks: (id) => {
            if (!id.includes('node_modules')) return undefined;

            // Core React + Router
            if (
              id.includes('node_modules/react/') ||
              id.includes('node_modules/react-dom/') ||
              id.includes('node_modules/react-router') ||
              id.includes('node_modules/scheduler/')
            ) return 'vendor-react';

            // Animation
            if (
              id.includes('node_modules/framer-motion/') ||
              id.includes('node_modules/motion-dom/') ||
              id.includes('node_modules/motion-utils/')
            ) return 'vendor-motion';

            // Charts (Recharts + D3 ecosystem) — main cause of 538 kB chunk
            if (
              id.includes('node_modules/recharts/') ||
              id.includes('node_modules/d3-') ||
              id.includes('node_modules/internmap/') ||
              id.includes('node_modules/decimal.js-light/') ||
              id.includes('node_modules/fast-deep-equal/')
            ) return 'vendor-charts';

            // Icons
            if (id.includes('node_modules/lucide-react/')) return 'vendor-icons';

            // HTTP
            if (
              id.includes('node_modules/axios/') ||
              id.includes('node_modules/follow-redirects/') ||
              id.includes('node_modules/proxy-from-env/')
            ) return 'vendor-http';

            // Forms
            if (
              id.includes('node_modules/react-hook-form/') ||
              id.includes('node_modules/@hookform/')
            ) return 'vendor-forms';

            // Toast
            if (id.includes('node_modules/react-hot-toast/')) return 'vendor-toast';

            return 'vendor-misc';
          },
        },
      },
    },

    optimizeDeps: {
      include: [
        'react', 'react-dom', 'react-router-dom', 'framer-motion',
        'lucide-react', 'axios', 'react-hook-form', 'react-hot-toast',
        'recharts',
      ],
    },

    css: {
      devSourcemap: true,
    },
  };
});