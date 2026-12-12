import { resolve } from 'path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import dts from 'vite-plugin-dts'
import { vitePluginOg } from './docs/scripts/vite-plugin-og'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const isLib = mode === 'lib';

  return {
    resolve: {
      alias: {
        react: resolve(__dirname, 'node_modules/react'),
        'react-dom': resolve(__dirname, 'node_modules/react-dom'),
        'lucide-react': resolve(__dirname, 'node_modules/lucide-react'),
      }
    },
    plugins: [
      react(),
      ...(isLib ? [
        dts({
          tsconfigPath: './tsconfig.lib.json',
          insertTypesEntry: true,
        })
      ] : [
        vitePluginOg()
      ]),
    ],
    build: isLib ? {
      lib: {
        entry: {
          index: resolve(__dirname, 'package/index.ts'),
          'components/Accordion/Accordion': resolve(__dirname, 'package/components/Accordion/Accordion.tsx'),
          'components/Action/Action': resolve(__dirname, 'package/components/Action/Action.tsx'),
          'components/Alert/Alert': resolve(__dirname, 'package/components/Alert/Alert.tsx'),
          'components/Avatar/Avatar': resolve(__dirname, 'package/components/Avatar/Avatar.tsx'),
          'components/Badge/Badge': resolve(__dirname, 'package/components/Badge/Badge.tsx'),
          'components/Button/Button': resolve(__dirname, 'package/components/Button/Button.tsx'),
          'components/Checkbox/Checkbox': resolve(__dirname, 'package/components/Checkbox/Checkbox.tsx'),
          'components/CodeBlock/CodeBlock': resolve(__dirname, 'package/components/CodeBlock/CodeBlock.tsx'),
          'components/Dock/Dock': resolve(__dirname, 'package/components/Dock/Dock.tsx'),
          'components/Dropzone/Dropzone': resolve(__dirname, 'package/components/Dropzone/Dropzone.tsx'),
          'components/Input/Input': resolve(__dirname, 'package/components/Input/Input.tsx'),
          'components/Select/Select': resolve(__dirname, 'package/components/Select/Select.tsx'),
          'components/Switch/Switch': resolve(__dirname, 'package/components/Switch/Switch.tsx'),
          'components/Slider/Slider': resolve(__dirname, 'package/components/Slider/Slider.tsx'),
          'components/ColorPicker/ColorPicker': resolve(__dirname, 'package/components/ColorPicker/ColorPicker.tsx'),
          'components/Tooltip/Tooltip': resolve(__dirname, 'package/components/Tooltip/Tooltip.tsx'),
          'components/Textarea/Textarea': resolve(__dirname, 'package/components/Textarea/Textarea.tsx'),
          'components/Steps/Steps': resolve(__dirname, 'package/components/Steps/Steps.tsx'),
          'components/Modal/Modal': resolve(__dirname, 'package/components/Modal/Modal.tsx'),
          'components/Toast/Toast': resolve(__dirname, 'package/components/Toast/Toast.tsx'),
          'backgrounds/LumenBeam/LumenBeam': resolve(__dirname, 'package/backgrounds/LumenBeam/LumenBeam.tsx'),
          'backgrounds/SatinFlow/SatinFlow': resolve(__dirname, 'package/backgrounds/SatinFlow/SatinFlow.tsx'),
          'backgrounds/LiquidChrome/LiquidChrome': resolve(__dirname, 'package/backgrounds/LiquidChrome/LiquidChrome.tsx'),
          'backgrounds/Arcade/Arcade': resolve(__dirname, 'package/backgrounds/Arcade/Arcade.tsx'),
           'lib/utils': resolve(__dirname, 'package/lib/utils.ts'),
          'lib/colors': resolve(__dirname, 'package/lib/colors.ts'),
          'lib/theme': resolve(__dirname, 'package/lib/theme.ts'),
        },
        name: 'UnbrnUI',
        formats: ['es', 'cjs'],
        fileName: (format, entryName) => `${entryName}.${format === 'es' ? 'mjs' : 'cjs'}`,
      },
      cssFileName: 'styles',
      rollupOptions: {
        external: [
          'react',
          'react-dom',
          'react/jsx-runtime',
          'react-router-dom',
          'lucide-react',
          'clsx',
          'react-syntax-highlighter',
          'react-syntax-highlighter/dist/esm/prism',
          'react-syntax-highlighter/dist/esm/styles/prism',
        ],
        output: {
          banner: '"use client";',
          globals: {
            react: 'React',
            'react-dom': 'ReactDOM',
            'react/jsx-runtime': 'ReactJSXRuntime',
            'lucide-react': 'LucideReact',
            'clsx': 'clsx',
          },
          preserveModules: true,
          preserveModulesRoot: 'package',
          assetFileNames: 'styles.css',
        },
      },
      sourcemap: true,
      minify: true,
      cssMinify: 'esbuild',
      copyPublicDir: false,
      target: ['chrome90', 'firefox90', 'safari15', 'edge90'],
    } : {
      // Standard App build for the documentation site
      outDir: 'dist-docs',
      target: ['chrome90', 'firefox90', 'safari15', 'edge90'],
      chunkSizeWarningLimit: 1000,
    },
    preview: {
      headers: {
        'Cross-Origin-Opener-Policy': 'same-origin',
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'SAMEORIGIN',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
        'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' https: data: blob:; connect-src 'self' https:; frame-ancestors 'self';",
      },
    },
  };
});
