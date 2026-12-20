import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'
import dynamicImport from 'vite-plugin-dynamic-import'

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd())
    const backend = new URL(env.VITE_API_BASE_URL || 'http://localhost:5226')
    if (
        backend.protocol !== 'https:' &&
        !(
            backend.protocol === 'http:' &&
            ['localhost', '127.0.0.1', '[::1]'].includes(backend.hostname)
        )
    ) {
        throw new Error('Use HTTPS for remote backends.')
    }

    return {
        plugins: [react(), dynamicImport()],
        assetsInclude: ['**/*.md'],
        resolve: { alias: { '@': path.resolve(__dirname, 'src') } },
        server: {
            proxy: {
                // .NET checks the browser's Origin against the original Host.
                '/api': { target: backend.origin, changeOrigin: false },
            },
        },
        build: { outDir: 'build' },
    }
})
