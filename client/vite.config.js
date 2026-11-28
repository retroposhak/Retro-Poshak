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
        // Use import.meta.dirname to resolve the future native config loader warning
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
      chunkSizeWarningLimit: 450,
      assetsInlineLimit: 4096,
      cssCodeSplit: false,
      sourcemap: process.env.VITE_STAGING === '1',
      reportCompressedSize: true,

      // The problematic line `minify: 'esbuild'` has been removed.
      // Vite 8 now defaults to the Oxc minifier, which requires no extra install.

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
            if (
              id.includes('node_modules/react/') ||
              id.includes('node_modules/react-dom/') ||
              id.includes('node_modules/react-router') ||
              id.includes('node_modules/scheduler/')
            ) return 'vendor-react';
            if (id.includes('node_modules/framer-motion/')) return 'vendor-motion';
            if (id.includes('node_modules/lucide-react/')) return 'vendor-icons';
            if (
              id.includes('node_modules/axios/') ||
              id.includes('node_modules/follow-redirects/') ||
              id.includes('node_modules/proxy-from-env/')
            ) return 'vendor-http';
            if (
              id.includes('node_modules/react-hook-form/') ||
              id.includes('node_modules/@hookform/')
            ) return 'vendor-forms';
            if (id.includes('node_modules/react-hot-toast/')) return 'vendor-toast';
            return 'vendor-misc';
          },
        },
      },

      target: 'es2020',
    },

    optimizeDeps: {
      include: [
        'react', 'react-dom', 'react-router-dom', 'framer-motion',
        'lucide-react', 'axios', 'react-hook-form', 'react-hot-toast',
      ],
    },

    css: {
      devSourcemap: true,
    },
  };
});