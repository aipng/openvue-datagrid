import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
import dts from 'vite-plugin-dts'

export default defineConfig({
	plugins: [
		vue(),
		tailwindcss(),
		dts({
			include: ['env.d.ts', 'src/**/*.vue', 'src/**/*.ts'],
			exclude: ['src/**/__tests__/**'],
			outDir: 'dist',
			tsconfigPath: './tsconfig.app.json',
			entryRoot: 'src',
		}),
	],
	resolve: {
		alias: {
			'@': fileURLToPath(new URL('./src', import.meta.url)),
		},
	},
	build: {
		lib: {
			entry: fileURLToPath(new URL('./src/index.ts', import.meta.url)),
			formats: ['es'],
			fileName: () => 'index.es.js',
			cssFileName: 'openvue-datagrid',
		},
		rollupOptions: {
			external: [/^vue$/, /^openvue(\/.*)?$/, /^@mdi\/js$/],
			output: {
				exports: 'named',
			},
		},
		sourcemap: true,
	},
})
