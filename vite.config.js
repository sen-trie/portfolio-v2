import adapter from '@sveltejs/adapter-vercel';
import { sveltekit } from '@sveltejs/kit/vite';
import { enhancedImages } from '@sveltejs/enhanced-img';
import { defineConfig } from 'vite';
import svelteOptions from './svelte-options.js';

export default defineConfig({
	ssr: { noExternal: ['@lucide/svelte'] },
	plugins: [
		sveltekit({
			...svelteOptions,
			adapter: adapter({ runtime: 'nodejs22.x' })
		}),
		enhancedImages()
	]
});
